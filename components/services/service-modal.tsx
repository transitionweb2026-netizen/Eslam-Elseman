"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { BladeButton } from "@/components/ui/blade-button";
import { Modal } from "@/components/ui/modal";
import { Pending } from "@/components/ui/pending";
import type { ServiceItem, ServiceLabels } from "@/lib/services";
import { ServiceFacts, ServiceSections } from "./service-detail";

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
        <ServiceFacts item={item} labels={labels} className="hidden bg-ink/80 px-8 pt-7 pb-9 backdrop-blur-md lg:block" />
      </aside>

      {/* Content column */}
      <div className="flex min-h-0 flex-col lg:overflow-y-auto lg:overscroll-contain">
        <div className="flex-1 px-6 pt-8 pb-10 sm:px-10 lg:px-12 lg:pt-12">
          <header className="anim-fade pe-12" style={{ "--delay": "0.08s" } as CSSProperties}>
            {!item.confirmed && <Pending label={labels.unconfirmed} className="mb-4" />}
            <h2 id={TITLE_ID} className="t-sub">
              {item.name}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-stone">{item.summary}</p>
          </header>

          <ServiceFacts
            item={item}
            labels={labels}
            className="tone-dark cut-be mt-8 bg-ink px-6 pt-6 pb-7 text-ivory [--cut:20px] sm:px-8 lg:hidden"
          />

          <ServiceSections item={item} labels={labels} level={2} />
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
