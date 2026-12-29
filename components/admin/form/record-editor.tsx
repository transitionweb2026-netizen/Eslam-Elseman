"use client";

import { ChevronDown, Copy, Eye, History, Save, Send, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  createContent, deleteContent, duplicateContent, publish, saveContent, saveSection, unpublish, type SectionSettings,
} from "@/lib/admin/actions";
import type { Options } from "@/lib/admin/data";
import { errors } from "@/lib/admin/errors";
import { formatDate, type Lang } from "@/lib/admin/i18n";
import { previewPath } from "@/lib/admin/labels";
import { describeMissing } from "@/lib/admin/missing";
import type { AdminMedia, Failure, Row, RowMeta, SectionRow } from "@/lib/admin/types";
import { entities, isSingleton, type ContentType, type FieldGroup } from "@/lib/cms/entities";
import { emptyValues, plain, select, toggle, type Fields } from "@/lib/cms/fields";
import { sectionDefinition, surfaceLabels, type SectionType } from "@/lib/cms/sections";
import { arabicSlug, latinSlug } from "@/lib/cms/slug";
import { crossCheck, validateFields, type FieldProblems, type Values } from "@/lib/cms/validate";
import { cn } from "@/lib/cn";
import { DemoBadge, PageTitle, StatusBadge } from "../ui";
import { useAdmin } from "../provider";
import { FormProvider } from "./context";
import { fieldId, FieldsForm } from "./fields";

type Common = { options: Options; media: AdminMedia[] };
type ContentProps = Common & { type: ContentType; row: Row | null; sections?: { id: string; type: string }[] };
type SectionProps = Common & { section: SectionRow & { type: SectionType }; page: RowMeta & { label: string; path: string }; siblings: { id: string; type: string }[] };

/** Editor of one content item, or of the site's single records. */
export function ContentEditor({ type, row, options, media, sections }: ContentProps) {
  const { lang, pick, tr } = useAdmin();
  const definition = entities[type];
  const label = row ? String(row[`${definition.labelField}_${lang}`] || row[`${definition.labelField}_ar`] || "") : "";
  const title = isSingleton(type) ? pick(definition.many) : row ? label || pick(definition.one) : tr(`${definition.one.ar}: إضافة`, `New ${definition.one.en.toLowerCase()}`);
  return (
    <Editor
      storageKey={`${type}:${row?.id ?? "new"}`}
      title={title}
      type={type}
      groups={definition.groups}
      row={row}
      version={row?.version ?? null}
      initial={row ?? {}}
      options={options}
      media={media}
      sections={sections}
    />
  );
}

/** Editor of one section of a page: its own fields, then how it is shown. */
export function SectionEditor({ section, page, options, media, siblings }: SectionProps) {
  const { pick } = useAdmin();
  const definition = sectionDefinition(section.type);
  const groups = useMemo<FieldGroup[]>(() => {
    const settings: Fields = {
      ...(definition.surfaces.length > 1 && {
        __surface: select("خلفية السكشن", "Background", definition.surfaces.map((surface) => ({ value: surface as string, label: surfaceLabels[surface] })), { half: true }),
      }),
      __name: plain("اسم داخلي (لا يظهر على الموقع)", "Internal name (never shown)", { max: 80, half: true }),
      ...(!definition.fixed && { __visible: toggle("ظاهر على الموقع", "Shown on the site", { half: true }) }),
      __demo: toggle("محتوى تجريبي مؤقت", "Temporary demo content", { initial: false, half: true }),
    };
    return [
      { id: "content", label: { ar: "المحتوى", en: "Content" }, fields: definition.fields },
      { id: "settings", label: { ar: "إعدادات السكشن", en: "Section settings" }, fields: settings },
    ];
  }, [definition]);

  return (
    <Editor
      storageKey={`section:${section.id}`}
      title={pick(definition.label)}
      about={pick(definition.about)}
      type="page"
      section={section}
      groups={groups}
      row={page}
      version={section.version}
      initial={{ ...section.data, __surface: section.surface || definition.surfaces[0], __name: section.name, __visible: section.is_visible, __demo: section.is_demo }}
      options={options}
      media={media}
      sections={siblings}
      path={`${page.path}#${definition.anchor}`}
      source={definition.source && { label: pick(definition.source.label), href: definition.source.href }}
    />
  );
}

type EditorProps = Common & {
  storageKey: string;
  title: string;
  about?: string;
  type: ContentType;
  section?: SectionRow;
  groups: readonly FieldGroup[];
  /** The publishable row: the item itself, or the page of a section. Null for a new item. */
  row: (RowMeta & Values) | RowMeta | null;
  version: number | null;
  initial: Values;
  sections?: { id: string; type: string }[];
  path?: string;
  source?: { label: string; href: string };
};

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const noSubscription = () => () => {};

function Editor({ storageKey, title, about, type, section, groups, row, version: firstVersion, initial, options, media, sections, path, source }: EditorProps) {
  const { lang, tr, pick, toast, report, confirm, setDirty } = useAdmin();
  const router = useRouter();
  const fields = useMemo<Fields>(() => Object.assign({}, ...groups.map((group) => group.fields)), [groups]);
  const clean = useCallback((values: Values) => validateFields(fields, values).values, [fields]);

  const [saved, setSaved] = useState<Values>(() => (row || section ? clean(initial) : emptyValues(fields)));
  const [values, setValues] = useState<Values>(saved);
  const [version, setVersion] = useState(firstVersion);
  const [meta, setMeta] = useState<RowMeta | null>(row);
  const [problems, setProblems] = useState<FieldProblems>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, setBusy] = useState<"save" | "publish" | "other" | null>(null);
  const [contentLang, setContentLang] = useState<Lang>("ar");
  const [touched, setTouched] = useState(false);
  const [ignoreStored, setIgnoreStored] = useState(false);
  const typedSlug = useRef(new Set<string>());

  const changed = Object.keys(values).filter((key) => !same(values[key], saved[key]));
  const dirty = changed.length > 0;
  const isNew = !row && !section;

  // ---------- Keep unsaved work ----------
  const storage = `cms-draft:${storageKey}`;
  const stored = useSyncExternalStore(noSubscription, () => window.sessionStorage.getItem(storage), () => null);
  const recoverable = useMemo(() => {
    if (!stored || touched || ignoreStored) return null;
    try {
      const entry = JSON.parse(stored) as { version: number | null; values: Values };
      return entry.version === version && Object.keys(entry.values).length ? entry.values : null;
    } catch {
      return null;
    }
  }, [stored, touched, ignoreStored, version]);

  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
  useEffect(() => {
    if (!touched) return;
    const timer = window.setTimeout(() => {
      try {
        if (dirty) {
          const unsaved = Object.fromEntries(Object.entries(values).filter(([key]) => !same(values[key], saved[key])));
          window.sessionStorage.setItem(storage, JSON.stringify({ version, values: unsaved }));
        } else window.sessionStorage.removeItem(storage);
      } catch {
        // Private browsing or a full store: the leave warning still protects the work.
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [dirty, values, saved, storage, version, touched]);

  // ---------- Editing ----------
  const change = (key: string, value: unknown) => {
    setTouched(true);
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (/^slug/.test(key)) typedSlug.current.add(key);
      if (isNew && typeof value === "string") {
        // A new item gets its address from its name until somebody types one.
        const label = entities[type].labelField;
        const fill = (slug: string, make: (text: string) => string) => {
          if (slug in next && !typedSlug.current.has(slug)) next[slug] = make(value);
        };
        if (key === `${label}_en`) {
          fill("slug", latinSlug);
          fill("slug_en", latinSlug);
        }
        if (key === `${label}_ar`) fill("slug_ar", arabicSlug);
      }
      return next;
    });
    setProblems((current) => {
      const rest = Object.entries(current).filter(([path]) => path !== key && !path.startsWith(`${key}.`));
      return rest.length === Object.keys(current).length ? current : Object.fromEntries(rest);
    });
  };

  const showProblems = (found: FieldProblems) => {
    setProblems(found);
    const first = Object.keys(found)[0];
    if (!first) return;
    const language = /_(ar|en)$/.exec(first)?.[1] as Lang | undefined;
    if (language) setContentLang(language);
    window.setTimeout(() => {
      const element = document.getElementById(fieldId(first));
      element?.scrollIntoView({ block: "center" });
      element?.focus({ preventScroll: true });
    }, 60);
  };

  /** Saves the draft; false when it could not be saved. */
  async function save(): Promise<{ id: string } | false> {
    const result = validateFields(fields, values);
    const found = { ...result.problems, ...(section ? {} : crossCheck(type, result.values)) };
    if (Object.keys(found).length) {
      showProblems(found);
      setFailure({ ok: false, error: "invalid" });
      return false;
    }
    if (!isNew && !dirty) return { id: section?.id ?? row!.id };
    setBusy("save");
    setFailure(null);
    const changes = Object.fromEntries(changed.map((key) => [key, values[key]]));

    let answer;
    if (section) {
      const settings: SectionSettings = {
        ...("__surface" in changes && { surface: changes.__surface as string }),
        ...("__name" in changes && { name: changes.__name as string }),
        ...("__visible" in changes && { is_visible: changes.__visible as boolean }),
        ...("__demo" in changes && { is_demo: changes.__demo as boolean }),
      };
      answer = await saveSection(section.id, version!, Object.fromEntries(Object.entries(changes).filter(([key]) => !key.startsWith("__"))), settings).catch(() => null);
    } else answer = await (isNew ? createContent(type, values) : saveContent(type, row!.id, version!, changes)).catch(() => null);
    setBusy(null);

    if (!answer || !answer.ok) {
      const problem: Failure = answer ?? { ok: false, error: "failed" };
      setFailure(problem);
      report(problem);
      if (problem.fields) showProblems(problem.fields);
      return false;
    }
    window.sessionStorage.removeItem(storage);
    setDirty(false);
    if (isNew) {
      toast("good", tr("تم حفظ المسودة.", "Draft saved."));
      return { id: answer.data.id };
    }
    const next = section
      ? clean({ ...(answer.data as SectionRow).data, __surface: (answer.data as SectionRow).surface, __name: (answer.data as SectionRow).name, __visible: (answer.data as SectionRow).is_visible, __demo: answer.data.is_demo })
      : clean(answer.data as Row);
    // Anything typed while the save was on its way stays, as a new unsaved change.
    setValues((current) => Object.fromEntries(Object.keys(next).map((key) => [key, same(current[key], values[key]) ? next[key] : current[key]])));
    setSaved(next);
    setVersion(answer.data.version);
    if (section) setMeta((current) => current && { ...current, version: current.version + 1 });
    else setMeta(answer.data as Row);
    setProblems({});
    return { id: answer.data.id };
  }

  const open = (id: string) => router.replace(`/admin/${entities[type].path}/${id}`);

  async function onSave() {
    const result = await save();
    if (!result) return;
    if (isNew) return open(result.id);
    toast("good", tr("تم حفظ المسودة. لن تظهر للزوار قبل النشر.", "Draft saved. Visitors see it after publishing."));
    router.refresh();
  }

  async function onPublish() {
    const result = await save();
    if (!result) return;
    setBusy("publish");
    setFailure(null);
    const answer = await publish(type, section ? row!.id : result.id).catch(() => null);
    setBusy(null);
    if (!answer || !answer.ok) {
      const problem: Failure = answer ?? { ok: false, error: "failed" };
      setFailure(problem);
      report(problem);
      if (isNew) open(result.id);
      return;
    }
    toast("good", tr("تم النشر. الموقع محدّث الآن.", "Published. The site is up to date."));
    if (isNew) return open(result.id);
    setMeta(answer.data);
    if (!section) setVersion(answer.data.version);
    router.refresh();
  }

  async function onPreview() {
    // Opened before waiting, so the browser does not treat it as an unwanted popup.
    const tab = window.open("", "_blank");
    const result = await save();
    if (!result) return tab?.close();
    const slug = type === "article" && !section ? `/articles/${encodeURIComponent(String(values[`slug_${contentLang}`] ?? ""))}` : null;
    const target = `/${contentLang}${path ?? slug ?? (type === "page" ? "" : previewPath[type])}`;
    const url = `/api/admin/preview?path=${encodeURIComponent(target)}`;
    if (tab) tab.location.href = url;
    else window.open(url, "_self");
    if (isNew) open(result.id);
    else router.refresh();
  }

  const act = async (work: () => Promise<{ ok: true } | Failure>, message: string, then: () => void) => {
    setBusy("other");
    const answer = await work().catch((): Failure => ({ ok: false, error: "failed" }));
    setBusy(null);
    if (!answer.ok) return report(answer);
    toast("good", message);
    then();
  };
  const itemName = pick(entities[type].one);
  const onUnpublish = async () => {
    const yes = await confirm({
      title: tr("إلغاء النشر؟", "Unpublish?"),
      body: tr("سيختفي من الموقع فوراً، ويبقى محفوظاً كمسودة.", "It disappears from the site at once and stays here as a draft."),
      confirm: tr("ألغِ النشر", "Unpublish"),
      danger: true,
    });
    if (yes) void act(() => unpublish(type, [row!.id]), tr("تم إلغاء النشر.", "Unpublished."), () => {
      setMeta((current) => current && { ...current, status: "draft", published_version: null });
      router.refresh();
    });
  };
  const onDelete = async () => {
    const yes = await confirm({
      title: tr(`حذف «${title}»؟`, `Delete “${title}”?`),
      body:
        meta?.status === "published"
          ? tr("منشور الآن، وسيختفي من الموقع فوراً. يمكن استرجاعه من سجل التعديلات كمسودة.", "It is live now and disappears from the site at once. You can restore it from the history as a draft.")
          : tr("يمكن استرجاعه لاحقاً من سجل التعديلات.", "You can restore it later from the history."),
      confirm: tr("احذف", "Delete"),
      danger: true,
    });
    if (!yes) return;
    void act(() => deleteContent(type, row!.id), tr("تم الحذف.", "Deleted."), () => {
      setDirty(false);
      window.sessionStorage.removeItem(storage);
      router.push(`/admin/${entities[type].path}`);
    });
  };

  // Ctrl+S / Cmd+S
  const saveRef = useRef(onSave);
  useEffect(() => {
    saveRef.current = onSave;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hasLocalized = Object.values(fields).some((field) => field.localized || (field.kind === "list" && Object.values(field.fields).some((inner) => inner.localized)));
  const problemIn = (language: Lang) => Object.keys(problems).some((key) => key.endsWith(`_${language}`));
  const collection = section ? undefined : entities[type].collection;
  const hasChanges = meta ? meta.version !== meta.published_version : true;
  const canUnpublish = !section && meta?.status === "published" && !isSingleton(type) && !(type === "page" && (row as Values).key === "home");

  return (
    <FormProvider options={options} media={media} problems={problems} contentLang={contentLang} setContentLang={setContentLang}>
      <PageTitle title={title} about={about ?? (collection?.help && isNew ? pick(collection.help) : undefined)}>
        {meta && <StatusBadge lang={lang} status={meta.status} hasChanges={hasChanges} />}
        {!section && Boolean(values.is_demo) && <DemoBadge lang={lang} />}
      </PageTitle>

      {source && (
        <p className="mb-5 border-s-4 border-gold bg-lemon-pale px-4 py-3">
          {tr("العناصر نفسها تُعدَّل من: ", "The items themselves are edited in: ")}
          <Link href={source.href} className="font-semibold underline underline-offset-4">
            {source.label}
          </Link>
        </p>
      )}
      {recoverable && (
        <div className="mb-5 flex flex-wrap items-center gap-3 border-s-4 border-ink bg-white px-4 py-3">
          <p className="grow">{tr("وجدنا تعديلات كتبتها هنا ولم تُحفظ.", "There are changes you typed here that were not saved.")}</p>
          <button
            type="button"
            className="adm-btn adm-btn--ink adm-btn--sm"
            onClick={() => {
              setValues((current) => ({ ...current, ...Object.fromEntries(Object.entries(recoverable).filter(([key]) => key in current)) }));
              setTouched(true);
            }}
          >
            {tr("استرجعها", "Bring them back")}
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--plain adm-btn--sm"
            onClick={() => {
              window.sessionStorage.removeItem(storage);
              setIgnoreStored(true);
            }}
          >
            {tr("تجاهلها", "Discard")}
          </button>
        </div>
      )}
      {failure && (
        <div role="alert" className="mb-5 border-s-4 border-[#a3301a] bg-[#fff1ec] px-4 py-3">
          <p className="font-semibold">{errors[failure.error][lang]}</p>
          {failure.missing && (
            <ul className="mt-1.5 list-disc ps-5 text-sm">
              {describeMissing(type, failure.missing, lang, sections).map((entry, i) => (
                <li key={i}>{entry}</li>
              ))}
            </ul>
          )}
          {failure.error === "conflict" && (
            <button type="button" className="adm-btn adm-btn--line adm-btn--sm mt-2" onClick={() => window.location.reload()}>
              {tr("أعد تحميل الصفحة", "Reload the page")}
            </button>
          )}
        </div>
      )}

      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-ink/10 bg-ivory/97 px-4 py-2.5 backdrop-blur-sm sm:-mx-8 sm:px-8">
        {hasLocalized && (
          <div role="group" aria-label={tr("لغة المحتوى", "Content language")} className="flex border border-ink/25 bg-white">
            {(["ar", "en"] as const).map((language) => (
              <button
                key={language}
                type="button"
                aria-pressed={contentLang === language}
                onClick={() => setContentLang(language)}
                className="relative min-h-10 cursor-pointer px-4 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-lemon"
              >
                {language === "ar" ? "العربية" : "English"}
                {problemIn(language) && <span aria-hidden className="absolute end-1 top-1 size-2 bg-[#d9482a]" />}
              </button>
            ))}
          </div>
        )}
        <p role="status" className={cn("grow text-sm font-medium", failure && dirty ? "text-[#a3301a]" : dirty ? "text-gold-deep" : "text-stone")}>
          {busy === "save"
            ? tr("جارٍ الحفظ…", "Saving…")
            : busy === "publish"
              ? tr("جارٍ النشر…", "Publishing…")
              : failure && dirty
                ? tr("لم يُحفظ", "Not saved")
                : dirty
                  ? tr("تعديلات غير محفوظة", "Unsaved changes")
                  : isNew
                    ? tr("عنصر جديد", "New item")
                    : hasChanges
                      ? tr("المسودة محفوظة، ولم تُنشر", "Draft saved, not published")
                      : tr("محفوظ ومنشور", "Saved and published")}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy !== null} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => void onPreview()}>
            <Eye aria-hidden className="size-4" />
            {tr("معاينة", "Preview")}
          </button>
          <button type="button" disabled={busy !== null || (!dirty && !isNew)} className="adm-btn adm-btn--ink adm-btn--sm" onClick={() => void onSave()}>
            <Save aria-hidden className="size-4" />
            {tr("حفظ مسودة", "Save draft")}
          </button>
          <button type="button" disabled={busy !== null || (!dirty && !hasChanges)} className="adm-btn adm-btn--gold adm-btn--sm" onClick={() => void onPublish()}>
            <Send aria-hidden className="size-4 rtl:-scale-x-100" />
            {section ? tr("نشر الصفحة", "Publish page") : tr("نشر", "Publish")}
          </button>
        </div>
      </div>

      {groups.filter((group) => !group.advanced).length > 2 && (
        <nav aria-label={tr("أجزاء الفورم", "Parts of this form")} className="mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {groups.filter((group) => !group.advanced).map((group) => (
            <a key={group.id} href={`#group-${group.id}`} className="font-medium text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold">
              {pick(group.label)}
            </a>
          ))}
        </nav>
      )}

      <div className="space-y-6">
        {groups.map((group) =>
          group.advanced ? (
            <Folded key={group.id} id={`group-${group.id}`} label={pick(group.label)} help={group.help && pick(group.help)} needsAttention={hasProblem(group, problems)}>
              <FieldsForm fields={group.fields} values={values} onChange={change} />
            </Folded>
          ) : (
            <section key={group.id} id={`group-${group.id}`} aria-labelledby={`group-${group.id}-title`} className="adm-card scroll-mt-36 p-5 sm:p-7">
              <h2 id={`group-${group.id}-title`} className="text-lg font-bold">
                {pick(group.label)}
              </h2>
              {group.help && <p className="mt-1 text-sm text-stone">{pick(group.help)}</p>}
              <div className="mt-5">
                <FieldsForm fields={group.fields} values={values} onChange={change} />
              </div>
            </section>
          ),
        )}
      </div>

      {!isNew && (
        <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-ink/10 pt-6">
          {collection?.duplicate && (
            <button
              type="button"
              disabled={busy !== null || dirty}
              className="adm-btn adm-btn--line adm-btn--sm"
              onClick={() =>
                void act(
                  async () => {
                    const answer = await duplicateContent(type, row!.id);
                    if (answer.ok) router.push(`/admin/${entities[type].path}/${answer.data.id}`);
                    return answer;
                  },
                  tr("تم عمل نسخة كمسودة.", "A copy was added as a draft."),
                  () => {},
                )
              }
            >
              <Copy aria-hidden className="size-4" />
              {tr("عمل نسخة", "Duplicate")}
            </button>
          )}
          <Link href={`/admin/activity?type=${section ? "section" : type}&id=${section?.id ?? row!.id}`} className="adm-btn adm-btn--line adm-btn--sm">
            <History aria-hidden className="size-4" />
            {tr("النسخ السابقة", "Earlier versions")}
          </Link>
          {canUnpublish && (
            <button type="button" disabled={busy !== null} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => void onUnpublish()}>
              <Undo2 aria-hidden className="size-4" />
              {tr("إلغاء النشر", "Unpublish")}
            </button>
          )}
          {collection && (
            <button type="button" disabled={busy !== null} className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => void onDelete()}>
              <Trash2 aria-hidden className="size-4" />
              {tr(`حذف ${itemName}`, `Delete ${itemName.toLowerCase()}`)}
            </button>
          )}
          {meta?.published_at && (
            <p className="ms-auto text-sm text-stone">
              {tr("آخر نشر: ", "Last published: ")}
              {formatDate(lang, meta.published_at)}
            </p>
          )}
        </div>
      )}
    </FormProvider>
  );
}

/** Advanced settings, folded away. They open (and stay open) when one of their fields needs attention. */
function Folded({ id, label, help, needsAttention, children }: { id: string; label: string; help?: string; needsAttention: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  // Before the form scrolls to the first problem.
  useLayoutEffect(() => {
    if (needsAttention && ref.current) ref.current.open = true;
  }, [needsAttention]);
  return (
    <details ref={ref} id={id} className="adm-card group/advanced scroll-mt-36 p-5 sm:p-7">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span>
          <h2 className="text-lg font-bold">{label}</h2>
          {help && <span className="mt-1 block text-sm text-stone">{help}</span>}
        </span>
        <ChevronDown aria-hidden className="mt-1 size-5 flex-none text-stone transition-transform group-open/advanced:rotate-180" />
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}

/** True when a field of the group has a problem (keys are "name", "name_ar" or "name.0.part"). */
function hasProblem(group: FieldGroup, problems: FieldProblems) {
  return Object.keys(problems).some((key) => Object.keys(group.fields).some((name) => key === name || key.startsWith(`${name}_`) || key.startsWith(`${name}.`)));
}
