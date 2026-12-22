import Image from "next/image";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { PortRing } from "@/components/brand/port-ring";
import { Portrait } from "@/components/brand/portrait";
import { ScopeLens } from "@/components/brand/scope-lens";
import { IncisionLink } from "@/components/ui/incision-link";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import type { Fact, Site } from "@/lib/cms/site";
import { brandImages } from "@/lib/site";
import type { SectionProps } from "./types";

/**
 * summary: lead, link to the About page, and the profile card (overlapping the home hero).
 * profile: lead, biography and the portrait lens.
 */
export function About({ site, data: a, surface, id, index, after }: SectionProps<"about_intro">) {
  const { doctor } = site;
  const mark = site.settings.logoMark?.src ?? brandImages.mark;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div aria-hidden className="pointer-events-none absolute -start-40 top-20 size-[28rem] rounded-full bg-lemon/35 blur-3xl" />

      <div className="shell relative grid gap-14 py-20 lg:grid-cols-12 lg:gap-x-12 lg:py-28">
        <div className="reveal lg:col-span-7 lg:pt-4">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={a.eyebrow} title={a.title} />
          <p className="mt-8 max-w-2xl text-lg text-stone">{a.lead}</p>

          {a.variant === "profile" && doctor.bio && (
            <p className="mt-6 max-w-2xl border-s-2 border-gold ps-5 text-lg leading-relaxed whitespace-pre-line text-ink/80">
              {doctor.bio}
            </p>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink/10 pt-8">
            <div className="flex items-center gap-5">
              <Image
                src={mark.src}
                width={mark.width}
                height={mark.height}
                alt=""
                sizes="64px"
                className="w-14 flex-none"
              />
              <div>
                <p className="font-display text-2xl font-semibold leading-tight">{doctor.name}</p>
                <p className="mt-1 text-sm font-medium text-gold-deep">{doctor.specialty}</p>
              </div>
            </div>
            {a.variant === "summary" && a.link_href && a.link_label && (
              <IncisionLink href={a.link_href} className="text-ink" lineColor="var(--color-gold-deep)">
                {a.link_label}
              </IncisionLink>
            )}
          </div>
        </div>

        {a.variant === "summary" ? <Dossier site={site} overlap={after === "home_hero"} /> : <ProfileLens site={site} />}
      </div>
    </section>
  );
}

/** At-a-glance professional profile. Overlaps the home hero on large screens. */
function Dossier({ site: { doctor, t }, overlap }: { site: Site; overlap: boolean }) {
  const { rows } = t.profile;
  const pending = <Pending label={t.pending.short} />;

  const list = (items: Fact[]) =>
    items.length ? (
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            {item.text}
            {item.period && <span className="text-mist"> · {item.period}</span>}
          </li>
        ))}
      </ul>
    ) : (
      pending
    );

  const confirmed = (value: string) => (
    <span className="flex items-start gap-2">
      <Check aria-hidden className="mt-1 size-4 flex-none text-lemon" strokeWidth={2.2} />
      {value}
    </span>
  );

  const dossier: { label: string; value: ReactNode }[] = [
    { label: rows.name, value: confirmed(doctor.name) },
    { label: rows.specialty, value: confirmed(doctor.specialty) },
    { label: rows.title, value: doctor.title ?? pending },
    { label: rows.qualifications, value: list(doctor.qualifications) },
    { label: rows.memberships, value: list(doctor.memberships) },
    { label: rows.hospitals, value: list(doctor.hospitals) },
    {
      label: rows.experience,
      value: doctor.years ? `${doctor.years} ${t.profile.years}` : pending,
    },
  ];

  return (
    <aside aria-label={t.profile.label} className={cn("relative z-30 [--side:-1] lg:col-span-5", overlap && "lg:-mt-52")}>
      <Slab
        shape="te"
        skin="gild"
        tilt={6}
        className="tone-dark h-auto text-ivory [--cut:44px]"
        faceClassName="grain bg-ink"
      >
        <div className="flex items-center justify-between gap-4 border-b border-ink-3 px-6 pt-7 pb-5 sm:px-8">
          <p className="eyebrow flex items-center gap-2.5 text-lemon">
            <PortRing className="size-4" />
            {t.profile.label}
          </p>
          <span aria-hidden className="eyebrow-latin text-gold/70">
            Profile
          </span>
        </div>
        <dl className="divide-y divide-ink-3 px-6 sm:px-8">
          {dossier.map((row) => (
            <div key={row.label} className="grid gap-1.5 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
              <dt className="text-sm text-mist">{row.label}</dt>
              <dd className="font-medium text-ivory">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-ink-3 px-6 py-5 text-xs leading-relaxed text-mist sm:px-8">{t.profile.footnote}</p>
      </Slab>
    </aside>
  );
}

/** Portrait inside the scope lens, set on a gold slab. */
function ProfileLens({ site }: { site: Site }) {
  return (
    <div className="reveal relative lg:col-span-5">
      <div className="relative mx-auto aspect-square w-full max-w-[24rem] lg:max-w-[28rem]">
        <div aria-hidden className="cut-bs bg-logo-gradient absolute inset-y-[6%] end-0 w-[58%] [--cut:48px]">
          <div className="brushed absolute inset-0" />
        </div>
        <div aria-hidden className="absolute -end-[4%] top-0 bottom-[12%] w-[58%] border border-gold/40" />
        <div className="absolute start-0 top-[7%] w-[86%]">
          <ScopeLens>
            <Portrait
              doctor={site.doctor}
              alt={site.t.portrait.alt}
              pendingLabel={site.t.portrait.pending}
              sizes="(min-width: 1024px) 28vw, 80vw"
            />
          </ScopeLens>
        </div>
      </div>
    </div>
  );
}
