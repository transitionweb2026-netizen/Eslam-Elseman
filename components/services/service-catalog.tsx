"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type CSSProperties } from "react";
import type { ServiceCategory } from "@/content/services";
import { BladeButton } from "@/components/ui/blade-button";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import type { Picture } from "@/lib/images";
import type { CategoryOption, ServiceItem, ServiceLabels } from "@/lib/services";
import { ServiceCard } from "./service-card";
import { ServiceModal } from "./service-modal";

type Filter = ServiceCategory | "all";

type Props = {
  items: ServiceItem[];
  labels: ServiceLabels;
  listLabel: string;
  /** Category filter chips (services page). */
  filter?: { label: string; all: string; categories: CategoryOption[] };
  /**
   * Read ?category= and ?procedure= from the URL, so other pages can link to a
   * filtered grid or straight to one procedure's popup.
   */
  readUrl?: boolean;
  /** Booking link and photo of the consultation tile that fills the last row on desktop. */
  help?: { href: string; image: Picture };
  className?: string;
};

type Initial = { category: string | null; procedure: string | null };
const NONE: Initial = { category: null, procedure: null };

/** Grid of procedure cards, each opening the shared procedure popup. */
export function ServiceCatalog(props: Props) {
  if (!props.readUrl) return <CatalogView {...props} initial={NONE} />;
  // Reading the URL happens inside Suspense so the static HTML keeps the full grid.
  return (
    <Suspense fallback={<CatalogView {...props} initial={NONE} />}>
      <CatalogFromUrl {...props} />
    </Suspense>
  );
}

function CatalogFromUrl(props: Props) {
  const params = useSearchParams();
  const initial = { category: params.get("category"), procedure: params.get("procedure") };
  // Remount when the query changes so the new selection takes effect.
  return <CatalogView key={`${initial.category}|${initial.procedure}`} {...props} initial={initial} />;
}

function CatalogView({ items, labels, listLabel, filter, help, className, initial }: Props & { initial: Initial }) {
  const startFilter: Filter = filter?.categories.some((c) => c.id === initial.category) ? (initial.category as ServiceCategory) : "all";
  const [active, setActive] = useState<Filter>(startFilter);
  // Once a filter is used, each change deals the cards again (see .anim-deal).
  const [dealt, setDealt] = useState(false);
  const [openId, setOpenId] = useState<string | null>(items.some((item) => item.id === initial.procedure) ? initial.procedure : null);

  const visible = active === "all" ? items : items.filter((item) => item.category === active);
  const openItem = items.find((item) => item.id === openId) ?? null;
  const remainder = 3 - (visible.length % 3 || 3);

  const chips = filter ? [{ id: "all" as const, label: filter.all, count: items.length }, ...filter.categories] : [];

  return (
    <div className={className}>
      {filter && (
        <div
          role="group"
          aria-label={filter.label}
          className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active === chip.id}
              onClick={() => {
                setActive(chip.id);
                setDealt(true);
              }}
              className="cut-blade flex flex-none items-center gap-2.5 bg-ivory px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-300 [--cut:8px] not-aria-pressed:hover:bg-lemon aria-pressed:bg-ink aria-pressed:text-lemon"
            >
              {chip.label}
              <span className="num text-xs opacity-70">{String(chip.count).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
      )}

      <ul
        aria-label={listLabel}
        className={cn(
          "stage-3 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-16",
          visible.length > 2 && "lg:pb-12",
        )}
      >
        {visible.map((item, i) => (
          <li
            key={dealt ? `${active}-${item.id}` : item.id}
            className={cn(dealt && "anim-deal", "lg:[&:nth-child(3n+2)]:mt-12 lg:[&:nth-child(3n+2)]:-mb-12")}
            style={{ "--i": i } as CSSProperties}
          >
            <ServiceCard item={item} openLabel={labels.open} onOpen={setOpenId} />
          </li>
        ))}
        {/* Desktop: fill the last row's gap with a consultation prompt */}
        {help && remainder > 0 && (
          <li
            key={dealt ? `${active}-help` : "help"}
            className={cn("hidden lg:block", dealt && "anim-deal", remainder === 1 ? "lg:col-span-1" : "lg:col-span-2")}
            style={{ "--i": visible.length } as CSSProperties}
          >
            <Slab
              shape="blade"
              tilt={6}
              className="tone-dark text-ivory [--cut:30px]"
              faceClassName="grain bg-ink"
              contentClassName="min-h-80 justify-end p-9 xl:p-11"
              face={
                <>
                  <Image
                    src={help.image.src}
                    alt={help.image.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 64rem) 60vw, 100vw"
                    className="slab__pic object-cover"
                    style={{ objectPosition: help.image.position }}
                  />
                  <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 via-45% to-ink/10" />
                </>
              }
            >
              <p className="t-card rise max-w-md text-ivory">{labels.help.title}</p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">{labels.help.text}</p>
              <BladeButton href={help.href} className="float mt-8 self-start [--z:14px]">
                {labels.book}
              </BladeButton>
            </Slab>
          </li>
        )}
      </ul>

      <ServiceModal item={openItem} labels={labels} onClose={() => setOpenId(null)} />
    </div>
  );
}
