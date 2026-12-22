"use client";

import { Copy, Plus, Search, Send, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { deleteContent, duplicateContent, publishMany, reorderContent, unpublish } from "@/lib/admin/actions";
import type { ListRow } from "@/lib/admin/data";
import { errors } from "@/lib/admin/errors";
import { formatDate } from "@/lib/admin/i18n";
import type { AdminMedia, Failure, Result } from "@/lib/admin/types";
import { entities, type ContentType } from "@/lib/cms/entities";
import { cn } from "@/lib/cn";
import { MediaThumb } from "./media/thumb";
import { useAdmin } from "./provider";
import { SortableList } from "./sortable";
import { Badge, DemoBadge, Empty, PageTitle, StatusBadge } from "./ui";

type Props = {
  type: ContentType;
  rows: ListRow[];
  media: AdminMedia[];
  /** Values of the filter column with their names. */
  filters: { value: string; label: string }[];
};

const flagLabels = {
  off: { ar: "متوقف", en: "Off" },
  unapproved: { ar: "بدون موافقة المريض", en: "Not approved by the patient" },
  unconfirmed: { ar: "لم يؤكده الدكتور", en: "Not confirmed by the doctor" },
  no_video: { ar: "بدون فيديو", en: "No video yet" },
  no_body: { ar: "بدون نص كامل", en: "No full text yet" },
};

/** Any list of content: search, filters, order, and actions on one or many items. */
export function CollectionList({ type, rows, media, filters }: Props) {
  const { lang, tr, pick, toast, report, confirm } = useAdmin();
  const router = useRouter();
  const definition = entities[type];
  const { collection } = definition;
  const [items, setItems] = useOptimistic(rows);
  const [busy, start] = useTransition();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"" | "draft" | "published" | "changes" | "demo">("");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const images = useMemo(() => new Map(media.map((entry) => [entry.id, entry])), [media]);

  const words = query.trim().toLocaleLowerCase();
  const visible = items.filter(
    (row) =>
      (!words || `${row.ar} ${row.en}`.toLocaleLowerCase().includes(words)) &&
      (!filter || row.filter === filter) &&
      (!status || (status === "changes" ? row.status === "published" && row.hasChanges : status === "demo" ? row.isDemo : row.status === status)),
  );
  // The header, the footer and the button are separate lists with their own order.
  const grouped = type === "navigation";
  const canOrder = collection?.order && !words && !status && (grouped || !filter);
  const groups = grouped
    ? filters.filter((entry) => !filter || entry.value === filter).map((entry) => ({ ...entry, rows: visible.filter((row) => row.filter === entry.value) }))
    : [{ value: "", label: "", rows: visible }];
  const chosen = selected.filter((id) => visible.some((row) => row.id === id));
  const nameOf = (row: ListRow) => (lang === "ar" ? row.ar || row.en : row.en || row.ar) || tr("بدون اسم", "Untitled");

  const run = (work: () => Promise<Result<unknown>>, message: string, next?: ListRow[]) =>
    start(async () => {
      if (next) setItems(next);
      const result = await work().catch((): Failure => ({ ok: false, error: "failed" }));
      if (!result.ok) report(result);
      else if (message) toast("good", message);
      router.refresh();
    });

  const publishItems = (ids: string[]) =>
    start(async () => {
      const result = await publishMany(ids.map((id) => ({ type, id }))).catch((): Failure => ({ ok: false, error: "failed" }));
      if (!result.ok) return report(result);
      if (result.data.published) toast("good", tr(`تم نشر ${result.data.published}.`, `${result.data.published} published.`));
      for (const skipped of result.data.skipped.slice(0, 3)) {
        const row = items.find((item) => item.id === skipped.id);
        toast("bad", `${row ? nameOf(row) : ""}: ${errors[skipped.error][lang]}`);
      }
      setSelected([]);
      router.refresh();
    });

  const removeItems = async (ids: string[]) => {
    const live = ids.filter((id) => items.find((row) => row.id === id)?.status === "published").length;
    const only = ids.length === 1 ? items.find((row) => row.id === ids[0]) : undefined;
    const yes = await confirm({
      title: only ? tr(`حذف «${nameOf(only)}»؟`, `Delete “${nameOf(only)}”?`) : tr(`حذف ${ids.length} عناصر؟`, `Delete ${ids.length} items?`),
      body: live
        ? tr("المنشور منها يختفي من الموقع فوراً. يمكن استرجاعها من سجل التعديلات كمسودات.", "Published items disappear from the site at once. The history can restore them as drafts.")
        : tr("يمكن استرجاعها من سجل التعديلات.", "The history can restore them."),
      confirm: tr("احذف", "Delete"),
      danger: true,
    });
    if (!yes) return;
    start(async () => {
      let removed = 0;
      for (const id of ids) {
        const result = await deleteContent(type, id).catch((): Failure => ({ ok: false, error: "failed" }));
        if (result.ok) removed++;
        else report(result);
      }
      if (removed) toast("good", tr("تم الحذف.", "Deleted."));
      setSelected([]);
      router.refresh();
    });
  };
  const unpublishItems = async (ids: string[]) => {
    const yes = await confirm({
      title: tr("إلغاء النشر؟", "Unpublish?"),
      body: tr("تختفي من الموقع فوراً وتبقى هنا كمسودات.", "They disappear from the site at once and stay here as drafts."),
      confirm: tr("ألغِ النشر", "Unpublish"),
      danger: true,
    });
    if (yes) {
      setSelected([]);
      run(() => unpublish(type, ids), tr("تم إلغاء النشر.", "Unpublished."));
    }
  };

  const waiting = items.filter((row) => row.status === "published" && row.hasChanges);

  return (
    <>
      <PageTitle title={pick(definition.many)} about={collection?.help && pick(collection.help)}>
        {waiting.length > 0 && (
          <button type="button" disabled={busy} className="adm-btn adm-btn--line" onClick={() => publishItems(waiting.map((row) => row.id))}>
            <Send aria-hidden className="size-4 rtl:-scale-x-100" />
            {tr(`انشر التعديلات (${waiting.length})`, `Publish changes (${waiting.length})`)}
          </button>
        )}
        {collection?.create && (
          <Link href={`/admin/${definition.path}/new`} className="adm-btn adm-btn--gold">
            <Plus aria-hidden className="size-4" />
            {tr(`${definition.one.ar}: إضافة`, `Add ${definition.one.en.toLowerCase()}`)}
          </Link>
        )}
      </PageTitle>

      <div className="mb-5 flex flex-wrap gap-3">
        <label className="relative min-w-52 grow">
          <span className="sr-only">{tr("بحث", "Search")}</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-3.5 size-4 text-stone" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("ابحث بالاسم", "Search by name")} className="adm-input ps-9" />
        </label>
        {filters.length > 1 && (
          <select aria-label={tr("التصنيف", "Category")} value={filter} onChange={(event) => setFilter(event.target.value)} className="adm-input !w-auto">
            <option value="">{tr("الكل", "All")}</option>
            {filters.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        )}
        <select aria-label={tr("الحالة", "Status")} value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="adm-input !w-auto">
          <option value="">{tr("كل الحالات", "Any status")}</option>
          <option value="published">{tr("منشور", "Published")}</option>
          <option value="changes">{tr("تعديلات لم تُنشر", "Changes waiting")}</option>
          <option value="draft">{tr("مسودة", "Draft")}</option>
          <option value="demo">{tr("تجريبي", "Demo")}</option>
        </select>
      </div>

      {chosen.length > 0 && (
        <div className="sticky top-16 z-20 mb-4 flex flex-wrap items-center gap-2 bg-ink px-4 py-2.5 text-ivory">
          <p className="grow text-sm font-medium" role="status">
            {tr(`${chosen.length} محدد`, `${chosen.length} selected`)}
          </p>
          <button type="button" disabled={busy} className="adm-btn adm-btn--gold adm-btn--sm" onClick={() => publishItems(chosen)}>
            {tr("نشر", "Publish")}
          </button>
          <button type="button" disabled={busy} className="adm-btn adm-btn--line adm-btn--sm text-ink" onClick={() => void unpublishItems(chosen)}>
            {tr("إلغاء النشر", "Unpublish")}
          </button>
          <button type="button" disabled={busy} className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => void removeItems(chosen)}>
            {tr("حذف", "Delete")}
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <Empty title={items.length ? tr("لا توجد نتائج", "Nothing matches") : tr("لا يوجد شيء بعد", "Nothing here yet")}>
          <p>{items.length ? tr("جرّب كلمة أخرى أو ألغِ الفلاتر.", "Try another word or clear the filters.") : collection?.help ? pick(collection.help) : tr("ابدأ بإضافة أول عنصر.", "Start by adding the first one.")}</p>
        </Empty>
      ) : (
        groups.map((group) => (
          <section key={group.value} aria-label={group.label || pick(definition.many)} className="mb-8">
            {group.label && <h2 className="mb-3 text-lg font-bold">{group.label}</h2>}
            <SortableList
              items={group.rows}
              nameOf={nameOf}
              disabled={!canOrder || busy}
              className="space-y-2"
              onReorder={(next) => {
                const others = items.filter((row) => !next.some((entry) => entry.id === row.id));
                run(() => reorderContent(type, next.map((row) => row.id)), tr("تم حفظ الترتيب كمسودة. انشر التعديلات ليظهر على الموقع.", "Order saved as a draft. Publish the changes to show it on the site."), [...next, ...others]);
              }}
            >
              {(row, controls) => {
                const image = row.imageId ? images.get(row.imageId) : undefined;
                const name = nameOf(row);
                const isSelected = selected.includes(row.id);
                return (
                  <div className={cn("adm-card flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 ps-2 pe-3 sm:flex-nowrap", isSelected && "!border-gold !bg-lemon-pale")}>
                    {controls}
                    <label className="grid size-10 flex-none cursor-pointer place-items-center">
                      <span className="sr-only">{tr(`تحديد ${name}`, `Select ${name}`)}</span>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => setSelected((list) => (isSelected ? list.filter((id) => id !== row.id) : [...list, row.id]))}
                        className="size-4.5 accent-gold-deep"
                      />
                    </label>
                    {definition.imageField && (
                      <span className="relative block size-14 flex-none overflow-hidden bg-ink">{image && <MediaThumb media={image} sizes="56px" />}</span>
                    )}
                    <Link href={`/admin/${definition.path}/${row.id}`} className="min-w-0 grow basis-44">
                      <span className="block truncate font-semibold" dir="auto">
                        {name}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-stone">
                        <StatusBadge lang={lang} status={row.status} hasChanges={row.hasChanges} />
                        {row.isDemo && <DemoBadge lang={lang} />}
                        {row.flags.map((flag) => (
                          <Badge key={flag} tone="gray">
                            {pick(flagLabels[flag])}
                          </Badge>
                        ))}
                        <span className="hidden md:inline">{formatDate(lang, row.updatedAt)}</span>
                      </span>
                    </Link>
                    <div className="flex flex-none items-center">
                      {(row.status === "draft" || row.hasChanges) && (
                        <button type="button" disabled={busy} title={tr("نشر", "Publish")} aria-label={tr(`نشر ${name}`, `Publish ${name}`)} className="adm-icon" onClick={() => publishItems([row.id])}>
                          <Send aria-hidden className="size-4 rtl:-scale-x-100" />
                        </button>
                      )}
                      {row.status === "published" && (
                        <button type="button" disabled={busy} title={tr("إلغاء النشر", "Unpublish")} aria-label={tr(`إلغاء نشر ${name}`, `Unpublish ${name}`)} className="adm-icon" onClick={() => void unpublishItems([row.id])}>
                          <Undo2 aria-hidden className="size-4" />
                        </button>
                      )}
                      {collection?.duplicate && (
                        <button
                          type="button"
                          disabled={busy}
                          title={tr("عمل نسخة", "Duplicate")}
                          aria-label={tr(`نسخ ${name}`, `Duplicate ${name}`)}
                          className="adm-icon"
                          onClick={() => run(() => duplicateContent(type, row.id), tr("تم عمل نسخة كمسودة.", "A copy was added as a draft."))}
                        >
                          <Copy aria-hidden className="size-4" />
                        </button>
                      )}
                      <button type="button" disabled={busy} title={tr("حذف", "Delete")} aria-label={tr(`حذف ${name}`, `Delete ${name}`)} className="adm-icon adm-icon--danger" onClick={() => void removeItems([row.id])}>
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  </div>
                );
              }}
            </SortableList>
          </section>
        ))
      )}
      {collection?.order && !canOrder && visible.length > 1 && (
        <p className="text-sm text-stone">{tr("لتغيير الترتيب ألغِ البحث والفلاتر أولاً.", "Clear the search and filters to change the order.")}</p>
      )}
    </>
  );
}
