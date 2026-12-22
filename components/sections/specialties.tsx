import Image from "next/image";
import { PortRing } from "@/components/brand/port-ring";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { Emphasis } from "@/components/ui/emphasis";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass, type SectionValues } from "@/lib/cms/sections";
import { SpecialtyAreas } from "./specialty-areas";
import type { SectionProps } from "./types";

type PanelProps = { panel: SectionValues<"specialty_panels">["panels"][number]; id: string; number: number };

/** Home page: the disciplines as large panels, then the areas of care. */
export function Specialties({ site, data, surface, id, index }: SectionProps<"specialty_panels">) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative pb-28 lg:pb-36", surfaceClass[surface])}>
      <div className="shell">
        {/* Incision divider between About and Specialties */}
        <ScalpelRule tone="light" className="mb-16 lg:mb-20" />

        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} className="lg:col-span-7" />
          <p className="max-w-xl text-lg text-stone lg:col-span-5 lg:pb-2">{data.intro}</p>
        </div>

        <div className="mt-14 grid gap-16 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-x-16">
          {data.panels.map((panel, i) =>
            i % 2 === 0 ? (
              <DarkPanel key={panel.id} panel={panel} id={`${id}-panel-${i + 1}`} number={i + 1} />
            ) : (
              <LemonPanel key={panel.id} panel={panel} id={`${id}-panel-${i + 1}`} number={i + 1} />
            ),
          )}
        </div>

        {/* Areas of care */}
        {data.show_areas && (
        <div className="mt-24 lg:mt-32">
          <div className="reveal flex flex-col gap-4 border-t border-ink/15 pt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div>
              <p className="eyebrow flex items-center gap-3 text-gold-deep">
                <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
                {data.areas_eyebrow}
              </p>
              <h3 className="t-sub mt-4">
                <Emphasis text={data.areas_title} />
              </h3>
            </div>
            <p className="max-w-md text-stone">{data.areas_intro}</p>
          </div>
          <SpecialtyAreas site={site} id={id} headingLevel="h4" className="mt-12" />
        </div>
        )}
      </div>
    </section>
  );
}

/** Large charcoal panel (first, third, …). */
function DarkPanel({ panel, id, number }: PanelProps) {
  const photo = panel.image;
  return (
    <article aria-labelledby={id} className="group [--side:0.8] lg:col-span-7">
      <Slab
        shape="te"
        skin="gild"
        tilt={5}
        className="tone-dark text-ivory [--cut:clamp(32px,4vw,56px)] [--depth:64px]"
        faceClassName="grain bg-ink"
        face={
          photo && (
            <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden sm:aspect-[2/1]">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 64rem) 56vw, 100vw"
                className="slab__pic object-cover"
                style={{ objectPosition: photo.position }}
              />
              {/* The photo melts into the charcoal below it */}
              <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/5 to-ink" />
            </div>
          )
        }
      >
        <div className="t3d flex aspect-[4/3] flex-none items-start justify-between gap-6 p-7 sm:aspect-[2/1] sm:p-10 lg:p-12">
          <PanelTag tag={panel.tag} />
          <span aria-hidden className="float num num-3d text-7xl leading-none [--z:6px] sm:text-8xl">
            {String(number).padStart(2, "0")}
          </span>
        </div>

        <div className="max-w-2xl px-7 pt-2 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12">
          <h3 id={id} className="t-sub">
            {panel.title}
          </h3>
          <p className="mt-4 text-mist">{panel.body}</p>
          <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {panel.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm text-ivory">
                <PortRing className="size-3.5" />
                {point}
              </li>
            ))}
          </ul>
          {panel.link_href && panel.link_label && (
            <IncisionLink href={panel.link_href} className="mt-8 text-lemon">
              {panel.link_label}
            </IncisionLink>
          )}
        </div>
      </Slab>
    </article>
  );
}

/** Offset lemon panel (second, fourth, …). */
function LemonPanel({ panel, id, number }: PanelProps) {
  const photo = panel.image;
  return (
    <article aria-labelledby={id} className="group [--side:-0.8] lg:col-span-5 lg:mt-32">
      <Slab
        shape="bs"
        skin="lemon"
        tilt={6}
        className="tone-lemon text-ink [--cut:clamp(32px,4vw,56px)] [--depth:64px]"
        faceClassName="bg-lemon"
        face={
          photo && (
            <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden bg-ink sm:aspect-[8/5]">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 64rem) 40vw, 100vw"
                className="slab__pic object-cover"
                style={{ objectPosition: photo.position }}
              />
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/45 via-transparent to-ink/50" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-gold" />
            </div>
          )
        }
      >
        <div className="t3d flex aspect-[4/3] flex-none items-start justify-between gap-6 p-7 sm:aspect-[8/5] sm:p-10">
          <PanelTag tag={panel.tag} />
          <span aria-hidden className="float num num-3d text-7xl leading-none [--z:6px] sm:text-8xl">
            {String(number).padStart(2, "0")}
          </span>
        </div>

        <div className="px-7 pt-8 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12">
          <h3 id={id} className="t-sub">
            {panel.title}
          </h3>
          <p className="mt-4 text-ink/80">{panel.body}</p>
          <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {panel.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm">
                <PortRing className="size-3.5" core="fill-ink" ring="stroke-gold-deep" />
                {point}
              </li>
            ))}
          </ul>
          {panel.link_href && panel.link_label && (
            <IncisionLink href={panel.link_href} className="mt-8 self-start" lineColor="var(--color-ink)">
              {panel.link_label}
            </IncisionLink>
          )}
        </div>
      </Slab>
    </article>
  );
}

const PanelTag = ({ tag }: { tag: string }) =>
  tag ? <span className="eyebrow-latin bg-ink/70 px-3 py-1.5 text-lemon outline outline-lemon/40">{tag}</span> : <span />;
