import Image from "next/image";
import { CalendarClock, Check, Clock, ListChecks, MapPin } from "lucide-react";
import { ScopeLens } from "@/components/brand/scope-lens";
import { BladeButton } from "@/components/ui/blade-button";
import { Cube } from "@/components/ui/cube";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import type { SectionProps } from "./types";

/** Contact page: where the clinic is, and what to bring to the first visit. */
export function Visit({ site, data: v, surface, id, index }: SectionProps<"visit_info">) {
  const { t, clinic } = site;
  const d = t.contact;
  const photo = v.image;
  const mapUrl =
    clinic.mapUrl ??
    (clinic.position && `https://www.google.com/maps/search/?api=1&query=${clinic.position.latitude},${clinic.position.longitude}`);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-32">
        <SectionHeading id={`${id}-title`} index={index} eyebrow={v.eyebrow} title={v.title} className="reveal" />

        <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          {/* Location */}
          <div className="lg:col-span-7">
            <Slab
              shape="te"
              skin="gild"
              tilt={6}
              className="tone-dark aspect-[4/5] h-auto text-ivory [--cut:32px] [--side:0.9] sm:aspect-[16/10]"
              faceClassName="bg-ink"
              contentClassName="justify-end"
              face={
                <>
                  {photo && (
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 64rem) 55vw, 100vw"
                      className="slab__pic object-cover"
                      style={{ objectPosition: photo.position }}
                    />
                  )}
                  <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-ink/10" />
                </>
              }
            >
              {v.map_label && (
                <span className="eyebrow float absolute start-5 top-5 bg-ink px-2.5 py-1 text-lemon [--z:8px]">{v.map_label}</span>
              )}

              <div className="t3d flex items-center gap-5 p-6 sm:p-8">
                <div aria-hidden className="float w-20 flex-none [--z:6px] [--zl:22px] sm:w-24">
                  <ScopeLens className="w-full">
                    <div className="grid size-full place-items-center bg-ink-2">
                      <MapPin className="size-7 text-lemon" strokeWidth={1.4} />
                    </div>
                  </ScopeLens>
                </div>
                {mapUrl ? (
                  <BladeButton href={mapUrl} target="_blank" rel="noopener noreferrer" variant="lemon">
                    {v.map_button}
                  </BladeButton>
                ) : (
                  <div className="flex flex-col items-start gap-2">
                    <Pending label={t.pending.short} />
                    <p className="max-w-xs text-sm text-ivory/85">{v.map_pending}</p>
                  </div>
                )}
              </div>
            </Slab>

            <dl className="reveal mt-12 grid gap-px bg-ink/10 sm:grid-cols-2">
              <div className="flex gap-4 bg-ivory p-5">
                <MapPin aria-hidden className="mt-0.5 size-5 flex-none text-gold-deep" strokeWidth={1.6} />
                <div>
                  <dt className="text-xs font-medium text-stone">{d.address}</dt>
                  <dd className="mt-1 font-semibold whitespace-pre-line">{clinic.address ?? <Pending label={t.pending.short} />}</dd>
                </div>
              </div>
              <div className="flex gap-4 bg-ivory p-5">
                <Clock aria-hidden className="mt-0.5 size-5 flex-none text-gold-deep" strokeWidth={1.6} />
                <div>
                  <dt className="text-xs font-medium text-stone">{d.hours}</dt>
                  <dd className="mt-1 font-semibold whitespace-pre-line">{clinic.hours ?? <Pending label={t.pending.short} />}</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Preparation */}
          <div className="grid gap-12 [--side:-1] lg:col-span-5 lg:content-start">
            <Slab
              shape="bs"
              skin="lemon"
              tilt={8}
              className="tone-lemon h-auto text-ink [--cut:28px]"
              faceClassName="bg-lemon"
              contentClassName="p-7 sm:p-9"
            >
              <p className="rise flex items-center gap-3 font-display text-2xl font-semibold">
                <ListChecks aria-hidden className="size-6 text-gold-deep" strokeWidth={1.6} />
                {v.bring_title}
              </p>
              <ul className="mt-6 space-y-3">
                {v.bring_items.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="cut-blade mt-0.5 grid size-6 flex-none place-items-center bg-ink text-lemon [--cut:5px]">
                      <Check aria-hidden className="size-3.5" strokeWidth={2.4} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Slab>

            <Slab
              shape="te"
              skin="gild"
              tilt={8}
              className="tone-dark h-auto text-ivory [--cut:24px]"
              faceClassName="grain bg-ink"
              contentClassName="flex-row gap-6 p-7 sm:p-9"
            >
              <Cube
                icon={<CalendarClock className="size-[46%]" strokeWidth={1.5} />}
                className="flex-none [--cube-front-fg:var(--color-ink)] [--cube-front:var(--color-gold)]"
              />
              <div>
                <p className="font-display text-xl font-semibold">{v.arrive_title}</p>
                <p className="mt-2 text-sm leading-relaxed text-mist">{v.arrive_text}</p>
              </div>
            </Slab>
          </div>
        </div>
      </div>
    </section>
  );
}
