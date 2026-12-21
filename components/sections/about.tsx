import Image from "next/image";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { doctor } from "@/content/doctor";
import type { Localized } from "@/content/types";
import { PortRing } from "@/components/brand/port-ring";
import { Portrait } from "@/components/brand/portrait";
import { ScopeLens } from "@/components/brand/scope-lens";
import { IncisionLink } from "@/components/ui/incision-link";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { brandImages, pageHref } from "@/lib/site";
import type { IndexedSectionProps } from "./types";

type Props = IndexedSectionProps & {
  /**
   * summary: home page — lead, link to the About page, and the profile card overlapping the hero.
   * profile: About page — lead, biography and the portrait lens.
   */
  variant: "summary" | "profile";
};

export function About({ locale, t, index, variant }: Props) {
  const a = t.about;

  return (
    <section id="about" aria-labelledby="about-title" className="relative bg-ivory">
      <div aria-hidden className="pointer-events-none absolute -start-40 top-20 size-[28rem] rounded-full bg-lemon/35 blur-3xl" />

      <div className="shell relative grid gap-14 py-20 lg:grid-cols-12 lg:gap-x-12 lg:py-28">
        <div className="reveal lg:col-span-7 lg:pt-4">
          <SectionHeading id="about-title" index={index} eyebrow={a.eyebrow} title={a.title} />
          <p className="mt-8 max-w-2xl text-lg text-stone">{a.lead}</p>

          {/* Approved biography, or the temporary approach-only introduction (content/doctor.ts) */}
          {variant === "profile" && (
            <p className="mt-6 max-w-2xl border-s-2 border-gold ps-5 text-lg leading-relaxed text-ink/80">
              {(doctor.bio ?? doctor.introDemo)[locale]}
            </p>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink/10 pt-8">
            <div className="flex items-center gap-5">
              <Image
                src={brandImages.mark.src}
                width={brandImages.mark.width}
                height={brandImages.mark.height}
                alt=""
                sizes="64px"
                className="w-14 flex-none"
              />
              <div>
                <p className="font-display text-2xl font-semibold leading-tight">{doctor.name[locale]}</p>
                <p className="mt-1 text-sm font-medium text-gold-deep">{doctor.specialty[locale]}</p>
              </div>
            </div>
            {variant === "summary" && (
              <IncisionLink href={pageHref(locale, "about")} className="text-ink" lineColor="var(--color-gold-deep)">
                {a.more}
              </IncisionLink>
            )}
          </div>
        </div>

        {variant === "summary" ? <Dossier locale={locale} t={t} /> : <ProfileLens locale={locale} t={t} />}
      </div>
    </section>
  );
}

/** At-a-glance professional profile. Overlaps the home hero on large screens. */
function Dossier({ locale, t }: Pick<Props, "locale" | "t">) {
  const a = t.about;
  const rows = a.dossier.rows;
  const pending = <Pending label={t.pending.short} />;

  const list = (items: Localized[]) =>
    items.length ? (
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item[locale]}>{item[locale]}</li>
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
    { label: rows.name, value: confirmed(doctor.name[locale]) },
    { label: rows.specialty, value: confirmed(doctor.specialty[locale]) },
    { label: rows.title, value: doctor.title ? doctor.title[locale] : pending },
    { label: rows.qualifications, value: list(doctor.qualifications) },
    { label: rows.memberships, value: list(doctor.memberships) },
    { label: rows.hospitals, value: list(doctor.hospitals) },
    {
      label: rows.experience,
      value: doctor.yearsOfExperience ? `${doctor.yearsOfExperience} ${a.dossier.years}` : pending,
    },
  ];

  return (
    <aside aria-label={a.dossier.label} className="relative z-30 [--side:-1] lg:col-span-5 lg:-mt-52">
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
            {a.dossier.label}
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
        <p className="border-t border-ink-3 px-6 py-5 text-xs leading-relaxed text-mist sm:px-8">{a.dossier.footnote}</p>
      </Slab>
    </aside>
  );
}

/** Portrait inside the scope lens, set on a gold slab. */
function ProfileLens({ locale, t }: Pick<Props, "locale" | "t">) {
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
              locale={locale}
              alt={t.hero.portraitAlt}
              pendingLabel={t.hero.portraitPending}
              sizes="(min-width: 1024px) 28vw, 80vw"
            />
          </ScopeLens>
        </div>
      </div>
    </div>
  );
}
