import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PortRing } from "@/components/brand/port-ring";
import { Slab } from "@/components/ui/slab";
import { anchors, pageHref } from "@/lib/site";
import { cn } from "@/lib/cn";
import type { Site } from "@/lib/cms/site";
import { SpecialtyIcon } from "./specialty-icon";

/** Each block has its own material, so the row reads as a set of different instruments. */
const surfaces = [
  {
    card: "tone-dark text-ivory",
    face: "grain bg-ink",
    skin: "ink",
    num: "[--num-face:var(--color-gold)]",
    text: "text-mist",
    item: "text-ivory/90",
    core: "fill-gold",
    ring: "stroke-lemon",
    badge: "bg-gold text-ink",
    line: undefined,
    linkText: "text-lemon",
    offset: "",
  },
  {
    card: "text-ink",
    face: "bg-white",
    skin: "gild",
    num: "[--num-face:var(--color-gold)]",
    text: "text-stone",
    item: "text-ink/85",
    core: "fill-gold",
    ring: "stroke-gold-deep",
    badge: "bg-lemon text-ink",
    line: "var(--color-gold-deep)",
    linkText: "text-ink",
    offset: "lg:mt-16",
  },
  {
    card: "tone-lemon text-ink",
    face: "bg-lemon",
    skin: "lemon",
    num: "[--num-face:var(--color-ink)] [--e1:#8a640c] [--e2:#5f4407]",
    text: "text-ink/75",
    item: "text-ink/85",
    core: "fill-ink",
    ring: "stroke-gold-deep",
    badge: "bg-ink text-lemon",
    line: "var(--color-ink)",
    linkText: "text-ink",
    offset: "lg:mt-6",
  },
  {
    card: "text-ink",
    face: "bg-bone",
    skin: "bone",
    num: "[--num-face:var(--color-gold)]",
    text: "text-stone",
    item: "text-ink/85",
    core: "fill-gold-deep",
    ring: "stroke-gold",
    badge: "bg-ink text-lemon",
    line: "var(--color-gold-deep)",
    linkText: "text-ink",
    offset: "lg:mt-20",
  },
] as const;

type Props = {
  site: Site;
  /** Prefix for heading ids, unique on the page. */
  id: string;
  className?: string;
  /** h3 under a section heading; h4 when nested one level deeper. */
  headingLevel?: "h3" | "h4";
};

/**
 * The areas of care, each linking to the procedure index pre-filtered to that
 * area. Specialties and procedures are managed in the dashboard.
 */
export function SpecialtyAreas({ site, id, className, headingLevel: Heading = "h3" }: Props) {
  const { locale, t } = site;

  return (
    <ul className={cn("stage-4 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4 lg:items-start lg:gap-x-12", className)}>
      {site.specialties.map((specialty, i) => {
        const s = surfaces[i % surfaces.length];
        const photo = specialty.image;
        const titleId = `${id}-area-${specialty.slug}`;
        return (
          <li key={specialty.id} className={s.offset}>
            <article aria-labelledby={titleId}>
              <Slab
                shape="te"
                skin={s.skin}
                tilt={11}
                className={cn("[--cut:30px] [--depth:72px]", s.card)}
                faceClassName={s.face}
                contentClassName="min-h-[27rem] p-7"
                hit={
                  <Link
                    href={pageHref(locale, "services", { query: { category: specialty.slug }, hash: anchors.procedures })}
                    className="slab__hit"
                  >
                    <span className="sr-only">
                      {t.services.view} — {specialty.name}
                    </span>
                  </Link>
                }
              >
                <div className="t3d flex items-start justify-between gap-4">
                  <span aria-hidden className={cn("float num num-3d text-6xl leading-none [--z:6px] [--zl:20px]", s.num)}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("cut-blade rise px-2.5 py-1 text-xs font-semibold [--cut:6px]", s.badge)}>
                    <span className="num me-1 not-italic">{String(specialty.services.length).padStart(2, "0")}</span>
                    {t.services.count}
                  </span>
                </div>

                {/* The photo is set into the block, from edge to edge */}
                <div className="relative -mx-7 mt-7 aspect-[16/11]">
                  <div className="relative size-full overflow-hidden bg-ink">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 64rem) 26vw, (min-width: 40rem) 50vw, 100vw"
                      className="slab__pic object-cover"
                      style={{ objectPosition: photo.position }}
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 shadow-[inset_0_12px_18px_-8px_rgb(21_18_13/0.75),inset_0_-8px_14px_-8px_rgb(21_18_13/0.5)]"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-1 origin-left bg-linear-to-r from-gold to-lemon [transform:scaleX(calc(0.22+var(--lift)*0.78))] rtl:origin-right rtl:bg-linear-to-l"
                    />
                  </div>
                </div>

                <Heading id={titleId} className="t-card mt-8">
                  <SpecialtyIcon name={specialty.icon} />
                  {specialty.name}
                </Heading>
                <p className={cn("mt-3 text-sm leading-relaxed", s.text)}>{specialty.description}</p>

                <ul className="mt-6 space-y-2.5">
                  {specialty.services.map((name) => (
                    <li key={name} className={cn("flex items-start gap-2.5 text-sm", s.item)}>
                      <PortRing className="mt-1 size-3" core={s.core} ring={s.ring} />
                      {name}
                    </li>
                  ))}
                </ul>

                <p
                  aria-hidden
                  className={cn("incision mt-auto pt-8 text-sm", s.linkText)}
                  style={s.line ? ({ "--incision-line": s.line } as CSSProperties) : undefined}
                >
                  {t.services.view}
                  <span className="incision__line" />
                </p>
              </Slab>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
