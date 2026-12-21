import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Plus } from "lucide-react";
import { clinic, doctor } from "@/content/doctor";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/content/types";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { BladeButton } from "@/components/ui/blade-button";
import { Pending } from "@/components/ui/pending";
import { cn } from "@/lib/cn";
import { imageCredits } from "@/lib/images";
import { anchors, brandImages, pageHref, pages } from "@/lib/site";
import { getCurrentYear } from "@/lib/year";
import { LanguageLink } from "./language-link";

type Props = { locale: Locale; other: Locale; t: Dictionary };

export async function SiteFooter({ locale, other, t }: Props) {
  const year = await getCurrentYear();
  const pending = <Pending label={t.pending.short} />;
  const credits = imageCredits(locale);
  const [wordmarkHead, ...wordmarkTail] = t.footer.wordmark.split("-");

  const contact = [
    { label: t.contact.details.phone, value: clinic.phone },
    { label: t.contact.details.whatsapp, value: clinic.whatsapp ? `+${clinic.whatsapp}` : null },
    { label: t.contact.details.address, value: clinic.address?.[locale] ?? null },
    { label: t.contact.details.hours, value: clinic.hours?.[locale] ?? null },
  ];

  return (
    <footer className="tone-dark grain relative isolate overflow-hidden bg-ink text-ivory">
      <div className="shell pt-20 lg:pt-24">
        <ScalpelRule tone="dark" />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-5">
            <Image
              src={brandImages.symbol.src}
              width={brandImages.symbol.width}
              height={brandImages.symbol.height}
              alt={doctor.name[locale]}
              sizes="176px"
              className="w-40 sm:w-44"
            />
            <p className="mt-6 font-display text-2xl font-semibold">{doctor.name[locale]}</p>
            <p className="mt-2 max-w-sm text-mist">{t.footer.tagline}</p>
            <BladeButton href={pageHref(locale, "contact", { hash: anchors.booking })} className="mt-8">
              {t.nav.book}
            </BladeButton>
          </div>

          <nav aria-label={t.a11y.footerNav} className="lg:col-span-3">
            <p className="eyebrow text-lemon">{t.footer.pages}</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-1">
              {pages.map((page) => (
                <li key={page}>
                  <Link
                    href={pageHref(locale, page)}
                    className="group inline-flex items-center gap-2 text-sm text-ivory/80 transition-colors hover:text-lemon"
                  >
                    <span aria-hidden className="h-px w-3 bg-gold transition-[width] duration-500 group-hover:w-6" />
                    {page === "home" ? t.nav.home : t.pages[page].label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="eyebrow text-lemon">{t.footer.contact}</p>
            <dl className="mt-5 space-y-4">
              {contact.map((row) => (
                <div key={row.label} className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-3 pb-4">
                  <dt className="text-sm text-mist">{row.label}</dt>
                  <dd className="text-sm font-medium">{row.value ?? pending}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-sm text-mist">
              {t.footer.language}:{" "}
              <LanguageLink
                locale={locale}
                other={other}
                className="font-semibold text-lemon underline decoration-gold underline-offset-4 hover:decoration-lemon"
              >
                {t.language.switchTo}
              </LanguageLink>
            </p>
          </div>
        </div>
      </div>

      {/* Oversized wordmark spanning the footer, its base cropped by the bottom bar.
          Sized per script: the Latin wordmark is ~5.3em wide, the Arabic one ~2.4em. */}
      <p
        aria-hidden
        className={cn(
          "text-logo-gradient pointer-events-none mt-16 select-none text-center font-display leading-[0.82] font-bold whitespace-nowrap opacity-90",
          locale === "ar" ? "text-[clamp(5rem,36vw,26rem)]" : "text-[clamp(3.5rem,17vw,21rem)]",
        )}
      >
        {wordmarkHead}
        {wordmarkTail.length > 0 && (
          <>
            {/* Bodoni's hyphen is a hairline at this size; draw it as a solid bar instead */}
            <span className="mx-[0.05em] inline-block h-[0.075em] w-[0.34em] bg-gold align-middle" />
            {wordmarkTail.join("-")}
          </>
        )}
      </p>

      <div className="relative border-t border-ink-3 bg-ink">
        <div className="shell flex flex-col gap-4 py-6 text-xs text-mist sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <p>
            © {year} {doctor.name[locale]}. {t.footer.rights}
          </p>
          <p className="max-w-xl sm:text-center">{t.footer.disclaimer}</p>
          <a
            href="#top"
            aria-label={t.a11y.backToTop}
            className="cut-blade grid size-10 flex-none place-items-center bg-gold text-ink transition-colors [--cut:7px] hover:bg-lemon"
          >
            <ArrowUp aria-hidden className="size-4" strokeWidth={1.8} />
          </a>
        </div>

        {/* Licence credits for the open-licence photos (content/images.ts) */}
        {credits.length > 0 && (
          <div className="shell pb-6">
            <details className="faq-item group/credits border-t border-ink-3 pt-4 text-xs text-mist">
              <summary className="inline-flex items-center gap-2 font-medium text-ivory/80 transition-colors hover:text-lemon">
                <Plus aria-hidden className="size-3.5 text-gold transition-transform duration-500 group-open/credits:rotate-45" strokeWidth={2} />
                {t.footer.credits.title}
                <span className="num text-gold not-italic">({credits.length})</span>
              </summary>
              <p className="mt-4 max-w-3xl">{t.footer.credits.note}</p>
              <ol className="mt-4 columns-1 gap-8 sm:columns-2 lg:columns-3">
                {credits.map((credit) => (
                  <li key={credit.key} className="mb-2 break-inside-avoid leading-relaxed">
                    <a
                      href={credit.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ivory/80 underline decoration-ink-3 underline-offset-2 hover:text-lemon hover:decoration-gold"
                    >
                      {credit.alt}
                    </a>
                    {" — "}
                    {credit.creator ? `${t.footer.credits.by}: ${credit.creator} · ` : ""}
                    {credit.license}
                  </li>
                ))}
              </ol>
            </details>
          </div>
        )}
      </div>
    </footer>
  );
}
