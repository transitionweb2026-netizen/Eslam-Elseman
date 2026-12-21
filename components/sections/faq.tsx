import { MessageCircleQuestionMark } from "lucide-react";
import { clinic } from "@/content/doctor";
import { BladeButton } from "@/components/ui/blade-button";
import { FaqList } from "@/components/ui/faq-list";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { anchors } from "@/lib/site";
import type { IndexedSectionProps } from "./types";

/** Contact page: questions before booking. The aside links to the booking form above. */
export function Faq({ locale, t, index }: IndexedSectionProps) {
  const f = t.faq;

  const clinicAnswer =
    clinic.address && clinic.hours ? (
      <p>
        {clinic.address[locale]} — {clinic.hours[locale]}
      </p>
    ) : (
      <div className="flex flex-col items-start gap-3">
        <Pending label={t.pending.short} />
        <p>{f.clinic.pending}</p>
      </div>
    );

  const items = [
    ...f.items.map((item) => ({ q: item.q, a: <p>{item.a}</p> })),
    { q: f.clinic.q, a: clinicAnswer },
  ];

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative bg-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="shell h-full">
          <div className="rules h-full" />
        </div>
      </div>

      <div className="shell relative grid gap-14 py-24 lg:grid-cols-12 lg:gap-x-12 lg:py-32">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="faq-title" index={index} eyebrow={f.eyebrow} title={f.title} />

            <div className="tone-dark grain cut-bs relative mt-10 bg-ink p-7 text-ivory [--cut:28px]">
              <MessageCircleQuestionMark aria-hidden className="size-7 text-lemon" strokeWidth={1.5} />
              <p className="mt-4 font-display text-xl font-semibold">{f.aside.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-mist">{f.aside.text}</p>
              <BladeButton href={`#${anchors.booking}`} size="sm" variant="outline-dark" className="mt-6">
                {f.aside.cta}
              </BladeButton>
            </div>
          </div>
        </div>

        <FaqList name="faq" items={items} className="lg:col-span-8" />
      </div>
    </section>
  );
}
