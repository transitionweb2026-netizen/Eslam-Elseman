import { Award, BookOpen, Building2, CalendarDays, GraduationCap, HeartPulse, Trophy, Users, BriefcaseMedical, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PortRing } from "@/components/brand/port-ring";
import { Cube } from "@/components/ui/cube";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import type { Fact, FactList } from "@/lib/cms/site";
import Image from "next/image";
import type { SectionProps } from "./types";

/**
 * The professional record in detail — title, qualifications, memberships, practice
 * locations and experience. Every value comes from the doctor's profile; empty
 * values show a pending chip, never a guess.
 */
export function Credentials({ site, data, surface, id, index }: SectionProps<"credentials">) {
  const { t, doctor } = site;
  const c = t.record;
  const { rows } = t.profile;

  const list = (items: Fact[]): ReactNode =>
    items.length ? (
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="border-s-2 border-gold ps-3">
            {item.text}
            {item.period && <span className="block text-sm text-stone">{item.period}</span>}
          </li>
        ))}
      </ul>
    ) : null;

  const cards: { key: keyof typeof c.hints; icon: LucideIcon; value: ReactNode; span: string; side: string }[] = [
    { key: "qualifications", icon: GraduationCap, value: list(doctor.qualifications), span: "lg:col-span-7", side: "[--side:0.8]" },
    {
      key: "title",
      icon: Award,
      value: doctor.title ? <p className="font-display text-xl font-semibold">{doctor.title}</p> : null,
      span: "lg:col-span-5 lg:mt-12",
      side: "[--side:-0.8]",
    },
    { key: "memberships", icon: Users, value: list(doctor.memberships), span: "lg:col-span-4", side: "[--side:1]" },
    { key: "hospitals", icon: Building2, value: list(doctor.hospitals), span: "lg:col-span-5 lg:-mt-6", side: "[--side:-0.7]" },
    {
      key: "experience",
      icon: CalendarDays,
      value: doctor.years ? (
        <p className="num text-logo-gradient text-6xl leading-none">
          {doctor.years}
          <span className="ms-2 font-sans text-base not-italic text-ivory">{t.profile.years}</span>
        </p>
      ) : null,
      span: "lg:col-span-3",
      side: "[--side:-1]",
    },
  ];

  // Further lists of the profile get their own card once they have entries.
  const extra: { key: FactList & keyof typeof c.extra; icon: LucideIcon }[] = [
    { key: "education", icon: BookOpen },
    { key: "experience", icon: BriefcaseMedical },
    { key: "expertise", icon: HeartPulse },
    { key: "achievements", icon: Trophy },
  ];
  const extraCards = extra.filter(({ key }) => doctor[key].length > 0);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{data.intro}</p>
        </div>

        <ul className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-16">
          {cards.map(({ key, icon: Icon, value, span, side }, i) => {
            const dark = key === "experience";
            return (
              <li key={key} className={cn(side, span)}>
                <article className="h-full">
                  <Slab
                    shape="te"
                    skin="gild"
                    tilt={9}
                    className={cn("[--cut:26px] [--depth:56px]", dark ? "tone-dark text-ivory" : "text-ink")}
                    faceClassName={dark ? "grain bg-ink" : "bg-ivory"}
                    contentClassName="min-h-64 p-7 sm:p-8"
                  >
                    <div className="t3d flex items-start justify-between gap-4">
                      <Cube
                        icon={<Icon className="size-[46%]" strokeWidth={1.6} />}
                        className={cn("[--s:3.5rem]", dark && "[--cube-front:var(--color-gold)] [--cube-front-fg:var(--color-ink)]")}
                      />
                      <span aria-hidden className="float num num-3d text-4xl leading-none [--num-face:var(--color-gold)] [--z:6px]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="t-card rise mt-7">{rows[key]}</h3>
                    <p className={cn("mt-1 text-sm", dark ? "text-mist" : "text-stone")}>{c.hints[key]}</p>
                    <div className="mt-auto pt-6">
                      {value ?? (
                        <>
                          <p className={cn("text-xs font-semibold", dark ? "text-lemon" : "text-gold-deep")}>{c.outlineLabel}</p>
                          <ul className="mt-3 mb-6 space-y-2">
                            {c.outline[key].map((line) => (
                              <li key={line} className={cn("flex items-start gap-2.5 text-sm", dark ? "text-ivory/85" : "text-ink/80")}>
                                <PortRing className="mt-1.5 size-3" core={dark ? "fill-gold" : "fill-gold-deep"} ring="stroke-gold" />
                                {line}
                              </li>
                            ))}
                          </ul>
                          <Pending label={t.pending.short} />
                        </>
                      )}
                    </div>
                  </Slab>
                </article>
              </li>
            );
          })}
          {extraCards.map(({ key, icon: Icon }, i) => (
            <li key={key} className={cn("lg:col-span-6", i % 2 ? "[--side:-0.8]" : "[--side:0.8]")}>
              <article className="h-full">
                <Slab
                  shape="te"
                  skin="gild"
                  tilt={9}
                  className="text-ink [--cut:26px] [--depth:56px]"
                  faceClassName="bg-ivory"
                  contentClassName="min-h-64 p-7 sm:p-8"
                >
                  <div className="t3d flex items-start justify-between gap-4">
                    <Cube icon={<Icon className="size-[46%]" strokeWidth={1.6} />} className="[--s:3.5rem]" />
                    <span aria-hidden className="float num num-3d text-4xl leading-none [--num-face:var(--color-gold)] [--z:6px]">
                      {String(cards.length + i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="t-card rise mt-7">{c.extra[key]}</h3>
                  <div className="mt-auto pt-6">{list(doctor[key])}</div>
                </Slab>
              </article>
            </li>
          ))}
        </ul>

        {doctor.gallery.length > 0 && (
          <div className="mt-20">
            <h3 className="t-sub">{c.extra.gallery}</h3>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {doctor.gallery.map((photo) => (
                <li key={photo.src.src} className="cut-te relative aspect-[4/5] overflow-hidden bg-ink [--cut:20px]">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 64rem) 22vw, 46vw"
                    className="object-cover"
                    style={{ objectPosition: photo.position }}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-10 text-sm text-stone">{t.profile.footnote}</p>
      </div>
    </section>
  );
}
