import { MessageCircleQuestionMark } from "lucide-react";
import { BladeButton } from "@/components/ui/blade-button";
import { FaqList } from "@/components/ui/faq-list";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import type { SectionProps } from "./types";

/** Questions assigned to the page, with a card that links to the booking form. */
export function Faq({ site, page, data: f, surface, id, index }: SectionProps<"faq">) {
  const { t, clinic } = site;

  const clinicAnswer =
    clinic.address && clinic.hours ? (
      <p>
        {clinic.address} — {clinic.hours}
      </p>
    ) : (
      <div className="flex flex-col items-start gap-3">
        <Pending label={t.pending.short} />
        <p>{f.clinic_pending}</p>
      </div>
    );

  const items = [
    ...site.faqs
      .filter((item) => item.pages.includes(page))
      .map((item) => ({ q: item.q, a: <p className="whitespace-pre-line">{item.a}</p> })),
    ...(f.show_clinic && f.clinic_question ? [{ q: f.clinic_question, a: clinicAnswer }] : []),
  ];

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="shell h-full">
          <div className="rules h-full" />
        </div>
      </div>

      <div className="shell relative grid gap-14 py-24 lg:grid-cols-12 lg:gap-x-12 lg:py-32">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id={`${id}-title`} index={index} eyebrow={f.eyebrow} title={f.title} />

            {f.show_aside && (
            <div className="tone-dark grain cut-bs relative mt-10 bg-ink p-7 text-ivory [--cut:28px]">
              <MessageCircleQuestionMark aria-hidden className="size-7 text-lemon" strokeWidth={1.5} />
              <p className="mt-4 font-display text-xl font-semibold">{f.aside_title}</p>
              <p className="mt-2 text-sm leading-relaxed text-mist">{f.aside_text}</p>
              {f.aside_href && f.aside_label && (
                <BladeButton href={f.aside_href} size="sm" variant="outline-dark" className="mt-6">
                  {f.aside_label}
                </BladeButton>
              )}
            </div>
            )}
          </div>
        </div>

        <FaqList name={id} items={items} className="lg:col-span-8" />
      </div>
    </section>
  );
}
