import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, FilePlus2, Film, ImagePlus, Send, Stethoscope } from "lucide-react";
import { Badge, Empty, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { countRows, getIndex, getRevisions } from "@/lib/admin/data";
import { formatDate } from "@/lib/admin/i18n";
import { getLang } from "@/lib/admin/lang";
import { actionLabels, bookingStatusLabels, editPath, typeLabel } from "@/lib/admin/labels";
import type { Booking } from "@/lib/admin/types";

export const metadata: Metadata = { title: "نظرة عامة | Overview" };
export const instant = false;

export default async function Overview() {
  const { admin, client } = await requireAdmin();
  const [lang, index, media, newBookings, bookings, revisions] = await Promise.all([
    getLang(),
    getIndex(client),
    countRows(client, "media_assets"),
    countRows(client, "booking_requests", ["status", "new"]),
    client
      .from("booking_requests")
      .select("id,name,service_label,status,created_at")
      .order("created_at", { ascending: false })
      .limit(5)
      .returns<Pick<Booking, "id" | "name" | "service_label" | "status" | "created_at">[]>(),
    getRevisions(client, 8),
  ]);
  const ar = lang === "ar";
  const of = (type: string) => index.filter((row) => row.entity_type === type);
  const drafts = index.filter((row) => row.status === "draft").length;
  const waiting = index.filter((row) => row.status === "published" && row.has_changes).length;
  const demo = index.filter((row) => row.is_demo).length;

  const figures = [
    { label: ar ? "الصفحات" : "Pages", value: of("page").length, href: "/admin/pages" },
    { label: ar ? "صفحات منشورة" : "Published pages", value: of("page").filter((row) => row.status === "published").length, href: "/admin/pages" },
    { label: ar ? "مسودات" : "Drafts", value: drafts, href: "/admin/publish" },
    { label: ar ? "الخدمات" : "Services", value: of("service").length, href: "/admin/services" },
    { label: ar ? "المقالات" : "Articles", value: of("article").length, href: "/admin/articles" },
    { label: ar ? "الفيديوهات" : "Videos", value: of("video").length, href: "/admin/videos" },
    { label: ar ? "ملفات الوسائط" : "Media files", value: media, href: "/admin/media" },
    { label: ar ? "حجوزات جديدة" : "New bookings", value: newBookings, href: "/admin/bookings" },
  ];
  const quick = [
    { label: ar ? "مقال جديد" : "New article", href: "/admin/articles/new", icon: FilePlus2 },
    { label: ar ? "فيديو جديد" : "New video", href: "/admin/videos/new", icon: Film },
    { label: ar ? "خدمة جديدة" : "New service", href: "/admin/services/new", icon: Stethoscope },
    { label: ar ? "رفع صور" : "Upload images", href: "/admin/media", icon: ImagePlus },
    { label: ar ? "طلبات الحجز" : "Booking requests", href: "/admin/bookings", icon: CalendarCheck },
  ];

  return (
    <>
      <PageTitle title={ar ? `أهلاً، ${admin.name}` : `Welcome, ${admin.name}`} about={ar ? "كل الأرقام هنا من قاعدة البيانات مباشرة." : "Every figure here comes straight from the database."}>
        {waiting > 0 && (
          <Link href="/admin/publish" className="adm-btn adm-btn--gold">
            <Send aria-hidden className="size-4 rtl:-scale-x-100" />
            {ar ? `انشر التعديلات (${waiting})` : `Publish changes (${waiting})`}
          </Link>
        )}
      </PageTitle>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {figures.map((figure) => (
          <li key={figure.label}>
            <Link href={figure.href} className="adm-card flex h-full flex-col-reverse justify-end p-4 transition-colors hover:border-gold sm:p-5">
              <span className="mt-1 text-sm text-stone">{figure.label}</span>
              <span className="num text-4xl leading-none font-bold sm:text-5xl">{figure.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      {demo > 0 && (
        <p className="mt-5 border-s-4 border-gold bg-lemon-pale px-4 py-3 text-sm">
          {ar
            ? `${demo} عنصر ما زال محتوى تجريبياً مؤقتاً ويحتاج مراجعة الدكتور قبل إطلاق الموقع. ستجد عليه شارة «تجريبي».`
            : `${demo} items are still temporary demo content and need the doctor’s review before launch. They carry a “Demo” label.`}
        </p>
      )}

      <h2 className="mt-10 mb-3 text-lg font-bold">{ar ? "إجراءات سريعة" : "Quick actions"}</h2>
      <ul className="flex flex-wrap gap-2.5">
        {quick.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="adm-btn adm-btn--line">
              <Icon aria-hidden className="size-4 text-gold-deep" />
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="recent-bookings">
          <h2 id="recent-bookings" className="mb-3 text-lg font-bold">
            {ar ? "آخر طلبات الحجز" : "Latest booking requests"}
          </h2>
          {bookings.data?.length ? (
            <ul className="adm-card divide-y divide-ink/10">
              {bookings.data.map((booking) => (
                <li key={booking.id}>
                  <Link href={`/admin/bookings?open=${booking.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 hover:bg-lemon-pale">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{booking.name}</span>
                      <span className="block truncate text-sm text-stone">
                        {booking.service_label} · {formatDate(lang, booking.created_at)}
                      </span>
                    </span>
                    <Badge tone={booking.status === "new" ? "ink" : "gray"}>{bookingStatusLabels[booking.status][lang]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title={ar ? "لا توجد طلبات بعد" : "No requests yet"}>
              <p>{ar ? "ستظهر هنا طلبات الحجز المرسلة من الموقع." : "Requests sent from the website will appear here."}</p>
            </Empty>
          )}
        </section>

        <section aria-labelledby="recent-edits">
          <h2 id="recent-edits" className="mb-3 text-lg font-bold">
            {ar ? "آخر التعديلات" : "Recent edits"}
          </h2>
          {revisions.length ? (
            <ul className="adm-card divide-y divide-ink/10">
              {revisions.map((entry) => {
                const href = entry.action === "delete" ? null : editPath(entry.entity_type, entry.entity_id);
                const body = (
                  <>
                    <span className="block truncate">
                      <span className="font-semibold">{actionLabels[entry.action][lang]}</span> {typeLabel(entry.entity_type, lang)}
                      {entry.label && `: ${entry.label}`}
                    </span>
                    <span className="block text-sm text-stone">
                      {entry.actor_name} · {formatDate(lang, entry.created_at)}
                    </span>
                  </>
                );
                return (
                  <li key={entry.id}>
                    {href ? (
                      <Link href={href} className="block px-5 py-3 hover:bg-lemon-pale">
                        {body}
                      </Link>
                    ) : (
                      <div className="px-5 py-3">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty title={ar ? "لا توجد تعديلات بعد" : "No edits yet"} />
          )}
        </section>
      </div>
    </>
  );
}
