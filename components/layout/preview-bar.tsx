import Link from "next/link";
import { Eye } from "lucide-react";
import type { Locale } from "@/content/types";

const texts = {
  ar: { title: "وضع المعاينة: تشاهد المسودات قبل النشر", exit: "إنهاء المعاينة", admin: "لوحة التحكم" },
  en: { title: "Preview: you are seeing drafts before they are published", exit: "Exit preview", admin: "Dashboard" },
};

/** Shown only to a signed-in administrator while a preview is open. */
export function PreviewBar({ locale }: { locale: Locale }) {
  const t = texts[locale];
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-lemon px-4 py-2.5 text-sm font-medium text-ink shadow-[0_-8px_30px_rgb(0_0_0/0.25)]">
      <span className="flex items-center gap-2">
        <Eye aria-hidden className="size-4" strokeWidth={2} />
        {t.title}
      </span>
      <Link href="/admin" prefetch={false} className="underline underline-offset-4">
        {t.admin}
      </Link>
      <form action="/api/admin/preview/exit" method="post">
        <button type="submit" className="cursor-pointer bg-ink px-3 py-1.5 text-lemon">
          {t.exit}
        </button>
      </form>
    </div>
  );
}
