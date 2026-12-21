import { MessageCircleQuestionMark, Plus } from "lucide-react";
import { clinic } from "@/content/doctor";
import { BladeButton } from "@/components/ui/blade-button";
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

        <div className="lg:col-span-8">
          {items.map((item, i) => (
            <details
              key={item.q}
              name="faq"
              open={i === 0}
              className="faq-item group relative border-s-[3px] border-t border-s-transparent border-t-ink/15 transition-colors duration-500 last:border-b last:border-b-ink/15 open:border-s-gold open:bg-white/70"
            >
              <summary className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-4 px-2 py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:px-5">
                <span className="num text-2xl text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-lg leading-snug font-semibold sm:text-xl">{item.q}</h3>
                <span className="cut-blade grid size-10 place-items-center bg-bone text-ink transition-colors duration-300 [--cut:7px] group-open:bg-gold group-hover:bg-lemon">
                  <Plus aria-hidden className="size-4 transition-transform duration-500 group-open:rotate-45" strokeWidth={1.8} />
                </span>
              </summary>
              <div className="ps-[3.75rem] pe-6 pb-7 leading-relaxed text-stone sm:ps-[5rem] sm:pe-16">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
