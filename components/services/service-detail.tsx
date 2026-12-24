import Image from "next/image";
import { Check, Info, Plus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { PortRing } from "@/components/brand/port-ring";
import { cn } from "@/lib/cn";
import type { ServiceItem, ServiceLabels } from "@/lib/services";

/**
 * The explanation of one procedure, shared by its popup (components/services/service-modal.tsx)
 * and its own page (app/[lang]/services/[slug]). Only the parts that have content are shown.
 *
 * `level` is the heading level of the procedure's title: 2 in the popup, 1 on the page.
 * Part headings sit one level below it.
 */
export function ServiceSections({ item, labels, level }: { item: ServiceItem; labels: ServiceLabels; level: 1 | 2 }) {
  const delay = (n: number) => ({ "--delay": `${0.08 + n * 0.06}s` }) as CSSProperties;
  const parts = (["overview", "steps", "benefits", "faq", "gallery"] as const).filter((key) => item[key].length > 0);
  const number = (key: (typeof parts)[number]) => String(parts.indexOf(key) + 1).padStart(2, "0");
  const Heading = level === 1 ? "h2" : "h3";

  return (
    <>
      {item.overview && (
        <Block heading={Heading} number={number("overview")} title={labels.overview} style={delay(1)}>
          <p className="leading-relaxed whitespace-pre-line text-ink/85">{item.overview}</p>
        </Block>
      )}

      {item.steps.length > 0 && (
        <Block heading={Heading} number={number("steps")} title={labels.involves} style={delay(2)}>
          <ol className="relative space-y-5">
            <span aria-hidden className="absolute inset-y-3 start-[1.1rem] w-px bg-gold/40" />
            {item.steps.map((step, i) => (
              <li key={step} className="relative flex gap-4">
                <span className="cut-blade relative grid size-9 flex-none place-items-center bg-ink text-sm text-lemon [--cut:6px]">
                  <span className="num">{i + 1}</span>
                </span>
                <p className="pt-1 leading-relaxed text-ink/85">{step}</p>
              </li>
            ))}
          </ol>
        </Block>
      )}

      {item.benefits.length > 0 && (
        <Block heading={Heading} number={number("benefits")} title={labels.benefits} style={delay(3)}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {item.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 bg-lemon-pale px-4 py-3.5 text-[0.95rem] leading-snug">
                <Check aria-hidden className="mt-0.5 size-4 flex-none text-gold-deep" strokeWidth={2.4} />
                {benefit}
              </li>
            ))}
          </ul>
        </Block>
      )}

      {item.faq.length > 0 && (
        <Block heading={Heading} number={number("faq")} title={labels.faq} style={delay(4)}>
          <div className="border-t border-ink/15">
            {item.faq.map((entry) => (
              <details key={entry.q} className="faq-item group/faq border-b border-ink/15">
                <summary className="flex items-center justify-between gap-4 py-4 font-medium">
                  {entry.q}
                  <span className="cut-blade grid size-8 flex-none place-items-center bg-bone text-ink transition-colors [--cut:5px] group-open/faq:bg-ink group-open/faq:text-lemon">
                    <Plus aria-hidden className="size-4 transition-transform duration-500 group-open/faq:rotate-45" strokeWidth={1.8} />
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-stone">{entry.a}</p>
              </details>
            ))}
          </div>
        </Block>
      )}

      {item.gallery.length > 0 && (
        <Block heading={Heading} number={number("gallery")} title={labels.gallery} style={delay(5)}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {item.gallery.map((photo) => (
              <li key={photo.src.src} className="relative aspect-[4/3] overflow-hidden bg-ink">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 64rem) 14rem, 45vw"
                  className="object-cover"
                  style={{ objectPosition: photo.position }}
                />
              </li>
            ))}
          </ul>
        </Block>
      )}

      <p className="mt-10 flex items-start gap-3 text-sm text-stone">
        <Info aria-hidden className="mt-0.5 size-4 flex-none text-gold-deep" strokeWidth={2} />
        {labels.note}
      </p>
    </>
  );
}

/** Anaesthesia, duration, stay and recovery, when they are filled in. */
export function ServiceFacts({ item, labels, className }: { item: ServiceItem; labels: ServiceLabels; className: string }) {
  if (item.facts.length === 0) return null;
  return (
    <div className={cn("relative", className)}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-gold via-gold-soft to-lemon rtl:bg-linear-to-l" />
      <p className="eyebrow flex items-center gap-2.5 text-lemon">
        <PortRing className="size-4" />
        {labels.facts}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
        {item.facts.map((fact) => (
          <div key={fact.label} className="border-s border-gold/40 ps-4">
            <dt className="text-xs text-mist">{fact.label}</dt>
            <dd className="mt-1 text-sm leading-snug font-medium text-ivory">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Block({
  heading: Heading,
  number,
  title,
  style,
  children,
}: {
  heading: "h2" | "h3";
  number: string;
  title: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <section className="anim-fade mt-10" style={style}>
      <Heading className="mb-5 flex items-center gap-3">
        <span className="num text-xl text-gold-deep">{number}</span>
        <span aria-hidden className="h-px w-8 bg-gold" />
        <span className="font-display text-lg font-semibold">{title}</span>
      </Heading>
      {children}
    </section>
  );
}
