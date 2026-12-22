"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type MouseEvent } from "react";
import type { Locale } from "@/content/types";
import { BladeButton } from "@/components/ui/blade-button";
import type { UiTexts } from "@/lib/cms/interface-texts";
import type { NavItem } from "@/lib/cms/site";
import { pageHref } from "@/lib/site";
import { cn } from "@/lib/cn";

type Props = {
  locale: Locale;
  /** Null while the site has one language. */
  other: Locale | null;
  name: string;
  specialty: string;
  mark: { src: string; width: number; height: number };
  items: NavItem[];
  button: NavItem | null;
  common: UiTexts["common"];
  language: UiTexts["language"];
};

const subscribeScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};
const getScrolled = () => window.scrollY > 24;
const getScrolledServer = () => false;

/** "/ar/articles/x" -> "/articles": the page a pathname belongs to. */
function currentPath(pathname: string, locale: Locale) {
  const [, first = ""] = pathname.slice(locale.length + 1).split("/");
  return `/${first}`;
}

export function SiteHeader({ locale, other, name, specialty, mark, items, button, common, language }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getScrolledServer);
  const [open, setOpen] = useState(false);

  const active = currentPath(pathname, locale);
  // The same page in the other language.
  const otherHref = `/${other}${pathname.slice(locale.length + 1)}`;

  /** Keep the query (filters, pre-selected procedure) and hash when switching language. */
  const switchLanguage = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setOpen(false);
    router.push(`${otherHref}${window.location.search}${window.location.hash}`);
  };

  // Mobile menu: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:bg-lemon focus:px-4 focus:py-2 focus:text-ink"
      >
        {common.skip}
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 text-ivory transition-[background-color,backdrop-filter] duration-500",
          solid ? "bg-ink/92 backdrop-blur-md" : "bg-transparent",
        )}
      >
        <div
          className={cn(
            "shell flex items-center gap-4 transition-[height] duration-500 ease-[var(--ease-surgical)]",
            scrolled ? "h-16" : "h-20 lg:h-24",
          )}
        >
          <Link
            href={pageHref(locale, "home")}
            className="group flex min-w-0 items-center gap-3"
            aria-label={`${name} — ${common.home}`}
            onClick={() => setOpen(false)}
          >
            <Image
              src={mark.src}
              width={mark.width}
              height={mark.height}
              alt=""
              sizes="44px"
              className="w-10 flex-none transition-transform duration-500 group-hover:-rotate-6 lg:w-11"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[1.05rem] font-semibold text-ivory lg:text-lg">
                {name}
              </span>
              <span className="hidden truncate text-[0.72rem] text-gold sm:block">{specialty}</span>
            </span>
          </Link>

          <nav aria-label={common.primaryNav} className="ms-auto hidden lg:block">
            <ul className="flex items-center">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={active === item.path ? "page" : undefined}
                    className="group relative block px-3 py-2 text-sm text-ivory/80 transition-colors hover:text-lemon aria-[current]:text-lemon xl:px-3.5"
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className="absolute inset-x-3 -bottom-px h-px origin-center scale-x-0 bg-lemon transition-transform duration-500 ease-[var(--ease-surgical)] group-hover:scale-x-100 group-aria-[current]:scale-x-100 xl:inset-x-3.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex flex-none items-center gap-2.5 lg:ms-3">
            {other && (
            <a
              href={otherHref}
              hrefLang={other}
              lang={other}
              aria-label={language.switchLabel}
              onClick={switchLanguage}
              className="grid h-10 min-w-10 place-items-center border border-gold/50 px-2.5 text-sm font-semibold text-ivory transition-colors hover:border-lemon hover:bg-lemon hover:text-ink"
            >
              {language.switchShort}
            </a>
            )}
            {button && (
              <BladeButton href={button.href} size="sm" className="hidden sm:inline-flex lg:hidden xl:inline-flex">
                {button.label}
              </BladeButton>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? common.menuClose : common.menuOpen}
              onClick={() => setOpen((value) => !value)}
              className="cut-blade relative grid size-10 place-items-center bg-gold text-ink [--cut:8px] lg:hidden"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute h-[1.5px] w-5 bg-current transition-transform duration-500 ease-[var(--ease-surgical)]",
                  open ? "rotate-45" : "-translate-y-[4px]",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute h-[1.5px] bg-current transition-[transform,width] duration-500 ease-[var(--ease-surgical)]",
                  open ? "w-5 -rotate-45" : "w-3.5 translate-y-[4px] ltr:translate-x-[3px] rtl:-translate-x-[3px]",
                )}
              />
            </button>
          </div>
        </div>
        <span
          aria-hidden
          className={cn(
            "scroll-progress absolute inset-x-0 bottom-0 h-[2px] bg-linear-to-r from-gold to-lemon transition-opacity duration-500 rtl:bg-linear-to-l",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        inert={!open}
        className={cn(
          "grain fixed inset-0 z-40 overflow-y-auto bg-ink text-ivory transition-[opacity,visibility] duration-500 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <div aria-hidden className="pointer-events-none absolute -end-24 top-24 size-72 rounded-full bg-gold/10 blur-3xl" />
        <nav aria-label={common.primaryNav} className="shell relative flex min-h-full flex-col pt-28 pb-10">
          <ol>
            {items.map((item, i) => (
              <li
                key={item.id}
                className={cn(
                  "transition-[opacity,translate] duration-500 ease-[var(--ease-surgical)]",
                  open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                )}
                style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.path ? "page" : undefined}
                  className="group flex items-baseline gap-4 border-b border-ink-3 py-4 aria-[current]:text-lemon"
                >
                  <span className="num w-8 text-lg text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-[1.7rem] leading-snug transition-colors group-hover:text-lemon">
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-auto flex flex-col gap-4 pt-10">
            {button && (
              <BladeButton href={button.href} block size="lg" onClick={() => setOpen(false)}>
                {button.label}
              </BladeButton>
            )}
            {other && (
            <a
              href={otherHref}
              hrefLang={other}
              lang={other}
              onClick={switchLanguage}
              className="self-start text-sm text-mist underline decoration-gold underline-offset-4 hover:text-lemon"
            >
              {language.switchTo}
            </a>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
