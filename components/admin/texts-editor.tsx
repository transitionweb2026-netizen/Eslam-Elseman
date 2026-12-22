"use client";

import { RotateCcw, Save, Search, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { publish, saveTexts } from "@/lib/admin/actions";
import type { Lang } from "@/lib/admin/i18n";
import type { Row } from "@/lib/admin/types";
import { interfaceGroups, type UiTexts } from "@/lib/cms/interface-texts";
import { cn } from "@/lib/cn";
import { useAdmin } from "./provider";
import { PageTitle, StatusBadge } from "./ui";

type Texts = Record<Lang, Record<string, string>>;
type Props = { row: Row; base: Texts };

/** Small texts of the interface. An empty field uses the built-in text shown in it. */
export function TextsEditor({ row, base }: Props) {
  const { lang, tr, pick, toast, report, setDirty } = useAdmin();
  const router = useRouter();
  const [meta, setMeta] = useState(row);
  const [values, setValues] = useState<Texts>({ ar: row.texts_ar as Record<string, string>, en: row.texts_en as Record<string, string> });
  const [saved, setSaved] = useState(values);
  const [contentLang, setContentLang] = useState<Lang>("ar");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const hasChanges = meta.version !== meta.published_version;

  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);

  const set = (path: string, value: string) =>
    setValues((current) => {
      const next = { ...current[contentLang] };
      if (value) next[path] = value;
      else delete next[path];
      return { ...current, [contentLang]: next };
    });

  async function run(andPublish: boolean) {
    setBusy(true);
    let answer = dirty ? await saveTexts(row.id, meta.version, values).catch(() => null) : ({ ok: true, data: meta } as const);
    if (answer?.ok) {
      const next = { ar: answer.data.texts_ar as Record<string, string>, en: answer.data.texts_en as Record<string, string> };
      setValues(next);
      setSaved(next);
      setMeta(answer.data);
      if (andPublish) answer = await publish("texts", row.id).catch(() => null);
    }
    setBusy(false);
    if (!answer?.ok) return report(answer ?? { ok: false, error: "failed" });
    setMeta(answer.data);
    toast("good", andPublish ? tr("تم النشر.", "Published.") : tr("تم حفظ المسودة.", "Draft saved."));
    router.refresh();
  }

  const words = query.trim().toLocaleLowerCase();
  const paths = Object.keys(base[contentLang]).filter(
    (path) => !words || `${base[contentLang][path]} ${values[contentLang][path] ?? ""}`.toLocaleLowerCase().includes(words),
  );

  return (
    <>
      <PageTitle
        title={tr("نصوص الواجهة", "Interface texts")}
        about={tr("الأزرار ورسائل النماذج والنوافذ. اترك الحقل فارغاً لاستخدام النص الأصلي.", "Buttons, form messages and popups. Leave a field empty to use the original text.")}
      >
        <StatusBadge lang={lang} status={meta.status} hasChanges={hasChanges} />
      </PageTitle>
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-y border-ink/10 bg-ivory/97 px-4 py-2.5 backdrop-blur-sm sm:-mx-8 sm:px-8">
        <div role="group" aria-label={tr("لغة المحتوى", "Content language")} className="flex border border-ink/25 bg-white">
          {(["ar", "en"] as const).map((language) => (
            <button key={language} type="button" aria-pressed={contentLang === language} onClick={() => setContentLang(language)} className="min-h-10 cursor-pointer px-4 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-lemon">
              {language === "ar" ? "العربية" : "English"}
            </button>
          ))}
        </div>
        <label className="relative min-w-44 grow">
          <span className="sr-only">{tr("بحث في النصوص", "Search texts")}</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-3 size-4 text-stone" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("ابحث عن نص", "Find a text")} className="adm-input !min-h-10 ps-9" />
        </label>
        <p role="status" className={cn("text-sm font-medium", dirty ? "text-gold-deep" : "text-stone")}>
          {busy ? tr("جارٍ الحفظ…", "Saving…") : dirty ? tr("تعديلات غير محفوظة", "Unsaved changes") : hasChanges ? tr("المسودة محفوظة", "Draft saved") : tr("محفوظ ومنشور", "Saved and published")}
        </p>
        <button type="button" disabled={busy || !dirty} className="adm-btn adm-btn--ink adm-btn--sm" onClick={() => void run(false)}>
          <Save aria-hidden className="size-4" />
          {tr("حفظ مسودة", "Save draft")}
        </button>
        <button type="button" disabled={busy || (!dirty && !hasChanges)} className="adm-btn adm-btn--gold adm-btn--sm" onClick={() => void run(true)}>
          <Send aria-hidden className="size-4 rtl:-scale-x-100" />
          {tr("نشر", "Publish")}
        </button>
      </div>

      <div className="space-y-3">
        {(Object.keys(interfaceGroups) as (keyof UiTexts)[]).map((group) => {
          const own = paths.filter((path) => path.startsWith(`${group}.`));
          if (own.length === 0) return null;
          const changed = own.filter((path) => values[contentLang][path]).length;
          return (
            <details key={group} open={words !== "" || undefined} className="adm-card group">
              <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-5 font-semibold">
                <span className="grow">{pick(interfaceGroups[group])}</span>
                <span className="text-sm font-normal text-stone">
                  {changed > 0 ? tr(`${changed} معدَّل من ${own.length}`, `${changed} of ${own.length} changed`) : own.length}
                </span>
              </summary>
              <div className="grid gap-5 border-t border-ink/10 p-5 sm:grid-cols-2">
                {own.map((path) => {
                  const original = base[contentLang][path];
                  const value = values[contentLang][path] ?? "";
                  return (
                    <div key={path} className={cn(original.length > 70 && "sm:col-span-2")}>
                      <label htmlFor={path} className="mb-1 block text-sm text-stone" dir={contentLang === "ar" ? "rtl" : "ltr"}>
                        {original}
                      </label>
                      <div className="flex items-start gap-1">
                        <textarea
                          id={path}
                          rows={1}
                          maxLength={1200}
                          dir={contentLang === "ar" ? "rtl" : "ltr"}
                          lang={contentLang}
                          value={value}
                          placeholder={original}
                          onChange={(event) => set(path, event.target.value)}
                          className="adm-input !min-h-11"
                        />
                        {value && (
                          <button type="button" className="adm-icon" title={tr("النص الأصلي", "Original text")} aria-label={tr("ارجع للنص الأصلي", "Back to the original text")} onClick={() => set(path, "")}>
                            <RotateCcw aria-hidden className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}
