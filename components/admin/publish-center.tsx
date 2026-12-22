"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { publishMany, type PublishReport } from "@/lib/admin/actions";
import { errors } from "@/lib/admin/errors";
import { formatDate } from "@/lib/admin/i18n";
import { editPath, typeLabel } from "@/lib/admin/labels";
import type { Failure, IndexRow } from "@/lib/admin/types";
import { useAdmin } from "./provider";
import { DemoBadge, Empty } from "./ui";

/** Everything whose working copy differs from what visitors see. */
export function PublishCenter({ rows }: { rows: IndexRow[] }) {
  const { lang, tr, toast, report } = useAdmin();
  const router = useRouter();
  const changed = rows.filter((row) => row.status === "published" && row.has_changes);
  const drafts = rows.filter((row) => row.status === "draft");
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<PublishReport | null>(null);
  const [busy, start] = useTransition();
  // Updates of live items are ready to go; a draft is published only when chosen.
  const isPicked = (row: IndexRow) => picked[row.entity_id] ?? row.status === "published";
  const chosen = [...changed, ...drafts].filter(isPicked);
  const nameOf = (row: IndexRow) => (lang === "ar" ? row.label_ar || row.label_en : row.label_en || row.label_ar) || tr("بدون اسم", "Untitled");

  const publishChosen = () =>
    start(async () => {
      const answer = await publishMany(chosen.map((row) => ({ type: row.entity_type, id: row.entity_id }))).catch((): Failure => ({ ok: false, error: "failed" }));
      if (!answer.ok) return report(answer);
      setResult(answer.data);
      setPicked({});
      if (answer.data.published) toast("good", tr(`تم نشر ${answer.data.published} عنصر.`, `${answer.data.published} items published.`));
      router.refresh();
    });

  const list = (title: string, about: string, items: IndexRow[]) =>
    items.length > 0 && (
      <section className="mb-8">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mb-3 text-sm text-stone">{about}</p>
        <ul className="adm-card divide-y divide-ink/10">
          {items.map((row) => {
            const skipped = result?.skipped.find((entry) => entry.id === row.entity_id);
            return (
              <li key={row.entity_id} className="flex items-center gap-3 px-4 py-2.5">
                <input
                  type="checkbox"
                  id={`p-${row.entity_id}`}
                  checked={isPicked(row)}
                  onChange={(event) => setPicked((current) => ({ ...current, [row.entity_id]: event.target.checked }))}
                  className="size-4.5 flex-none accent-gold-deep"
                />
                <label htmlFor={`p-${row.entity_id}`} className="min-w-0 grow cursor-pointer">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-semibold" dir="auto">
                      {nameOf(row)}
                    </span>
                    {row.is_demo && <DemoBadge lang={lang} />}
                  </span>
                  <span className="block text-sm text-stone">
                    {typeLabel(row.entity_type, lang)} · {formatDate(lang, row.updated_at)}
                  </span>
                  {skipped && <span className="block text-sm font-medium text-[#a3301a]">{errors[skipped.error][lang]}</span>}
                </label>
                <Link href={editPath(row.entity_type, row.entity_id)} className="adm-btn adm-btn--plain adm-btn--sm">
                  {tr("افتح", "Open")}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    );

  if (changed.length + drafts.length === 0) {
    return (
      <Empty title={tr("كل شيء منشور", "Everything is published")}>
        <p>{tr("ما يراه الزوار هو نفسه المحفوظ هنا.", "Visitors see exactly what is saved here.")}</p>
      </Empty>
    );
  }
  return (
    <>
      <div className="sticky top-16 z-20 mb-6 flex flex-wrap items-center gap-3 border-y border-ink/10 bg-ivory/97 py-3">
        <p role="status" className="grow font-medium">
          {tr(`${chosen.length} عنصر سيُنشر`, `${chosen.length} items will be published`)}
        </p>
        <button type="button" disabled={busy || chosen.length === 0} className="adm-btn adm-btn--gold" onClick={publishChosen}>
          <Send aria-hidden className="size-4 rtl:-scale-x-100" />
          {busy ? tr("جارٍ النشر…", "Publishing…") : tr("انشر المحدد", "Publish selected")}
        </button>
      </div>
      {list(
        tr("تعديلات على محتوى منشور", "Changes to published content"),
        tr("الزوار ما زالوا يرون النسخة القديمة منها.", "Visitors still see the earlier version of these."),
        changed,
      )}
      {list(tr("مسودات لم تُنشر", "Drafts never published"), tr("حددها فقط لو كانت جاهزة.", "Tick them only when they are ready."), drafts)}
    </>
  );
}
