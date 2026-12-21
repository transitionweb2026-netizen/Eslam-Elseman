import Image from "next/image";
import { PortRing } from "@/components/brand/port-ring";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { Emphasis } from "@/components/ui/emphasis";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { picture } from "@/lib/images";
import { anchors, pageHref } from "@/lib/site";
import { SpecialtyAreas } from "./specialty-areas";
import type { IndexedSectionProps } from "./types";

/** Home page: the two disciplines as large panels, then the four areas of care. */
export function Specialties({ locale, t, index }: IndexedSectionProps) {
  const s = t.specialties;
  const lapPhoto = picture("card-laparoscopic", locale);
  const genPhoto = picture("card-general", locale);
  const servicesFor = (category: string) => pageHref(locale, "services", { query: { category }, hash: anchors.procedures });

  return (
    <section id="specialties" aria-labelledby="specialties-title" className="relative bg-ivory pb-28 lg:pb-36">
      <div className="shell">
        {/* Incision divider between About and Specialties */}
        <ScalpelRule tone="light" className="mb-16 lg:mb-20" />

        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="specialties-title" index={index} eyebrow={s.eyebrow} title={s.title} className="lg:col-span-7" />
          <p className="max-w-xl text-lg text-stone lg:col-span-5 lg:pb-2">{s.intro}</p>
        </div>

        <div className="mt-14 grid gap-16 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-x-16">
          {/* Laparoscopic — large charcoal panel */}
          <article aria-labelledby="spec-lap" className="group [--side:0.8] lg:col-span-7">
            <Slab
              shape="te"
              skin="gild"
              tilt={5}
              className="tone-dark text-ivory [--cut:clamp(32px,4vw,56px)] [--depth:64px]"
              faceClassName="grain bg-ink"
              face={
                <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden sm:aspect-[2/1]">
                  <Image
                    src={lapPhoto.src}
                    alt={lapPhoto.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 64rem) 56vw, 100vw"
                    className="slab__pic object-cover"
                    style={{ objectPosition: lapPhoto.position }}
                  />
                  {/* The photo melts into the charcoal below it */}
                  <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/5 to-ink" />
                </div>
              }
            >
              <div className="t3d flex aspect-[4/3] flex-none items-start justify-between gap-6 p-7 sm:aspect-[2/1] sm:p-10 lg:p-12">
                <span className="eyebrow-latin bg-ink/70 px-3 py-1.5 text-lemon outline outline-lemon/40">{s.laparoscopic.tag}</span>
                <span aria-hidden className="float num num-3d text-7xl leading-none [--z:6px] sm:text-8xl">
                  01
                </span>
              </div>

              <div className="max-w-2xl px-7 pt-2 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12">
                <h3 id="spec-lap" className="t-sub">
                  {s.laparoscopic.title}
                </h3>
                <p className="mt-4 text-mist">{s.laparoscopic.body}</p>
                <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {s.laparoscopic.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 text-sm text-ivory">
                      <PortRing className="size-3.5" />
                      {point}
                    </li>
                  ))}
                </ul>
                <IncisionLink href={servicesFor("laparoscopic")} className="mt-8 text-lemon">
                  {s.laparoscopic.link}
                </IncisionLink>
              </div>
            </Slab>
          </article>

          {/* General — offset lemon panel */}
          <article aria-labelledby="spec-gen" className="group [--side:-0.8] lg:col-span-5 lg:mt-32">
            <Slab
              shape="bs"
              skin="lemon"
              tilt={6}
              className="tone-lemon text-ink [--cut:clamp(32px,4vw,56px)] [--depth:64px]"
              faceClassName="bg-lemon"
              face={
                <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden bg-ink sm:aspect-[8/5]">
                  <Image
                    src={genPhoto.src}
                    alt={genPhoto.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 64rem) 40vw, 100vw"
                    className="slab__pic object-cover"
                    style={{ objectPosition: genPhoto.position }}
                  />
                  <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/45 via-transparent to-ink/50" />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-gold" />
                </div>
              }
            >
              <div className="t3d flex aspect-[4/3] flex-none items-start justify-between gap-6 p-7 sm:aspect-[8/5] sm:p-10">
                <span className="eyebrow-latin bg-ink/70 px-3 py-1.5 text-lemon outline outline-lemon/40">{s.general.tag}</span>
                <span aria-hidden className="float num num-3d text-7xl leading-none [--z:6px] sm:text-8xl">
                  02
                </span>
              </div>

              <div className="px-7 pt-8 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12">
              <h3 id="spec-gen" className="t-sub">
                {s.general.title}
              </h3>
              <p className="mt-4 text-ink/80">{s.general.body}</p>
              <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {s.general.points.map((point) => (
                  <li key={point} className="flex items-center gap-3 text-sm">
                    <PortRing className="size-3.5" core="fill-ink" ring="stroke-gold-deep" />
                    {point}
                  </li>
                ))}
              </ul>
              <IncisionLink href={servicesFor("general")} className="mt-8 self-start" lineColor="var(--color-ink)">
                {s.general.link}
              </IncisionLink>
              </div>
            </Slab>
          </article>
        </div>

        {/* Areas of care */}
        <div className="mt-24 lg:mt-32">
          <div className="reveal flex flex-col gap-4 border-t border-ink/15 pt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div>
              <p className="eyebrow flex items-center gap-3 text-gold-deep">
                <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
                {s.areas.eyebrow}
              </p>
              <h3 className="t-sub mt-4">
                <Emphasis text={s.areas.title} />
              </h3>
            </div>
            <p className="max-w-md text-stone">{s.areas.intro}</p>
          </div>
          <SpecialtyAreas locale={locale} t={t} headingLevel="h4" className="mt-12" />
        </div>
      </div>
    </section>
  );
}
