"use client";

import {
  CalendarCheck, CircleHelp, ExternalLink, FileText, Film, History, Images, Languages, LayoutDashboard, LogOut, Menu, MessageSquareQuote,
  Navigation, Newspaper, PanelBottom, Search, Send, Settings, ShieldCheck, Stethoscope, Tags, Type, UserRound, X, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { Localized } from "@/content/types";
import { logout, setLanguage } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";
import { brandImages } from "@/lib/site";
import { useAdmin } from "./provider";

type Item = { href: string; label: Localized; icon: LucideIcon; count?: "bookings" | "changes" };
const groups: { label: Localized; items: Item[] }[] = [
  {
    label: { ar: "العمل اليومي", en: "Every day" },
    items: [
      { href: "/admin", label: { ar: "نظرة عامة", en: "Overview" }, icon: LayoutDashboard },
      { href: "/admin/bookings", label: { ar: "طلبات الحجز", en: "Booking requests" }, icon: CalendarCheck, count: "bookings" },
      { href: "/admin/publish", label: { ar: "النشر", en: "Publishing" }, icon: Send, count: "changes" },
    ],
  },
  {
    label: { ar: "المحتوى", en: "Content" },
    items: [
      { href: "/admin/pages", label: { ar: "الصفحات والسكاشن", en: "Pages and sections" }, icon: FileText },
      { href: "/admin/doctor", label: { ar: "ملف الدكتور", en: "Doctor profile" }, icon: UserRound },
      { href: "/admin/services", label: { ar: "الخدمات", en: "Services" }, icon: Stethoscope },
      { href: "/admin/specialties", label: { ar: "التخصصات", en: "Specialties" }, icon: ShieldCheck },
      { href: "/admin/videos", label: { ar: "الفيديوهات", en: "Videos" }, icon: Film },
      { href: "/admin/articles", label: { ar: "المقالات", en: "Articles" }, icon: Newspaper },
      { href: "/admin/testimonials", label: { ar: "تجارب المرضى", en: "Testimonials" }, icon: MessageSquareQuote },
      { href: "/admin/faqs", label: { ar: "الأسئلة الشائعة", en: "FAQs" }, icon: CircleHelp },
      { href: "/admin/media", label: { ar: "مكتبة الوسائط", en: "Media library" }, icon: Images },
    ],
  },
  {
    label: { ar: "الموقع", en: "Website" },
    items: [
      { href: "/admin/navigation", label: { ar: "القوائم", en: "Navigation" }, icon: Navigation },
      { href: "/admin/footer", label: { ar: "الفوتر", en: "Footer" }, icon: PanelBottom },
      { href: "/admin/seo", label: { ar: "محركات البحث", en: "Search engines" }, icon: Search },
      { href: "/admin/video-categories", label: { ar: "مواضيع الفيديو", en: "Video topics" }, icon: Tags },
      { href: "/admin/article-categories", label: { ar: "مواضيع المقالات", en: "Article topics" }, icon: Tags },
      { href: "/admin/texts", label: { ar: "نصوص الواجهة", en: "Interface texts" }, icon: Type },
      { href: "/admin/settings", label: { ar: "الإعدادات", en: "Settings" }, icon: Settings },
      { href: "/admin/activity", label: { ar: "سجل التعديلات", en: "History" }, icon: History },
    ],
  },
];

type Props = { name: string; counts: { bookings: number; changes: number }; children: ReactNode };

export function AdminShell({ name, counts, children }: Props) {
  const { lang, tr, pick } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [switching, startSwitch] = useTransition();
  const drawer = useRef<HTMLDialogElement>(null);
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;

  // The menu belongs to the page it was opened on: following a link closes it.
  useEffect(() => {
    const dialog = drawer.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const menu = (
    <div className="flex min-h-full flex-col px-4 py-6">
      <Link href="/admin" className="flex items-center gap-3 px-2">
        <Image src={brandImages.mark.src} width={brandImages.mark.width} height={brandImages.mark.height} alt="" className="h-11 w-auto" />
        <span className="leading-tight">
          <span className="block font-semibold text-lemon">{tr("لوحة التحكم", "Dashboard")}</span>
          <span className="block text-xs text-mist">{tr("د. إسلام السمان", "Dr. Islam El-Samman")}</span>
        </span>
      </Link>
      <nav aria-label={tr("أقسام لوحة التحكم", "Dashboard sections")} className="mt-8 grow space-y-7">
        {groups.map((group) => (
          <div key={group.label.en}>
            <p className="px-3 text-xs font-medium text-mist">{pick(group.label)}</p>
            <ul className="mt-2 space-y-0.5">
              {group.items.map(({ href, label, icon: Icon, count }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 border-s-3 px-3 text-[0.95rem] transition-colors duration-200",
                      isActive(href) ? "border-gold bg-ink-3 font-semibold text-lemon" : "border-transparent text-ivory hover:bg-ink-2 hover:text-lemon",
                    )}
                  >
                    <Icon aria-hidden className="size-4.5 flex-none text-gold" strokeWidth={1.8} />
                    <span className="grow">{pick(label)}</span>
                    {count && counts[count] > 0 && (
                      <span className="num min-w-6 bg-lemon px-1.5 text-center text-xs leading-6 font-bold text-ink">{counts[count]}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-8 border-t border-ink-3 px-2 pt-5 text-sm">
        <Link href="/admin/account" className="block truncate font-medium hover:text-lemon">
          {name}
        </Link>
        <form action={logout}>
          <button type="submit" className="mt-3 flex cursor-pointer items-center gap-2 text-mist hover:text-lemon">
            <LogOut aria-hidden className="size-4 rtl:-scale-x-100" />
            {tr("تسجيل الخروج", "Sign out")}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#content" className="sr-only z-50 bg-lemon px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {tr("تخطَّ إلى المحتوى", "Skip to content")}
      </a>
      <aside className="tone-dark grain sticky top-0 hidden h-dvh overflow-y-auto bg-ink text-ivory lg:block">{menu}</aside>
      <dialog
        ref={drawer}
        aria-label={tr("القائمة", "Menu")}
        onClose={() => setOpenedAt(null)}
        onClick={(event) => event.target === event.currentTarget && setOpenedAt(null)}
        className="tone-dark m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto bg-ink text-ivory backdrop:bg-ink/60 ltr:mr-auto rtl:ml-auto"
      >
        <button type="button" className="absolute end-3 top-3 z-10 grid size-11 cursor-pointer place-items-center text-lemon" aria-label={tr("إغلاق القائمة", "Close menu")} onClick={() => setOpenedAt(null)}>
          <X aria-hidden className="size-5" />
        </button>
        {menu}
      </dialog>

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-ink/10 bg-ivory/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="lg:hidden">
            <button type="button" className="adm-icon" aria-label={tr("فتح القائمة", "Open menu")} onClick={() => setOpenedAt(pathname)}>
              <Menu aria-hidden className="size-5.5" />
            </button>
          </div>
          <div className="grow" />
          <button
            type="button"
            lang={lang === "ar" ? "en" : "ar"}
            aria-label={lang === "ar" ? "English: show the dashboard in English" : "العربية: اعرض لوحة التحكم بالعربية"}
            disabled={switching}
            className="adm-btn adm-btn--plain adm-btn--sm"
            onClick={() =>
              startSwitch(async () => {
                await setLanguage(lang === "ar" ? "en" : "ar");
                router.refresh();
              })
            }
          >
            <Languages aria-hidden className="size-4" />
            {lang === "ar" ? "English" : "العربية"}
          </button>
          <a href={`/${lang}`} target="_blank" rel="noopener" className="adm-btn adm-btn--line adm-btn--sm">
            <ExternalLink aria-hidden className="size-4" />
            {tr("شوف الموقع", "View site")}
          </a>
        </div>
        <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
