import { Phone } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { NetworkGlyph } from "@/components/brand/network-glyph";
import { Cube } from "@/components/ui/cube";
import { Pending } from "@/components/ui/pending";
import { Slab } from "@/components/ui/slab";
import { networks, type Network } from "@/content/doctor";
import type { Site } from "@/lib/cms/site";
import { cn } from "@/lib/cn";

/** Shown until the real number is supplied; deliberately not a number. */
const BLANK = "XXXX XXX XXXX";

/** Cube colours: ivory at rest, the network's own colour when it rolls over. */
const brand: Record<Network, string> = {
  facebook: "[--cube-front-fg:#0f5fd7] [--cube-next:#0f5fd7]",
  instagram:
    "[--cube-front-fg:#c1266f] [--cube-next:linear-gradient(45deg,#e8842b,#d32f6b_50%,#8133b0)]",
  youtube: "[--cube-front-fg:#cc1414] [--cube-next:#cc1414]",
  tiktok: "[--cube-front-fg:#15120d] [--cube-next:#15120d]",
};
const ivoryCube =
  "[--cube-front:#fffdf3] [--cube-top:#ffffff] [--cube-edge:#cdbf98] [--cube-next-fg:#ffffff] [--z:0px] [--zl:10px]";

/** Egyptian numbers as people dial them locally: +20 100 123 4567 → 0100 123 4567. */
function local(number: string) {
  const digits = number.replace(/\D/g, "");
  if (!digits.startsWith("20")) return number;
  const rest = `0${digits.slice(2)}`;
  return rest.length === 11 ? `${rest.slice(0, 4)} ${rest.slice(4, 7)} ${rest.slice(7)}` : rest;
}

function Flaps({ value, blank }: { value: string; blank: boolean }) {
  return (
    <span aria-hidden className="flaps">
      {[...value].map((char, i) => (
        <span
          key={i}
          className={cn("flap", blank && "flap--blank", char === " " && "flap--gap")}
          style={{ "--i": i } as CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

type NumberProps = {
  label: string;
  /** The number in international format, or null while it is missing. */
  number: string | null;
  href: string | null;
  newTab?: string;
  icon: ReactNode;
  cube: string;
  pending: string;
};

function NumberKey({ label, number, href, newTab, icon, cube, pending }: NumberProps) {
  const body = (
    <>
      <Cube icon={icon} className={cn(ivoryCube, "flex-none [--s:2.9rem] sm:[--s:3.25rem]", cube)} />
      <span className="min-w-0 flex-1 xl:flex-none">
        <span className="flex h-6 items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink">{label}</span>
          {!number && <Pending label={pending} />}
        </span>
        <span className="slot cut-blade mt-1.5 justify-center px-2.5 py-1.5 [--cut:7px]">
          <Flaps value={number ? local(number) : BLANK} blank={!number} />
        </span>
      </span>
    </>
  );
  const className = "key t3d flex items-center gap-4 [--side:0.7]";

  if (!href || !number) return <div className={className}>{body}</div>;
  return (
    <a
      href={href}
      className={className}
      aria-label={`${label}: ${number}${newTab ? ` (${newTab})` : ""}`}
      {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {body}
    </a>
  );
}

/**
 * The contact panel on every hero: one solid gold block with the phone and
 * WhatsApp numbers on split-flap digits, and a cube for each social network.
 * Numbers and links come from the site settings; while one is missing its place
 * is kept, marked "to be added", and is not clickable.
 */
export function ContactDock({ site }: { site: Site }) {
  const { t, clinic, social } = site;
  const d = t.dock;
  const pending = t.pending.short;
  const phoneHref = clinic.phone ? `tel:${clinic.phone.replace(/[^+\d]/g, "")}` : null;
  const missingLinks = networks.some((name) => !social[name]);

  return (
    <aside aria-label={d.label} className="dock relative z-20">
      <Slab
        still
        tilt={0}
        shape="blade"
        skin="gild"
        onDark
        className="[--cut:22px] [--depth:64px] [--side:0]"
        faceClassName="bg-logo-gradient"
        face={<div className="brushed absolute inset-0" />}
        contentClassName="gap-x-6 gap-y-6 px-5 py-6 sm:px-7 xl:flex-row xl:items-center xl:justify-between xl:py-5"
      >
        <div className="t3d grid gap-x-8 gap-y-5 md:grid-cols-2 xl:flex xl:gap-x-6 min-[90rem]:gap-x-8">
          <NumberKey
            label={d.phone}
            number={clinic.phone}
            href={phoneHref}
            icon={<Phone className="size-[46%]" strokeWidth={1.8} />}
            cube="[--cube-front-fg:var(--color-gold-deep)] [--cube-next:var(--color-ink)] [--cube-next-fg:var(--color-lemon)]"
            pending={pending}
          />
          <NumberKey
            label={d.whatsapp}
            number={clinic.whatsapp ? `+${clinic.whatsapp}` : null}
            href={clinic.whatsapp ? `https://wa.me/${clinic.whatsapp}` : null}
            newTab={d.newTab}
            icon={<NetworkGlyph name="whatsapp" className="size-[52%]" />}
            cube="[--cube-front-fg:#0f7a43] [--cube-next:#0f7a43]"
            pending={pending}
          />
        </div>

        <span aria-hidden className="h-px w-full flex-none bg-ink/25 xl:h-16 xl:w-px" />

        <div className="t3d flex flex-wrap items-center justify-between gap-x-6 gap-y-4 xl:flex-nowrap">
          <p className="flex items-center gap-3 text-sm font-semibold text-ink xl:flex-col xl:items-start xl:gap-1.5">
            {d.social}
            {missingLinks && <Pending label={pending} />}
          </p>
          <ul className="t3d flex flex-1 justify-between gap-x-5 sm:flex-none sm:gap-x-6 xl:gap-x-5 min-[90rem]:gap-x-6">
            {networks.map((name) => {
              const href = social[name];
              const cube = (
                <Cube
                  icon={<NetworkGlyph name={name} className="size-[54%]" />}
                  className={cn(ivoryCube, "mx-auto [--s:2.7rem]", brand[name])}
                />
              );
              const caption = <span className="mt-4 block text-center text-xs font-medium text-ink">{d.networks[name]}</span>;
              return (
                <li key={name} className="t3d">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="key t3d block [--side:0.7]"
                    >
                      {cube}
                      {caption}
                      <span className="sr-only"> ({d.newTab})</span>
                    </a>
                  ) : (
                    <div className="key t3d [--side:0.7]" title={`${d.networks[name]} — ${pending}`}>
                      {cube}
                      {caption}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Slab>
    </aside>
  );
}
