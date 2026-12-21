import Image from "next/image";
import { careStages } from "@/content/care-pathway";
import { PortRing } from "@/components/brand/port-ring";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { picture } from "@/lib/images";
import type { IndexedSectionProps } from "./types";

/**
 * About page: four stages of surgical care as a folding screen. On desktop the
 * four panels are joined and unfold while the page scrolls (.screen in app/depth.css).
 * Photos show places and equipment only (see content/care-pathway.ts).
 */
export function CarePathway({ locale, t, index }: IndexedSectionProps) {
  const c = t.carePathway;

  return (
    <section
      id="care-pathway"
      aria-labelledby="care-pathway-title"
      className="tone-dark grain relative isolate overflow-clip bg-ink text-ivory"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(40%_50%_at_15%_10%,rgb(208_154_21/0.14),transparent_70%)] rtl:bg-[radial-gradient(40%_50%_at_85%_10%,rgb(208_154_21/0.14),transparent_70%)]" />
        <div className="shell h-full">
          <div className="rules h-full [--rule:rgb(208_154_21/0.06)]" />
        </div>
      </div>

      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="care-pathway-title" index={index} eyebrow={c.eyebrow} title={c.title} tone="dark" className="lg:col-span-7" />
          <p className="max-w-md text-lg text-mist lg:col-span-5 lg:pb-2">{c.intro}</p>
        </div>

        <ol className="screen mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-x-0">
          {careStages.map((stage, i) => {
            const photo = picture(stage.image, locale);
            return (
              <li key={stage.id}>
                <figure>
                  <Slab
                    shape="te"
                    skin="gild"
                    tilt={6}
                    onDark
                    className="aspect-[3/4] [--cut:0px]"
                    faceClassName="bg-ink-2"
                    face={
                      <>
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          placeholder="blur"
                          sizes="(min-width: 64rem) 26vw, (min-width: 40rem) 50vw, 100vw"
                          className="slab__pic object-cover"
                          style={{ objectPosition: photo.position }}
                        />
                        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/5 to-ink/25" />
                        <div aria-hidden className="absolute inset-3 border border-lemon/35" />
                      </>
                    }
                  >
                    <span aria-hidden className="float num num-3d absolute start-7 bottom-6 text-7xl leading-none [--z:6px] [--zl:20px]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </Slab>
                  <figcaption className="mt-8 lg:px-5">
                    <p className="flex items-center gap-2.5 font-display text-xl font-semibold text-ivory">
                      <PortRing className="size-4" />
                      {stage.title[locale]}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{stage.text[locale]}</p>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
