import Link from "next/link";
import type { ImageKey } from "@/content/images";
import { picture } from "@/lib/images";
import { PortRing } from "@/components/brand/port-ring";
import { Emphasis } from "@/components/ui/emphasis";
import { pageHref, pages, type InnerPage } from "@/lib/site";
import { ContactDock } from "./contact-dock";
import { HeroCover } from "./hero-cover";
import type { SectionProps } from "./types";

/** Cover photo of each page (keys in content/images.ts). */
const photos: Record<InnerPage, ImageKey> = {
  about: "hero-about",
  services: "hero-services",
  videos: "hero-videos",
  articles: "hero-articles",
  contact: "hero-contact",
};

type Props = SectionProps & {
  page: InnerPage;
  /** Surface of the section below, shown through the slanted bottom edge (default: the page's ivory). */
  backing?: string;
};

/**
 * Header for the five inner pages: full-width cover photo, breadcrumb, page
 * number out of six, display heading and the contact panel.
 */
export function PageHero({ locale, t, page, backing }: Props) {
  const p = t.pages[page];
  const number = String(pages.indexOf(page) + 1).padStart(2, "0");
  const total = String(pages.length).padStart(2, "0");

  return (
    <div className={backing}>
      <section
        id="top"
        aria-labelledby="page-title"
        className="tone-dark edge-slant relative isolate overflow-clip bg-ink text-ivory [--slant:3.5vw]"
      >
        <HeroCover photo={picture(photos[page], locale)} />

        <div className="shell relative flex flex-col justify-end pt-[34svh] pb-[calc(3.5vw+3.5rem)] lg:min-h-[min(100svh,58rem)] lg:pt-36 lg:pb-[calc(3.5vw+4rem)]">
          <div className="lg:mt-auto lg:max-w-[64%]">
            <nav aria-label={t.a11y.breadcrumb} className="anim-fade">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-ivory/90">
                <li>
                  <Link href={pageHref(locale, "home")} className="transition-colors hover:text-lemon">
                    {t.nav.home}
                  </Link>
                </li>
                <li aria-hidden className="h-px w-5 bg-gold" />
                <li>
                  <span aria-current="page" className="text-lemon">
                    {p.label}
                  </span>
                </li>
              </ol>
            </nav>

            <p className="eyebrow anim-fade mt-8 flex items-center gap-3 text-lemon [--delay:0.06s] lg:mt-10">
              <PortRing className="size-5" />
              <span className="num text-base text-gold-soft not-italic">
                {number}
                <span className="text-gold-soft/70"> / {total}</span>
              </span>
              <span aria-hidden className="h-px w-8 bg-gold" />
              {p.label}
            </p>
            <h1 id="page-title" className="t-page anim-fade mt-5 text-ivory [--delay:0.1s]">
              <Emphasis text={p.heading} />
            </h1>
            <p className="anim-fade mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85 [--delay:0.18s]">{p.lead}</p>
          </div>

          <div className="mt-12 lg:mt-16">
            <ContactDock t={t} />
          </div>
        </div>
      </section>
    </div>
  );
}
