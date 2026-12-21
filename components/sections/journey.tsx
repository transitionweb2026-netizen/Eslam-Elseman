import { PortRing } from "@/components/brand/port-ring";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { BladeButton } from "@/components/ui/blade-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { anchors, pageHref } from "@/lib/site";
import { cn } from "@/lib/cn";
import type { IndexedSectionProps } from "./types";

type Props = IndexedSectionProps & {
  /** Surface colour of the section above, which shows through the chamfered corner. */
  backing?: string;
};

export function Journey({ locale, t, index, backing = "bg-lemon" }: Props) {
  const j = t.journey;

  return (
    // The backing shows through the chamfered corner, continuing the section above.
    <div className={backing}>
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="tone-dark grain cut-ts relative isolate overflow-hidden bg-ink text-ivory [--cut:clamp(48px,8vw,140px)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgb(208_154_21/0.16),transparent_70%)]" />
        <div className="shell h-full">
          <div className="rules h-full [--rule:rgb(208_154_21/0.06)]" />
        </div>
      </div>

      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading
            id="journey-title"
            index={index}
            eyebrow={j.eyebrow}
            title={j.title}
            tone="dark"
            className="lg:col-span-7"
          />
          <p className="max-w-md text-lg text-mist lg:col-span-5 lg:pb-2">{j.intro}</p>
        </div>

        <div className="relative mt-16 lg:mt-24">
          {/* Desktop timeline: the scalpel line runs through the middle row */}
          <ScalpelRule tone="dark" className="draw-x absolute inset-x-0 top-1/2 hidden -translate-y-1/2 lg:flex" />

          <ol className="relative grid gap-0 lg:h-[30rem] lg:grid-cols-5 lg:gap-6 lg:ps-16">
            {j.steps.map((step, i) => {
              const above = i % 2 === 0;
              return (
                <li
                  key={step.title}
                  className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-10 last:pb-0 lg:grid-cols-1 lg:grid-rows-[1fr_3rem_1fr] lg:gap-0 lg:pb-0"
                >
                  {/* mobile spine */}
                  <span aria-hidden className="absolute start-[19px] top-6 bottom-0 w-px bg-linear-to-b from-gold to-gold/10 lg:hidden" />

                  <div className="relative flex justify-center pt-1 lg:row-start-2 lg:items-center lg:justify-start lg:pt-0">
                    <PortRing className="size-6 bg-ink lg:size-7" />
                  </div>

                  <div
                    className={cn(
                      "reveal lg:relative",
                      above ? "lg:row-start-1 lg:self-end lg:pb-8" : "lg:row-start-3 lg:self-start lg:pt-8",
                    )}
                  >
                    {/* connector between the port and the text */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute start-[13px] hidden h-6 w-px bg-gold/50 lg:block",
                        above ? "bottom-1" : "top-1",
                      )}
                    />
                    <span className="num text-4xl leading-none text-lemon">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-3 font-display text-xl font-semibold text-ivory">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-16 flex lg:mt-20 lg:justify-end">
          <BladeButton href={pageHref(locale, "contact", { hash: anchors.booking })} size="lg">
            {j.cta}
          </BladeButton>
        </div>
      </div>
    </section>
    </div>
  );
}
