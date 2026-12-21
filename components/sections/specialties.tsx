import { PortRing } from "@/components/brand/port-ring";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { SutureArt, TriangulationArt } from "@/components/brand/illustrations";
import { Emphasis } from "@/components/ui/emphasis";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { anchors, pageHref } from "@/lib/site";
import { SpecialtyAreas } from "./specialty-areas";
import type { IndexedSectionProps } from "./types";

/** Home page: the two disciplines as large panels, then the four areas of care. */
export function Specialties({ locale, t, index }: IndexedSectionProps) {
  const s = t.specialties;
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
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(50%_45%_at_85%_10%,rgb(208_154_21/0.2),transparent_70%)] rtl:bg-[radial-gradient(50%_45%_at_15%_10%,rgb(208_154_21/0.2),transparent_70%)]"
                />
              }
              contentClassName="p-7 sm:p-10 lg:min-h-[40rem] lg:p-12"
            >
              <div className="t3d flex items-start justify-between gap-6">
                <span className="eyebrow-latin border border-lemon/40 px-3 py-1.5 text-lemon">{s.laparoscopic.tag}</span>
                <span aria-hidden className="float num num-3d text-7xl leading-none [--z:6px] sm:text-8xl">
                  01
                </span>
              </div>

              <div className="float art-shadow mt-4 w-full max-w-[24rem] self-center [--z:10px] [--zl:32px] sm:self-end lg:-mt-6">
                <TriangulationArt className="w-full" />
              </div>

              <div className="mt-6 max-w-lg lg:mt-auto">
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
              contentClassName="p-7 sm:p-10 lg:p-12"
            >
              <div className="t3d flex items-start justify-between gap-6">
                <span className="eyebrow-latin border border-ink/40 px-3 py-1.5">{s.general.tag}</span>
                <span
                  aria-hidden
                  className="float num num-3d text-7xl leading-none [--e1:#8a640c] [--e2:#5f4407] [--num-face:var(--color-ink)] [--z:6px] sm:text-8xl"
                >
                  02
                </span>
              </div>

              <div className="float art-shadow mt-8 w-full max-w-sm [--z:10px] [--zl:32px]">
                <SutureArt className="w-full" />
              </div>

              <h3 id="spec-gen" className="t-sub mt-8">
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
