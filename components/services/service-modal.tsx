"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { BladeButton } from "@/components/ui/blade-button";
import { Modal } from "@/components/ui/modal";
import { Pending } from "@/components/ui/pending";
import type { ServiceItem, ServiceLabels } from "@/lib/services";
import { ServiceSections } from "./service-detail";

type Props = {
  /** The procedure to show; null keeps the popup closed. */
  item: ServiceItem | null;
  labels: ServiceLabels;
  onClose: () => void;
};

const TITLE_ID = "service-modal-title";

/** Procedure popup: large image beside the full explanation. */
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
      {/* Media column */}
      <aside className="tone-dark relative flex flex-col bg-ink text-ivory lg:h-full">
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
          {/* Shade behind the number and the specialty label */}
          <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/70 via-ink/10 to-transparent" />
          <div className="absolute start-6 top-5 flex items-center gap-4 sm:start-8 sm:top-7">
            <span aria-hidden className="num text-5xl leading-none text-lemon sm:text-6xl">
              {item.number}
            </span>
            <span className="cut-blade bg-gold px-3 py-1 text-xs font-semibold text-ink [--cut:6px]">
              {item.categoryLabel}
            </span>
          </div>
        </div>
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
