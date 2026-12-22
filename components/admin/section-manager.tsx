"use client";

import { Eye, Pencil, Plus, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useOptimistic, useState, useTransition } from "react";
import { Modal } from "@/components/ui/modal";
import { addSection, deleteSection, publish, reorderSections, saveSection, unpublish } from "@/lib/admin/actions";
import { errors } from "@/lib/admin/errors";
import { describeMissing } from "@/lib/admin/missing";
import type { Failure, Result, RowMeta, SectionRow } from "@/lib/admin/types";
import { addableSections, isSectionType, sectionDefinition, surfaceClass, surfaceLabels, type Surface } from "@/lib/cms/sections";
import { cn } from "@/lib/cn";
import { pagePath, type PageKey } from "@/lib/site";
import { Switch } from "./form/fields";
import { useAdmin } from "./provider";
import { SortableList } from "./sortable";
import { Badge, DemoBadge, StatusBadge } from "./ui";

type Props = { page: RowMeta & { key: PageKey }; sections: SectionRow[] };

/** The sections of a page in the order visitors see them. */
export function SectionManager({ page, sections }: Props) {
  const { lang, tr, pick, toast, report, confirm } = useAdmin();
  const router = useRouter();
  const [items, setItems] = useOptimistic(sections);
  const [busy, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const titleId = useId();
  const hasChanges = page.version !== page.published_version;

  /** Shows the new state at once, then asks the server; a refusal brings the old state back. */
  const run = (next: SectionRow[] | null, work: () => Promise<Result<unknown>>, message?: string) =>
    start(async () => {
      if (next) setItems(next);
      const result = await work().catch((): Failure => ({ ok: false, error: "failed" }));
      if (!result.ok) {
        setFailure(result);
        report(result);
      } else {
        setFailure(null);
        if (message) toast("good", message);
      }
      router.refresh();
    });

  const titleOf = (section: SectionRow) => {
    if (section.name) return section.name;
    const { data } = section;
    const text = [data[`title_${lang}`], data[`heading_${lang}`], data[`line1_${lang}`], data[`eyebrow_${lang}`]].find((value) => typeof value === "string" && value);
    return typeof text === "string" ? text.replaceAll("*", "") : "";
  };
  const labelOf = (section: SectionRow) => (isSectionType(section.type) ? pick(sectionDefinition(section.type).label) : section.type);
  /** For buttons read aloud: tells apart two sections of the same kind. */
  const nameOf = (section: SectionRow) => {
    const title = titleOf(section);
    const name = title ? `${labelOf(section)}: ${title}` : labelOf(section);
    const twins = items.filter((item) => item.type === section.type && titleOf(item) === title);
    return twins.length > 1 ? `${name} (${items.indexOf(section) + 1})` : name;
  };
  const isFixed = (section: SectionRow) => isSectionType(section.type) && sectionDefinition(section.type).fixed === true;
  const available = addableSections(page.key, items.map((item) => item.type));

  const remove = async (section: SectionRow) => {
    const yes = await confirm({
      title: tr(`حذف سكشن «${labelOf(section)}»؟`, `Remove the “${labelOf(section)}” section?`),
      body: tr(
        "يُحذف من المسودة، ويختفي من الموقع عند نشر الصفحة. يمكن استرجاعه من سجل التعديلات. لو تريد إخفاءه مؤقتاً استخدم مفتاح الظهور.",
        "It leaves the draft now and the site when you publish the page. The history can bring it back. To hide it for a while, use the visibility switch.",
      ),
      confirm: tr("احذف", "Remove"),
      danger: true,
    });
    if (yes) run(items.filter((item) => item.id !== section.id), () => deleteSection(section.id), tr("تم حذف السكشن من المسودة.", "Section removed from the draft."));
  };

  const togglePage = async () => {
    const yes = await confirm({
      title: tr("إخفاء الصفحة من الموقع؟", "Take this page off the site?"),
      body: tr("ستختفي الصفحة وروابطها من القوائم فوراً، ويبقى محتواها هنا كمسودة.", "The page and its menu links disappear at once. Its content stays here as a draft."),
      confirm: tr("ألغِ النشر", "Unpublish"),
      danger: true,
    });
    if (yes) run(null, () => unpublish("page", [page.id]), tr("الصفحة غير منشورة الآن.", "The page is no longer published."));
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        <StatusBadge lang={lang} status={page.status} hasChanges={hasChanges} />
        <div className="grow" />
        {(["ar", "en"] as const).map((language) => (
          <a
            key={language}
            href={`/api/admin/preview?path=${encodeURIComponent(`/${language}${pagePath[page.key]}`)}`}
            target="_blank"
            rel="noopener"
            className="adm-btn adm-btn--line adm-btn--sm"
          >
            <Eye aria-hidden className="size-4" />
            {language === "ar" ? tr("معاينة بالعربية", "Preview in Arabic") : tr("معاينة بالإنجليزية", "Preview in English")}
          </a>
        ))}
        {page.status === "published" && page.key !== "home" && (
          <button type="button" disabled={busy} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => void togglePage()}>
            {tr("إلغاء النشر", "Unpublish")}
          </button>
        )}
        <button
          type="button"
          disabled={busy || !hasChanges}
          className="adm-btn adm-btn--gold adm-btn--sm"
          onClick={() => run(null, () => publish("page", page.id), tr("تم نشر الصفحة.", "Page published."))}
        >
          <Send aria-hidden className="size-4 rtl:-scale-x-100" />
          {tr("نشر الصفحة", "Publish page")}
        </button>
      </div>

      {failure && (
        <div role="alert" className="mb-5 border-s-4 border-[#a3301a] bg-[#fff1ec] px-4 py-3">
          <p className="font-semibold">{errors[failure.error][lang]}</p>
          {failure.missing && (
            <ul className="mt-1.5 list-disc ps-5 text-sm">
              {describeMissing("page", failure.missing, lang, sections).map((entry, i) => (
                <li key={i}>{entry}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <SortableList
        items={items}
        isFixed={isFixed}
        nameOf={nameOf}
        disabled={busy}
        className="space-y-2.5"
        onReorder={(next) => run(next, () => reorderSections(page.id, next.map((item) => item.id)))}
      >
        {(section, controls) => {
          const definition = isSectionType(section.type) ? sectionDefinition(section.type) : null;
          const surface = (section.surface || definition?.surfaces[0] || "ivory") as Surface;
          const href = `/admin/pages/${page.key}/sections/${section.id}`;
          return (
            <div className={cn("adm-card flex flex-wrap items-center gap-x-3 gap-y-2 py-3 ps-2 pe-4 sm:flex-nowrap", !section.is_visible && "opacity-65")}>
              {controls ?? <span className="w-[3.75rem] flex-none" />}
              <span
                aria-hidden
                title={pick(surfaceLabels[surface])}
                className={cn("size-9 flex-none border border-ink/20 shadow-[inset_0_-3px_0_rgb(21_18_13/0.15)]", surfaceClass[surface])}
              />
              <Link href={href} className="min-w-0 grow basis-40">
                <span className="flex flex-wrap items-center gap-2 font-semibold">
                  {labelOf(section)}
                  {section.is_demo && <DemoBadge lang={lang} />}
                  {definition?.fixed && <Badge tone="gray">{tr("ثابت أول الصفحة", "Always first")}</Badge>}
                </span>
                <span className="block truncate text-sm text-stone">{titleOf(section)}</span>
              </Link>
              <div className="flex flex-none items-center gap-1.5">
                {definition?.fixed ? null : (
                  <Switch
                    checked={section.is_visible}
                    disabled={busy}
                    label={tr(`إظهار ${nameOf(section)}`, `Show ${nameOf(section)}`)}
                    onChange={(is_visible) =>
                      run(items.map((item) => (item.id === section.id ? { ...item, is_visible } : item)), () => saveSection(section.id, section.version, {}, { is_visible }))
                    }
                  />
                )}
                <Link href={href} className="adm-btn adm-btn--line adm-btn--sm">
                  <Pencil aria-hidden className="size-3.5" />
                  {tr("تعديل", "Edit")}
                </Link>
                {!definition?.fixed && (
                  <button type="button" disabled={busy} className="adm-icon adm-icon--danger" aria-label={tr(`حذف ${nameOf(section)}`, `Remove ${nameOf(section)}`)} onClick={() => void remove(section)}>
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                )}
              </div>
            </div>
          );
        }}
      </SortableList>

      <button type="button" disabled={busy} className="adm-btn adm-btn--ink mt-5" onClick={() => setAdding(true)}>
        <Plus aria-hidden className="size-4" />
        {tr("أضف سكشن", "Add a section")}
      </button>
      <p className="mt-3 text-sm text-stone">
        {tr("الترتيب والإظهار والحذف كلها مسودة حتى تنشر الصفحة.", "Order, visibility and removals stay in the draft until you publish the page.")}
      </p>

      <Modal open={adding} onClose={() => setAdding(false)} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")}>
        <div className="p-6 sm:p-8">
          <h2 id={titleId} className="pe-12 text-xl font-bold">
            {tr("أضف سكشن للصفحة", "Add a section to the page")}
          </h2>
          <p className="mt-1 text-stone">{tr("يُضاف في آخر الصفحة ومخفياً حتى تملأه وتُظهره.", "It is added at the end, hidden until you fill it in and show it.")}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {available.map((type) => {
              const definition = sectionDefinition(type);
              return (
                <li key={type}>
                  <button
                    type="button"
                    disabled={busy}
                    className="adm-card h-full w-full cursor-pointer p-4 text-start transition-colors hover:border-gold hover:bg-lemon-pale"
                    onClick={() =>
                      start(async () => {
                        const result = await addSection(page.id, type);
                        if (!result.ok) return report(result);
                        router.push(`/admin/pages/${page.key}/sections/${result.data.id}`);
                      })
                    }
                  >
                    <span className="block font-semibold">{pick(definition.label)}</span>
                    <span className="mt-0.5 block text-sm text-stone">{pick(definition.about)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Modal>
    </>
  );
}
