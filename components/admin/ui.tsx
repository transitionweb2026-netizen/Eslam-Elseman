import type { ReactNode } from "react";
import type { Lang } from "@/lib/admin/i18n";
import { cn } from "@/lib/cn";

/** Small pieces shared by server and client parts of the dashboard. */

export function PageTitle({ title, about, children }: { title: string; about?: string; children?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h1 className="text-2xl leading-snug font-bold sm:text-3xl">{title}</h1>
        {about && <p className="mt-1.5 text-stone">{about}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}

const tones = {
  green: "bg-[#dfeedd] text-[#1f5a2a]",
  gold: "bg-lemon-pale text-gold-deep",
  gray: "bg-ink/8 text-stone",
  red: "bg-[#fbe4dd] text-[#8d2813]",
  ink: "bg-ink text-lemon",
};

export function Badge({ tone, children, title }: { tone: keyof typeof tones; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={cn("inline-flex items-center px-2 py-0.5 text-xs leading-5 font-semibold whitespace-nowrap", tones[tone])}>
      {children}
    </span>
  );
}

/** Draft, published, or published with newer changes waiting. */
export function StatusBadge({ lang, status, hasChanges }: { lang: Lang; status: "draft" | "published"; hasChanges: boolean }) {
  const ar = lang === "ar";
  if (status === "draft") return <Badge tone="gray">{ar ? "مسودة" : "Draft"}</Badge>;
  if (hasChanges) return <Badge tone="gold">{ar ? "منشور، وفيه تعديلات لم تُنشر" : "Published, changes waiting"}</Badge>;
  return <Badge tone="green">{ar ? "منشور" : "Published"}</Badge>;
}

export function DemoBadge({ lang }: { lang: Lang }) {
  return (
    <Badge tone="red" title={lang === "ar" ? "محتوى مؤقت يحتاج مراجعة الدكتور" : "Temporary content that needs the doctor’s review"}>
      {lang === "ar" ? "تجريبي" : "Demo"}
    </Badge>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-ink/25 px-6 py-14 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-stone">{children}</div>}
    </div>
  );
}

export function Skeleton() {
  return (
    <div aria-hidden className="space-y-6">
      <div className="adm-skeleton h-9 w-64 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="adm-skeleton h-28" />
        ))}
      </div>
      <div className="adm-skeleton h-72" />
    </div>
  );
}
