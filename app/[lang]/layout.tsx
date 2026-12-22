import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { NotFoundView } from "@/components/not-found-view";
import { defaultLocale, dirOf, hasLocale, locales } from "@/content/types";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PreviewBar } from "@/components/layout/preview-bar";
import { DepthController } from "@/components/motion/depth-controller";
import { fontVariables } from "@/lib/fonts";
import { getSite } from "@/lib/cms/source";
import { siteOrigin } from "@/lib/metadata";
import { brandImages } from "@/lib/site";
import "../globals.css";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Shared defaults. Each page adds its own title, canonical URL and share cards (lib/metadata.ts). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return { metadataBase: siteOrigin, title: "404" };
  const { settings } = await getSite(lang);

  return {
    metadataBase: siteOrigin,
    title: { default: settings.seoTitle || settings.name, template: `%s | ${settings.name}` },
    description: settings.seoDescription,
    applicationName: settings.name,
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
    icons: settings.favicon ? { icon: settings.favicon.src.src, apple: settings.favicon.src.src } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#15120d",
  colorScheme: "light",
};

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  // Unsupported locale: a bare document. The page then calls notFound(), which
  // ./not-found.tsx can catch here; a notFound() thrown by this root layout itself
  // would have no boundary above it and fall back to Next's unstyled error shell.
  if (!hasLocale(lang)) return <BareDocument>{children}</BareDocument>;

  const site = await getSite(lang);
  // The English version can be switched off in the settings.
  if (lang === "en" && !site.other) return <BareDocument><NotFoundView /></BareDocument>;

  const { settings, nav, t } = site;
  const mark = settings.logoMark?.src ?? brandImages.mark;

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={fontVariables}
      data-scroll-behavior="smooth"
      style={(settings.colors ?? undefined) as CSSProperties | undefined}
    >
      <body>
        {site.origin === "draft" && <PreviewBar locale={lang} />}
        <SiteHeader
          locale={lang}
          other={site.other}
          name={settings.name}
          specialty={settings.brandLine}
          mark={{ src: mark.src, width: mark.width, height: mark.height }}
          items={nav.header}
          button={nav.button}
          common={t.common}
          language={t.language}
        />
        <main id="main">{children}</main>
        <SiteFooter site={site} />
        <DepthController />
      </body>
    </html>
  );
}

function BareDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale} dir={dirOf(defaultLocale)} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
