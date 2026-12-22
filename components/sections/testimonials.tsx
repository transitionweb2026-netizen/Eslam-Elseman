import { Hourglass, Quote, ShieldCheck } from "lucide-react";
import { VideoFrame } from "@/components/media/video-frame";
import { Pending } from "@/components/ui/pending";
import { Redacted } from "@/components/ui/redacted";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import type { UiTexts } from "@/lib/cms/interface-texts";
import { testimonialSamples, type SampleItem } from "@/lib/cms/samples";
import { surfaceClass } from "@/lib/cms/sections";
import type { TestimonialItem } from "@/lib/cms/site";
import type { SectionProps } from "./types";

type Tone = "light" | "dark";
type Item = TestimonialItem | SampleItem;

/** Places each layout keeps, so the design stays complete while testimonials are collected. */
const places = {
  mixed: { written: 2, video: 1 },
  written: { written: 3, video: 0 },
  video: { written: 0, video: 4 },
} as const;

/**
 * Patient testimonials: written and video together, written only, or video stories.
 * Approved testimonials come first. The remaining places show the temporary
 * samples (content/testimonials.ts), each with a visible label, or, with samples
 * switched off, "awaiting patient consent" slots.
 */
export function Testimonials({ site, data, surface, id, index }: SectionProps<"testimonials">) {
  const { t } = site;
  const tt = t.testimonials;
  const { layout, show_samples: showSamples } = data;
  const dark = surface === "ink";
  const tone: Tone = dark ? "dark" : "light";

  const samples = showSamples ? testimonialSamples(site) : { written: [], video: [] };
  const approved = (kind: Item["kind"]) => site.testimonials.filter((item) => item.kind === kind);
  /** Real items first, then samples or empty slots. Shows every real item if there are more. */
  const slots = (kind: Item["kind"]): (Item | undefined)[] => {
    const count = places[layout][kind];
    const items = approved(kind);
    const shown = [...items, ...samples[kind].slice(0, Math.max(0, count - items.length))];
    return count === 0 ? [] : Array.from({ length: Math.max(count, shown.length) }, (_, i) => shown[i]);
  };
  const written = slots("written");
  const videos = slots("video");
  // Real entries still missing: explains the samples (or the empty slots) below the cards.
  const missing = (["written", "video"] as const).some((kind) => approved(kind).length < places[layout][kind]);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "relative isolate overflow-clip",
        dark ? "tone-dark grain bg-ink text-ivory" : "text-ink",
        !dark && surfaceClass[surface],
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
            id={`${id}-title`}
            index={index}
            eyebrow={data.eyebrow}
            title={data.title}
            tone={dark ? "dark" : "light"}
            className="lg:col-span-7"
          />
          <p className={cn("flex max-w-md items-start gap-3 lg:col-span-5 lg:pb-2", dark ? "text-mist" : "text-stone")}>
            <ShieldCheck aria-hidden className="mt-1 size-5 flex-none text-gold" strokeWidth={1.6} />
            {data.intro}
          </p>
        </div>

        {layout === "mixed" && <MixedLayout written={written} videos={videos} t={t} tone={tone} />}
        {layout === "written" && (
          <ul className="stage-3 mt-14 grid gap-12 md:grid-cols-3 md:gap-x-12">
            {written.map((item, i) => (
              <li key={item?.id ?? `slot-${i}`} className={cn(i % 3 === 1 && "md:mt-12", i % 3 === 2 && "md:mt-6")}>
                <WrittenCard item={item} t={t} tone={tone} />
              </li>
            ))}
          </ul>
        )}
        {layout === "video" && (
          <ul className="stage-4 mt-14 grid grid-cols-2 gap-x-7 gap-y-12 sm:gap-x-12 lg:grid-cols-4 lg:gap-x-14 lg:pb-12">
            {videos.map((item, i) => (
              <li key={item?.id ?? `slot-${i}`} className="lg:even:mt-12 lg:even:-mb-12">
                <VideoStoryCard item={item} t={t} tone={tone} sizes="(min-width: 64rem) 22vw, 46vw" />
              </li>
            ))}
          </ul>
        )}

        {missing && (
          <p className={cn("mt-12 flex items-center gap-3 text-sm", dark ? "text-mist" : "text-stone")}>
            <Hourglass aria-hidden className="size-4 flex-none text-gold" strokeWidth={1.8} />
            {showSamples ? tt.sample.note : tt.empty}
          </p>
        )}
      </div>
    </section>
  );
}

type Slots = (Item | undefined)[];

function MixedLayout({ written, videos: [video], t, tone }: { written: Slots; videos: Slots; t: UiTexts; tone: Tone }) {
  return (
    <div className="mt-14 grid gap-14 md:grid-cols-12 md:gap-x-12">
      <ul className="stage-1 grid gap-12 md:col-span-7 md:grid-rows-2">
        {written.map((item, i) => (
          <li key={item?.id ?? `slot-${i}`}>
            <WrittenCard item={item} t={t} tone={tone} />
          </li>
        ))}
      </ul>
      <div className="mx-auto w-full max-w-[17rem] [--side:-0.9] md:col-span-5 md:mx-0 md:max-w-[21rem] md:justify-self-end">
        <VideoStoryCard item={video} t={t} tone={tone} sizes="(min-width: 48rem) 22rem, 80vw" large />
      </div>
    </div>
  );
}

/** "Case note" card: quote mark, the patient's words, credit and consent mark. */
function WrittenCard({ item, t, tone }: { item?: Item; t: UiTexts; tone: Tone }) {
  const tt = t.testimonials;
  const dark = tone === "dark";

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
          <blockquote className="mt-6 mb-8 text-lg leading-relaxed xl:text-xl xl:leading-relaxed">{item.quote}</blockquote>
        ) : (
          <Redacted lines={[100, 96, 90, 48]} className="mt-7 mb-10" />
        )}

        <figcaption
          className={cn(
            "mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-5",
            dark ? "border-ink-3" : "border-ink/10",
          )}
        >
          {item ? (
            <>
              <span>
                <span className="block font-semibold">{item.author || tt.sample.author}</span>
                {item.service && <span className={cn("text-xs", dark ? "text-mist" : "text-stone")}>{item.service}</span>}
              </span>
              {!("sample" in item) ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-gold">
                  <ShieldCheck aria-hidden className="size-3.5" strokeWidth={2} />
                  {tt.consent}
                </span>
              ) : (
                <Pending label={tt.sample.text} />
              )}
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
  t,
  tone,
  sizes,
  large,
}: {
  item?: Item;
  t: UiTexts;
  tone: Tone;
  sizes: string;
  large?: boolean;
}) {
  const tt = t.testimonials;
  const dark = tone === "dark";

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
            cover={item?.cover ?? undefined}
            title={item ? item.title : tt.video}
            playLabel={tt.play}
            plannedLabel={item ? tt.sample.video : tt.awaiting}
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
            <span className={cn("block font-display font-semibold", large ? "text-2xl" : "text-lg")}>{item.title}</span>
            <span className={cn("mt-1 block text-sm", dark ? "text-mist" : "text-stone")}>
              {item.author || tt.sample.author}
              {item.service ? ` · ${item.service}` : ""}
            </span>
          </span>
        ) : (
          <Redacted lines={large ? [58, 34] : [72, 40]} className={cn("w-full", dark ? "text-ivory" : "text-ink")} />
        )}
        {item && !("sample" in item) && (
          <span className="flex flex-none items-center gap-1.5 text-xs font-medium text-gold">
            <ShieldCheck aria-hidden className="size-3.5" strokeWidth={2} />
            {tt.consent}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
