"use client";

import Image from "next/image";
import { Check, Info, Plus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { PortRing } from "@/components/brand/port-ring";
import { BladeButton } from "@/components/ui/blade-button";
import { Modal } from "@/components/ui/modal";
import { Pending } from "@/components/ui/pending";
import { cn } from "@/lib/cn";
import type { ServiceItem, ServiceLabels } from "@/lib/services";

type Props = {
  /** The procedure to show; null keeps the popup closed. */
  item: ServiceItem | null;
  labels: ServiceLabels;
  onClose: () => void;
};

const TITLE_ID = "service-modal-title";

/** Procedure popup: large image and key facts beside the full explanation. */
export function ServiceModal({ item, labels, onClose }: Props) {
  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      labelledBy={TITLE_ID}
      closeLabel={labels.close}
      bodyClassName="lg:grid lg:h-[min(48rem,calc(100dvh-3rem))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:overflow-hidden"
    >
      {item && <Content item={item} labels={labels} />}
    </Modal>
  );
}

function Content({ item, labels }: { item: ServiceItem; labels: ServiceLabels }) {
  const delay = (n: number) => ({ "--delay": `${0.08 + n * 0.06}s` }) as CSSProperties;
  // Only the parts that have content, numbered in order.
  const parts = (["overview", "steps", "benefits", "faq", "gallery"] as const).filter((key) => item[key].length > 0);
  const number = (key: (typeof parts)[number]) => String(parts.indexOf(key) + 1).padStart(2, "0");

  return (
    <>
      {/* Media column: image with the general facts set into it */}
      <aside className="tone-dark relative flex flex-col bg-ink text-ivory lg:h-full lg:justify-end">
        <div className="relative aspect-[16/10] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            placeholder="blur"
            sizes="(min-width: 64rem) 30rem, 100vw"
            className="object-cover"
            style={{ objectPosition: item.image.position }}
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/35 to-ink/40 lg:via-ink/20" />
          <div className="absolute start-6 top-5 flex items-center gap-4 sm:start-8 sm:top-7">
            <span aria-hidden className="num text-5xl leading-none text-lemon sm:text-6xl">
              {item.number}
            </span>
            <span className="cut-blade bg-gold px-3 py-1 text-xs font-semibold text-ink [--cut:6px]">
              {item.categoryLabel}
            </span>
          </div>
        </div>

        {/* Desktop: set into the image. Phones get the same block below the title. */}
        <Facts item={item} labels={labels} className="hidden bg-ink/80 px-8 pt-7 pb-9 backdrop-blur-md lg:block" />
      </aside>

      {/* Content column */}
      <div className="flex min-h-0 flex-col lg:overflow-y-auto lg:overscroll-contain">
        <div className="flex-1 px-6 pt-8 pb-10 sm:px-10 lg:px-12 lg:pt-12">
          <header className="anim-fade pe-12" style={delay(0)}>
            {!item.confirmed && <Pending label={labels.unconfirmed} className="mb-4" />}
            <h2 id={TITLE_ID} className="t-sub">
              {item.name}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-stone">{item.summary}</p>
          </header>

          <Facts
            item={item}
            labels={labels}
            className="tone-dark cut-be mt-8 bg-ink px-6 pt-6 pb-7 text-ivory [--cut:20px] sm:px-8 lg:hidden"
          />

          {item.overview && (
            <Block number={number("overview")} title={labels.overview} style={delay(1)}>
              <p className="leading-relaxed whitespace-pre-line text-ink/85">{item.overview}</p>
            </Block>
          )}

          {item.steps.length > 0 && (
          <Block number={number("steps")} title={labels.involves} style={delay(2)}>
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
          <Block number={number("benefits")} title={labels.benefits} style={delay(3)}>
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
          <Block number={number("faq")} title={labels.faq} style={delay(4)}>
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
            <Block number={number("gallery")} title={labels.gallery} style={delay(5)}>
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
        </div>

        {/* Sticky call to action */}
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 bg-ivory/95 px-6 py-4 backdrop-blur sm:px-10 lg:px-12">
          <p className="hidden text-sm font-medium text-ink sm:block">{item.name}</p>
          <BladeButton href={item.bookHref} variant="ink" className="max-sm:w-full">
            {item.bookLabel}
          </BladeButton>
        </div>
      </div>
    </>
  );
}

function Facts({ item, labels, className }: { item: ServiceItem; labels: ServiceLabels; className: string }) {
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

function Block({ number, title, style, children }: { number: string; title: string; style: CSSProperties; children: ReactNode }) {
  return (
    <section className="anim-fade mt-10" style={style}>
      <h3 className="mb-5 flex items-center gap-3">
        <span className="num text-xl text-gold-deep">{number}</span>
        <span aria-hidden className="h-px w-8 bg-gold" />
        <span className="font-display text-lg font-semibold">{title}</span>
      </h3>
      {children}
    </section>
  );
}
