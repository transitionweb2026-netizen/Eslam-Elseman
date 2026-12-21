import { Hourglass, Quote, ShieldCheck } from "lucide-react";
import { services } from "@/content/services";
import { videoTestimonials, writtenTestimonials, type VideoTestimonial, type WrittenTestimonial } from "@/content/testimonials";
import type { Locale } from "@/content/types";
import type { Dictionary } from "@/content/dictionaries/ar";
import { VideoFrame } from "@/components/media/video-frame";
import { Pending } from "@/components/ui/pending";
import { Redacted } from "@/components/ui/redacted";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import type { IndexedSectionProps } from "./types";

type Variant = "home" | "about" | "services" | "videos";
type Tone = "light" | "dark";

type Props = IndexedSectionProps & {
  variant: Variant;
  /** Section background; the cards adapt to light or dark. */
  tone?: Tone;
  surface?: string;
};

const serviceName = (locale: Locale, id?: string) => services.find((s) => s.id === id)?.name[locale];

/**
 * Patient testimonials, placed where they are relevant:
 * home (written + video), About (written), Services and Videos (video stories).
 * Only consented testimonials from content/testimonials.ts are shown;
 * until then each position is an "awaiting patient consent" slot.
 */
export function Testimonials({ locale, t, index, variant, tone = "light", surface }: Props) {
  const tt = t.testimonials;
  const heading =
    variant === "home" ? { eyebrow: tt.eyebrow, title: tt.title } : { eyebrow: tt[variant].eyebrow, title: tt[variant].title };
  const isEmpty =
    variant === "home"
      ? writtenTestimonials.length + videoTestimonials.length === 0
      : variant === "about"
        ? writtenTestimonials.length === 0
        : videoTestimonials.length === 0;

  const dark = tone === "dark";
  const id = `testimonials-${variant}`;

  return (
    <section
      id="testimonials"
      aria-labelledby={id}
      className={cn(
        "relative isolate overflow-clip",
        dark ? "tone-dark grain bg-ink text-ivory" : "text-ink",
        surface ?? (dark ? undefined : "bg-ivory"),
      )}
    >
      {dark && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_90%_20%,rgb(208_154_21/0.14),transparent_70%)] rtl:bg-[radial-gradient(40%_60%_at_10%_20%,rgb(208_154_21/0.14),transparent_70%)]" />
          <div className="shell h-full">
            <div className="rules h-full [--rule:rgb(208_154_21/0.06)]" />
          </div>
        </div>
      )}

      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading
            id={id}
            index={index}
            eyebrow={heading.eyebrow}
            title={heading.title}
            tone={dark ? "dark" : "light"}
            className="lg:col-span-7"
          />
          <p className={cn("flex max-w-md items-start gap-3 lg:col-span-5 lg:pb-2", dark ? "text-mist" : "text-stone")}>
            <ShieldCheck aria-hidden className="mt-1 size-5 flex-none text-gold" strokeWidth={1.6} />
            {tt.intro}
          </p>
        </div>

        {variant === "home" && <HomeLayout locale={locale} t={t} tone={tone} />}
        {variant === "about" && (
          <ul className="stage-3 mt-14 grid gap-12 md:grid-cols-3 md:gap-x-12">
            {slots(writtenTestimonials, 3).map((item, i) => (
              <li key={item?.id ?? `slot-${i}`} className={cn(i === 1 && "md:mt-12", i === 2 && "md:mt-6")}>
                <WrittenCard item={item} locale={locale} t={t} tone={tone} />
              </li>
            ))}
          </ul>
        )}
        {(variant === "services" || variant === "videos") && (
          <ul className="stage-3 mt-14 grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 sm:gap-x-12 lg:max-w-5xl lg:gap-x-16">
            {slots(videoTestimonials, 3).map((item, i) => (
              <li key={item?.id ?? `slot-${i}`} className={cn(i === 1 && "sm:mt-12", !item && i === 2 && "max-sm:hidden")}>
                <VideoStoryCard
                  item={item}
                  locale={locale}
                  t={t}
                  tone={tone}
                  sizes="(min-width: 64rem) 18rem, (min-width: 40rem) 30vw, 46vw"
                />
              </li>
            ))}
          </ul>
        )}

        {isEmpty && (
          <p className={cn("mt-12 flex items-center gap-3 text-sm", dark ? "text-mist" : "text-stone")}>
            <Hourglass aria-hidden className="size-4 flex-none text-gold" strokeWidth={1.8} />
            {tt.empty}
          </p>
        )}
      </div>
    </section>
  );
}

/** Fill `count` positions with real items first, then empty slots. Shows every item if there are more. */
function slots<T>(items: T[], count: number): (T | undefined)[] {
  return Array.from({ length: Math.max(count, items.length) }, (_, i) => items[i]);
}

function HomeLayout({ locale, t, tone }: { locale: Locale; t: Dictionary; tone: Tone }) {
  const written = slots(writtenTestimonials, 2);
  const video = videoTestimonials[0];
  return (
    <div className="mt-14 grid gap-14 md:grid-cols-12 md:gap-x-12">
      <ul className="stage-1 grid content-start gap-12 md:col-span-7 lg:col-span-7">
        {written.map((item, i) => (
          <li key={item?.id ?? `slot-${i}`}>
            <WrittenCard item={item} locale={locale} t={t} tone={tone} />
          </li>
        ))}
      </ul>
      <div className="mx-auto w-full max-w-[17rem] [--side:-0.9] md:col-span-5 md:mx-0 md:max-w-[21rem] md:justify-self-end">
        <VideoStoryCard item={video} locale={locale} t={t} tone={tone} sizes="(min-width: 48rem) 22rem, 80vw" large />
      </div>
    </div>
  );
}

/** "Case note" card: quote mark, the patient's words, credit and consent mark. */
function WrittenCard({ item, locale, t, tone }: { item?: WrittenTestimonial; locale: Locale; t: Dictionary; tone: Tone }) {
  const tt = t.testimonials;
  const dark = tone === "dark";
  const service = serviceName(locale, item?.serviceId);

  return (
    <figure className="h-full">
      <Slab
        shape="te"
        skin="gild"
        tilt={7}
        onDark={dark}
        className={cn("[--cut:28px] [--depth:56px]", dark ? "text-ivory" : "text-ink")}
        faceClassName={dark ? "bg-ink-2" : "bg-white"}
        contentClassName="p-7 sm:p-8"
      >
        <div className="t3d flex items-center justify-between gap-4">
          <span aria-hidden className="float art-shadow [--z:6px] [--zl:22px]">
            <Quote className="size-11 fill-gold text-gold rtl:-scale-x-100" strokeWidth={1.2} />
          </span>
          <span className={cn("eyebrow", dark ? "text-gold" : "text-gold-deep")}>{tt.written}</span>
        </div>

        {item ? (
          <blockquote className="mt-6 text-lg leading-relaxed">{item.quote[locale]}</blockquote>
        ) : (
          <Redacted lines={[100, 96, 90, 48]} className="mt-7" />
        )}

        <figcaption
          className={cn(
            "mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-5",
            item ? "mt-8" : "mt-10",
            dark ? "border-ink-3" : "border-ink/10",
          )}
        >
          {item ? (
            <>
              <span>
                <span className="block font-semibold">{item.author[locale]}</span>
                {service && <span className={cn("text-xs", dark ? "text-mist" : "text-stone")}>{service}</span>}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-gold">
                <ShieldCheck aria-hidden className="size-3.5" strokeWidth={2} />
                {tt.consent}
              </span>
            </>
          ) : (
            <Pending label={tt.awaiting} />
          )}
        </figcaption>
      </Slab>
    </figure>
  );
}

/** Video testimonial: scope-lens frame (click to play) with title and credit. */
function VideoStoryCard({
  item,
  locale,
  t,
  tone,
  sizes,
  large,
}: {
  item?: VideoTestimonial;
  locale: Locale;
  t: Dictionary;
  tone: Tone;
  sizes: string;
  large?: boolean;
}) {
  const tt = t.testimonials;
  const dark = tone === "dark";
  const service = serviceName(locale, item?.serviceId);

  return (
    <figure className="depth" data-tilt="">
      <Slab
        root={false}
        shape="te"
        skin={dark ? "gild" : "ink"}
        tilt={9}
        onDark={dark}
        className="aspect-[9/16] [--cut:24px] [--depth:60px]"
        face={
          <VideoFrame
            src={item?.src ?? null}
            orientation={item?.orientation}
            title={item ? item.title[locale] : tt.video}
            playLabel={tt.play}
            plannedLabel={tt.awaiting}
            tag={tt.video}
            sizes={sizes}
            surface={dark ? "bg-ink-2" : "bg-ink"}
            className="h-full"
          />
        }
      />
      <figcaption className="mt-9 flex items-start justify-between gap-4">
        {item ? (
          <span>
            <span className={cn("block font-display font-semibold", large ? "text-2xl" : "text-lg")}>{item.title[locale]}</span>
            <span className={cn("mt-1 block text-sm", dark ? "text-mist" : "text-stone")}>
              {item.author[locale]}
              {service ? ` · ${service}` : ""}
            </span>
          </span>
        ) : (
          <Redacted lines={large ? [58, 34] : [72, 40]} className={cn("w-full", dark ? "text-ivory" : "text-ink")} />
        )}
        {item && (
          <span className="flex flex-none items-center gap-1.5 text-xs font-medium text-gold">
            <ShieldCheck aria-hidden className="size-3.5" strokeWidth={2} />
            {tt.consent}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
