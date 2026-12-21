import Image from "next/image";
import { doctor } from "@/content/doctor";
import { picture } from "@/lib/images";
import { Halo3D } from "@/components/brand/halo-3d";
import { PortRing } from "@/components/brand/port-ring";
import { BladeButton } from "@/components/ui/blade-button";
import { Emphasis } from "@/components/ui/emphasis";
import { IncisionLink } from "@/components/ui/incision-link";
import { Slab } from "@/components/ui/slab";
import { anchors, pageHref } from "@/lib/site";
import { cn } from "@/lib/cn";
import type { SectionProps } from "./types";

type Props = SectionProps & {
  /** Background of the strip around the card, matching the section above. */
  surface?: string;
};

/** Closing call to action: a charcoal blade card with the booking button. */
export function CtaBand({ locale, t, surface = "bg-ivory" }: Props) {
  const c = t.cta;
  const photo = picture("cta-band", locale);

  return (
    <section aria-labelledby="cta-title" className={cn("relative py-20 lg:py-28", surface)}>
      <div className="shell">
        <Slab
          shape="blade"
          skin="gild"
          tilt={2.5}
          className="tone-dark h-auto text-ivory [--cut:clamp(28px,4vw,48px)] [--depth:70px] [--rise:0px] [--side:0.12]"
          faceClassName="grain bg-ink"
          contentClassName="px-7 py-12 sm:px-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-16 lg:py-16"
          face={
            <>
              {/* Photo fading in from the end edge */}
              <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 w-full overflow-hidden lg:w-[55%]">
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="(min-width: 64rem) 50vw, 100vw"
                  className="slab__pic object-cover opacity-30 lg:opacity-45"
                  style={{ objectPosition: photo.position }}
                />
                <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/70 to-ink/20 max-lg:from-ink/80 max-lg:to-ink/60 rtl:bg-linear-to-l" />
              </div>
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(50%_80%_at_0%_0%,rgb(208_154_21/0.14),transparent_70%)] rtl:bg-[radial-gradient(50%_80%_at_100%_0%,rgb(208_154_21/0.14),transparent_70%)]"
              />
            </>
          }
        >
          {/* The logo's head and halo, standing off the card's far corner */}
          <Halo3D size="clamp(10rem,19vw,17rem)" className="-end-3 -bottom-14 max-lg:opacity-90 lg:end-10 lg:-bottom-16" />

          <div className="rise lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-lemon">
              <PortRing className="size-4" />
              {doctor.name[locale]}
            </p>
            <h2 id="cta-title" className="t-title mt-5">
              <Emphasis text={c.title} />
            </h2>
            <p className="mt-5 max-w-lg text-lg text-mist">{c.text}</p>
          </div>

          <div className="float relative mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 [--z:20px] lg:col-span-5 lg:mt-0 lg:flex-col lg:items-start lg:ps-8">
            <BladeButton href={pageHref(locale, "contact", { hash: anchors.booking })} size="lg" variant="lemon">
              {c.primary}
            </BladeButton>
            <IncisionLink href={pageHref(locale, "services", { hash: anchors.procedures })} className="text-lemon">
              {c.secondary}
            </IncisionLink>
          </div>
        </Slab>
      </div>
    </section>
  );
}
