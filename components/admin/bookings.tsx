"use client";

import { MessageCircle, Phone, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { deleteBooking, updateBooking } from "@/lib/admin/actions";
import { formatDate } from "@/lib/admin/i18n";
import { bookingStatusLabels } from "@/lib/admin/labels";
import { bookingStatuses, type Booking, type BookingStatus } from "@/lib/admin/types";
import { cn } from "@/lib/cn";
import { useAdmin } from "./provider";
import { Badge, Empty } from "./ui";

type Props = {
  bookings: Booking[];
  counts: Record<BookingStatus, number>;
  total: number;
  page: number;
  pageSize: number;
  status: BookingStatus | "";
  query: string;
  open: Booking | null;
};

const tone = { new: "ink", contacted: "gold", completed: "green", archived: "gray" } as const;
const times = {
  any: { ar: "أي وقت", en: "Any time" },
  morning: { ar: "صباحاً", en: "Morning" },
  evening: { ar: "مساءً", en: "Evening" },
};

/** Booking requests. Patient details: shown to administrators only, never cached or logged. */
export function Bookings({ bookings, counts, total, page, pageSize, status, query, open: initial }: Props) {
  const { lang, tr, pick } = useAdmin();
  const router = useRouter();
  const [openId, setOpenId] = useState(initial?.id ?? null);
  const [text, setText] = useState(query);
  const [loading, startLoading] = useTransition();
  const titleId = useId();
  const open = bookings.find((entry) => entry.id === openId) ?? (initial?.id === openId ? initial : null);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const go = (next: { status?: string; q?: string; page?: number }) => {
    const params = new URLSearchParams();
    const wanted = { status, q: query, page: 1, ...next };
    if (wanted.status) params.set("status", wanted.status);
    if (wanted.q) params.set("q", wanted.q);
    if (wanted.page > 1) params.set("page", String(wanted.page));
    startLoading(() => router.push(`/admin/bookings${params.size ? `?${params}` : ""}`));
  };
  const all = bookingStatuses.reduce((sum, key) => sum + counts[key], 0);

  return (
    <>
      <div role="group" aria-label={tr("الحالة", "Status")} className="mb-4 flex flex-wrap gap-2">
        {(["", ...bookingStatuses] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={status === key}
            onClick={() => go({ status: key })}
            className="adm-btn adm-btn--line adm-btn--sm aria-pressed:!border-ink aria-pressed:!bg-ink aria-pressed:text-lemon"
          >
            {key ? pick(bookingStatusLabels[key]) : tr("الكل", "All")}
            <span className="num opacity-75">{key ? counts[key] : all}</span>
          </button>
        ))}
      </div>
      <form
        role="search"
        className="mb-5 flex gap-2"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          go({ q: text.trim() });
        }}
      >
        <label className="relative grow">
          <span className="sr-only">{tr("بحث في الطلبات", "Search requests")}</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-3.5 size-4 text-stone" />
          <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder={tr("ابحث بالاسم أو رقم التليفون", "Search by name or phone")} className="adm-input ps-9" />
        </label>
        <button type="submit" className="adm-btn adm-btn--ink">
          {tr("بحث", "Search")}
        </button>
      </form>

      <div aria-busy={loading} className={cn("transition-opacity", loading && "opacity-50")}>
        {bookings.length === 0 ? (
          <Empty title={query || status ? tr("لا توجد نتائج", "Nothing matches") : tr("لا توجد طلبات بعد", "No requests yet")}>
            <p>{query || status ? tr("جرّب بحثاً آخر.", "Try another search.") : tr("ستظهر هنا طلبات الحجز المرسلة من الموقع.", "Requests sent from the website will appear here.")}</p>
          </Empty>
        ) : (
          <div className="adm-card overflow-x-auto">
            <table className="w-full text-start">
              <thead className="hidden border-b border-ink/12 text-sm text-stone md:table-header-group">
                <tr>
                  {[tr("الاسم", "Name"), tr("التليفون", "Phone"), tr("الخدمة", "Service"), tr("التاريخ", "Date"), tr("الحالة", "Status")].map((heading) => (
                    <th key={heading} scope="col" className="px-5 py-3 text-start font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {bookings.map((entry) => (
                  <tr key={entry.id} className="relative block px-5 py-3.5 hover:bg-lemon-pale md:table-row md:p-0">
                    <td className="block md:table-cell md:px-5 md:py-3.5">
                      <button type="button" className="cursor-pointer text-start font-semibold after:absolute after:inset-0" onClick={() => setOpenId(entry.id)}>
                        {entry.name}
                      </button>
                    </td>
                    <td dir="ltr" className="num inline-block text-start text-sm md:table-cell md:px-5 rtl:text-end">
                      {entry.phone}
                    </td>
                    <td className="block text-sm text-stone md:table-cell md:px-5">{entry.service_label || "—"}</td>
                    <td className="block text-sm whitespace-nowrap text-stone md:table-cell md:px-5">{formatDate(lang, entry.created_at)}</td>
                    <td className="mt-1 block md:mt-0 md:table-cell md:px-5">
                      <Badge tone={tone[entry.status]}>{pick(bookingStatusLabels[entry.status])}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && (
        <nav aria-label={tr("صفحات الطلبات", "Request pages")} className="mt-5 flex items-center justify-center gap-3">
          <button type="button" disabled={page <= 1} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => go({ page: page - 1 })}>
            {tr("السابق", "Previous")}
          </button>
          <span className="text-sm">{tr(`صفحة ${page} من ${pages}`, `Page ${page} of ${pages}`)}</span>
          <button type="button" disabled={page >= pages} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => go({ page: page + 1 })}>
            {tr("التالي", "Next")}
          </button>
        </nav>
      )}

      <Modal open={open !== null} onClose={() => setOpenId(null)} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")} size="md">
        {open && <Details key={open.id} booking={open} titleId={titleId} onDeleted={() => setOpenId(null)} />}
      </Modal>
    </>
  );
}

function Details({ booking, titleId, onDeleted }: { booking: Booking; titleId: string; onDeleted: () => void }) {
  const { lang, tr, pick, toast, report, confirm } = useAdmin();
  const router = useRouter();
  const [notes, setNotes] = useState(booking.admin_notes);
  const [busy, start] = useTransition();

  const change = (changes: Parameters<typeof updateBooking>[1], message: string) =>
    start(async () => {
      const result = await updateBooking(booking.id, changes);
      if (!result.ok) return report(result);
      toast("good", message);
      router.refresh();
    });
  const remove = async () => {
    const yes = await confirm({
      title: tr("حذف طلب الحجز نهائياً؟", "Delete this request permanently?"),
      body: tr("تُحذف بيانات المريض ولا يمكن استرجاعها. لو تريد الاحتفاظ بها اختر «مؤرشف».", "The patient’s details are erased and cannot be restored. To keep them, choose “Archived”."),
      confirm: tr("احذف نهائياً", "Delete permanently"),
      danger: true,
    });
    if (!yes) return;
    start(async () => {
      const result = await deleteBooking(booking.id);
      if (!result.ok) return report(result);
      toast("good", tr("تم حذف الطلب.", "Request deleted."));
      onDeleted();
      router.refresh();
    });
  };
  // Egyptian numbers are usually typed without the country code.
  const international = booking.phone.replace(/^\+/, "").replace(/^0(?=1\d{9}$)/, "20");

  return (
    <div className="p-6 sm:p-8">
      <h2 id={titleId} className="pe-12 text-2xl font-bold" dir="auto">
        {booking.name}
      </h2>
      <p className="mt-1 text-sm text-stone">
        {formatDate(lang, booking.created_at)} · {booking.locale === "ar" ? tr("من النسخة العربية", "From the Arabic site") : tr("من النسخة الإنجليزية", "From the English site")}
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <a href={`tel:${booking.phone}`} className={cn("adm-btn", booking.preferred_contact === "phone" ? "adm-btn--gold" : "adm-btn--line")}>
          <Phone aria-hidden className="size-4" />
          <span dir="ltr">{booking.phone}</span>
        </a>
        <a href={`https://wa.me/${international}`} target="_blank" rel="noopener noreferrer" className={cn("adm-btn", booking.preferred_contact === "whatsapp" ? "adm-btn--gold" : "adm-btn--line")}>
          <MessageCircle aria-hidden className="size-4" />
          WhatsApp
        </a>
      </div>
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
        <dt className="text-stone">{tr("طريقة التواصل المفضلة", "Preferred contact")}</dt>
        <dd className="font-medium">{booking.preferred_contact === "phone" ? tr("مكالمة", "Phone call") : "WhatsApp"}</dd>
        <dt className="text-stone">{tr("الخدمة", "Service")}</dt>
        <dd className="font-medium">{booking.service_label || "—"}</dd>
        <dt className="text-stone">{tr("الوقت المفضل", "Preferred time")}</dt>
        <dd className="font-medium">{pick(times[booking.preferred_time])}</dd>
        <dt className="text-stone">{tr("الرسالة", "Message")}</dt>
        <dd className="whitespace-pre-wrap" dir="auto">
          {booking.message || "—"}
        </dd>
      </dl>

      <fieldset className="mt-7" disabled={busy}>
        <legend className="mb-2 font-medium">{tr("حالة الطلب", "Status")}</legend>
        <div className="flex flex-wrap gap-2">
          {bookingStatuses.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={booking.status === key}
              onClick={() => booking.status !== key && change({ status: key }, tr("تم تحديث الحالة.", "Status updated."))}
              className="adm-btn adm-btn--line adm-btn--sm aria-pressed:!border-ink aria-pressed:!bg-ink aria-pressed:text-lemon"
            >
              {pick(bookingStatusLabels[key])}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block">
        <span className="mb-1.5 block font-medium">{tr("ملاحظات داخلية", "Internal notes")}</span>
        <textarea rows={3} maxLength={4000} dir="auto" value={notes} onChange={(event) => setNotes(event.target.value)} className="adm-input" />
      </label>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={busy || notes === booking.admin_notes}
          className="adm-btn adm-btn--ink adm-btn--sm"
          onClick={() => change({ admin_notes: notes }, tr("تم حفظ الملاحظات.", "Notes saved."))}
        >
          {tr("احفظ الملاحظات", "Save notes")}
        </button>
        <button type="button" disabled={busy} className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => void remove()}>
          <Trash2 aria-hidden className="size-4" />
          {tr("حذف الطلب", "Delete request")}
        </button>
      </div>
    </div>
  );
}
