import Image from "next/image";
import { doctor } from "@/content/doctor";
import { Halo3D } from "@/components/brand/halo-3d";
import { Pending } from "@/components/ui/pending";
import { picture } from "@/lib/images";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import type { IndexedSectionProps } from "./types";

export function WhyChoose({ locale, t, index }: IndexedSectionProps) {
  const w = t.why;
  const photo = picture("home-why", locale);

  // Only figures that are true by construction, plus doctor-supplied data when available.
  const stats = [
    { label: w.stats.disciplines, value: "02" },
    { label: w.stats.steps, value: String(t.journey.steps.length).padStart(2, "0") },
    { label: w.stats.years, value: doctor.yearsOfExperience ? String(doctor.yearsOfExperience) : null },
  ];

  return (
    <section id="why" aria-labelledby="why-title" className="tone-lemon relative bg-lemon text-ink">
      {/* Suture seam joining the procedure index and this section */}
      <div aria-hidden className="suture absolute inset-x-0 top-0 z-10 -translate-y-1/2 text-ink/85" />

      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* The logo's head and halo, at architectural scale, under the heading column */}
        <Halo3D size="clamp(16rem,32vw,30rem)" className="-start-24 -bottom-40 lg:-start-36 lg:-bottom-28" />
      </div>

      <div className="shell relative grid gap-14 py-24 lg:grid-cols-12 lg:gap-x-24 lg:py-32">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="why-title" index={index} eyebrow={w.eyebrow} title={w.title} tone="lemon" />
            <p className="mt-6 max-w-md text-lg text-ink/80">{w.intro}</p>

            <Slab
              shape="ts"
              skin="gild"
              tilt={8}
              className="mt-12 h-auto [--cut:28px] [--side:0.75]"
              faceClassName="bg-ink"
            >
              <div className="cut-ts relative aspect-[16/9] overflow-hidden bg-ink">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 64rem) 36vw, 92vw"
                  className="slab__pic object-cover"
                  style={{ objectPosition: photo.position }}
                />
                <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/55 to-transparent" />
              </div>

              <dl className="tone-dark t3d grid grid-cols-3 text-ivory">
                {stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={cn("t3d flex flex-col-reverse justify-end gap-3 p-4 sm:p-6", i > 0 && "border-s border-ink-3")}
                  >
                    <dt className="text-xs leading-snug text-mist sm:text-sm">{stat.label}</dt>
                    <dd className="t3d min-h-14">
                      {stat.value ? (
                        <span className="float num num-3d block text-5xl leading-none [--z:6px] sm:text-6xl">{stat.value}</span>
                      ) : (
                        <span className="flex flex-col items-start gap-2">
                          <span aria-hidden className="num text-5xl leading-none text-gold/35 sm:text-6xl">
                            —
                          </span>
                          <Pending label={t.pending.short} className="text-[0.68rem]" />
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </Slab>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {w.items.map((item, i) => (
            <li
              key={item.title}
              className={cn(
                "group reveal grid grid-cols-[3.5rem_1fr] gap-5 border-t border-ink/20 py-8 sm:grid-cols-[5rem_1fr] sm:gap-8 sm:py-10",
                i % 2 === 1 && "lg:ms-20",
                i === w.items.length - 1 && "border-b",
              )}
            >
              <span
                aria-hidden
                className="num num-outline text-5xl leading-none transition-colors duration-500 [--outline:var(--color-ink)] group-hover:text-ink sm:text-6xl"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="t-card">{item.title}</h3>
                <p className="mt-3 max-w-lg text-ink/80">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
