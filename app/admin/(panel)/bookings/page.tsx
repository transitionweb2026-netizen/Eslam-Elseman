import type { Metadata } from "next";
import { Bookings } from "@/components/admin/bookings";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { countRows } from "@/lib/admin/data";
import { getLang } from "@/lib/admin/lang";
import { bookingStatuses, type Booking, type BookingStatus } from "@/lib/admin/types";
import { toLatinDigits } from "@/lib/booking/validate";
import { isUuid } from "@/lib/cms/validate";

export const metadata: Metadata = { title: "طلبات الحجز | Bookings" };
export const instant = false;

const PAGE_SIZE = 25;
const columns = "id,name,phone,preferred_contact,preferred_time,service_label,message,locale,status,admin_notes,created_at,updated_at";

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const { client } = await requireAdmin();
  const params = await searchParams;
  const status = bookingStatuses.find((entry) => entry === params.status) ?? "";
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));

  let request = client.from("booking_requests").select(columns, { count: "exact" });
  if (status) request = request.eq("status", status);
  // Characters with a meaning in the filter syntax are not useful in a search.
  const words = toLatinDigits(query).replace(/[%_*,().\\"':]/g, " ").trim();
  if (words) request = request.or(`name.ilike.%${words}%,phone.ilike.%${words.replace(/[\s-]/g, "")}%`);
  const openId = isUuid(params.open) ? params.open : null;

  const [lang, { data, count, error }, open, ...counts] = await Promise.all([
    getLang(),
    request.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1).returns<Booking[]>(),
    openId ? client.from("booking_requests").select(columns).eq("id", openId).maybeSingle<Booking>() : null,
    ...bookingStatuses.map((entry) => countRows(client, "booking_requests", ["status", entry])),
  ]);
  if (error) throw new Error(`Supabase: ${error.message}`);
  const ar = lang === "ar";
  return (
    <>
      <PageTitle
        title={ar ? "طلبات الحجز" : "Booking requests"}
        about={ar ? "بيانات المرضى سرية، ولا يراها إلا المسؤولون." : "Patient details are confidential and visible to administrators only."}
      />
      <Bookings
        key={`${status}|${query}|${page}`}
        bookings={data}
        counts={Object.fromEntries(bookingStatuses.map((entry, i) => [entry, counts[i]])) as Record<BookingStatus, number>}
        total={count ?? 0}
        page={page}
        pageSize={PAGE_SIZE}
        status={status}
        query={query}
        open={open?.data ?? null}
      />
    </>
  );
}
