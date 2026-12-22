import { PortRing } from "@/components/brand/port-ring";
import { BladeButton } from "@/components/ui/blade-button";
import { Emphasis } from "@/components/ui/emphasis";
import { IncisionLink } from "@/components/ui/incision-link";
import { surfaceClass } from "@/lib/cms/sections";
import { cn } from "@/lib/cn";
import { ContactDock } from "./contact-dock";
import { HeroCover } from "./hero-cover";
import type { SectionProps } from "./types";

/** Home hero: full-width cover photo, the promise, and the contact panel. */
export function Hero({ site, data: h, id, below }: SectionProps<"home_hero">) {
  const lines = [h.line1, h.line2].filter(Boolean);

  return (
    <div className={below && below !== "ivory" ? surfaceClass[below] : undefined}>
    <section
      id={id}
      aria-labelledby="hero-title"
      className="tone-dark edge-slant relative isolate overflow-clip bg-ink text-ivory [--slant:4.5vw]"
    >
      {h.image && <HeroCover photo={h.image} />}

      {/* Vertical rail */}
      {h.rail && (
        <p aria-hidden className="rail eyebrow-latin absolute start-4 top-1/2 hidden -translate-y-1/2 text-gold xl:block">
          {h.rail}
        </p>
      )}

      <div className="shell relative flex flex-col justify-end pt-[40svh] pb-[calc(4.5vw+4rem)] lg:min-h-svh lg:pt-36 lg:pb-[calc(4.5vw+8rem)]">
        <div className="lg:my-auto lg:max-w-[74%]">
          <p className="eyebrow anim-fade flex items-center gap-3 text-lemon">
            <PortRing className="size-5" />
            {h.eyebrow}
          </p>

          <h1 id="hero-title" className="t-hero mt-6 text-ivory">
            {lines.map((line, i) => (
              <span key={line} className={cn("block", i === 1 && "ps-[7%]")}>
                <Emphasis text={line} />
              </span>
            ))}
          </h1>

          <p className="anim-fade mt-7 max-w-xl text-lg leading-relaxed text-ivory/85 [--delay:0.12s]">{h.lead}</p>

          <div className="anim-fade mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 [--delay:0.22s]">
            {h.primary_href && h.primary_label && (
              <BladeButton href={h.primary_href} size="lg">
                {h.primary_label}
              </BladeButton>
            )}
            {h.secondary_href && h.secondary_label && (
              <IncisionLink href={h.secondary_href} className="text-lemon">
                {h.secondary_label}
              </IncisionLink>
            )}
          </div>
        </div>

        {h.show_dock && (
          <div className="mt-14 lg:mt-16">
            <ContactDock site={site} />
          </div>
        )}

        {/* What the practice covers, as three ports */}
        <ol className="mt-12 grid gap-5 sm:grid-cols-3 sm:gap-6 lg:max-w-[58%]">
          {h.ports.map((port) => (
            <li key={port.id} className="flex gap-3.5">
              <PortRing className="mt-1 size-[18px]" core="fill-gold" ring="stroke-lemon" />
              <div>
                <p className="font-semibold text-ivory">{port.title}</p>
                <p className="mt-0.5 text-sm text-mist">{port.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
    </div>
  );
}
