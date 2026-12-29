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

/** Procedures listed on a card; the rest are counted in a last line. */
const LISTED = 5;

/**
 * Cards per row from `lg` and from `xl`, for any number of specialties: rows are
 * full where possible, and a shorter last row is centred (5 → 3 + 2).
 */
function columns(count: number) {
  if (count % 3 === 0) return { lg: 3, xl: 3 };
  if (count % 4 === 0 || count % 4 === 3) return { lg: 2, xl: 4 };
  return { lg: 3, xl: 3 };
}

/**
 * Where the eye stands for card `i` (the `--side` of app/depth.css): towards the
 * middle of its row, so every block shows the walls that face the centre.
 */
function side(i: number, count: number, cols: number) {
  const row = Math.floor(i / cols);
  const inRow = Math.min(cols, count - row * cols);
  // Centre of the card, in columns from the inline start (a short row is centred).
  const x = (cols - inRow) / 2 + (i - row * cols) + 0.5;
  const t = ((cols / 2 - x) / ((cols - 1) / 2)) * (cols === 2 ? 0.7 : 1);
  // Never straight ahead: a block seen square-on looks flat.
  return Number((Math.sign(t || 1) * Math.max(Math.abs(t), 0.55)).toFixed(2));
}

/**
 * The areas of care, each linking to the procedure index pre-filtered to that
 * area. Specialties and procedures are managed in the dashboard.
 */
export function SpecialtyAreas({ site, id, className, headingLevel: Heading = "h3" }: Props) {
  const { locale, t } = site;
  const count = site.specialties.length;
  const cols = columns(count);

  return (
    <ul
      className={cn(
        // Every card in a row stands as tall as the tallest one.
        "flex flex-wrap justify-center gap-y-14 [column-gap:var(--gap)] [--cols:1] [--gap:2.5rem] sm:[--cols:2] lg:[--cols:var(--cols-lg)] lg:[--gap:3rem]",
        "xl:[--cols:var(--cols-xl)]",
        className,
      )}
      style={{ "--cols-lg": cols.lg, "--cols-xl": cols.xl } as CSSProperties}
    >
      {site.specialties.map((specialty, i) => {
        const s = surfaces[i % surfaces.length];
        const photo = specialty.image;
        const titleId = `${id}-area-${specialty.slug}`;
        const listed = specialty.services.slice(0, LISTED);
        const more = specialty.services.length - listed.length;
        return (
          <li
            key={specialty.id}
            className="flex [--side:0.7] sm:[--side:var(--side-sm)] lg:[--side:var(--side-lg)] xl:[--side:var(--side-xl)]"
            style={
              {
                flex: "0 0 calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols))",
                "--side-sm": side(i, count, 2),
                "--side-lg": side(i, count, cols.lg),
                "--side-xl": side(i, count, cols.xl),
              } as CSSProperties
            }
          >
            <article aria-labelledby={titleId} className="min-w-0 flex-1">
              <Slab
                shape="te"
                skin={s.skin}
                tilt={11}
                className={cn("[--cut:30px] [--depth:72px]", s.card)}
                faceClassName={s.face}
                contentClassName="min-h-[27rem] p-7"
                hit={
                  <Link
                    href={pageHref(locale, "services", {
                      // Without procedures yet, the card opens the whole index rather than an empty filter.
                      query: specialty.services.length > 0 ? { category: specialty.slug } : undefined,
                      hash: anchors.procedures,
                    })}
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
                  {specialty.services.length > 0 && (
                    <span className={cn("cut-blade rise px-2.5 py-1 text-xs font-semibold [--cut:6px]", s.badge)}>
                      <span className="num me-1 not-italic">{String(specialty.services.length).padStart(2, "0")}</span>
                      {t.services.count}
                    </span>
                  )}
                </div>

                {/* The photo is set into the block, from edge to edge */}
                <div className="relative -mx-7 mt-7 aspect-[16/11]">
                  <div className="relative size-full overflow-hidden bg-ink">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      placeholder="blur"
                      sizes={`(min-width: 80rem) ${Math.ceil(100 / cols.xl)}vw, (min-width: 64rem) ${Math.ceil(100 / cols.lg)}vw, (min-width: 40rem) 50vw, 100vw`}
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
                {specialty.description && (
                  <p className={cn("mt-3 text-sm leading-relaxed whitespace-pre-line", s.text)}>{specialty.description}</p>
                )}

                {listed.length > 0 && (
                  <ul className="mt-6 space-y-2.5">
                    {listed.map((name) => (
                      <li key={name} className={cn("flex items-start gap-2.5 text-sm", s.item)}>
                        <PortRing className="mt-1 size-3 flex-none" core={s.core} ring={s.ring} />
                        {name}
                      </li>
                    ))}
                    {more > 0 && (
                      <li className={cn("ps-5.5 text-sm font-semibold", s.item)}>
                        <span dir="ltr" className="num not-italic">
                          +{more}
                        </span>{" "}
                        {t.services.count}
                      </li>
                    )}
                  </ul>
                )}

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
