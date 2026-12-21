import type { Metadata, Viewport } from "next";
import { doctor } from "@/content/doctor";
import { defaultLocale, dirOf, hasLocale, locales } from "@/content/types";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { DepthController } from "@/components/motion/depth-controller";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, otherLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import "../globals.css";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Shared defaults. Each page adds its own title, canonical URL and share cards (lib/metadata.ts). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return { metadataBase: new URL(siteUrl), title: `404 — ${doctor.name.en}` };
  const t = getDictionary(lang);

  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.meta.title, template: `%s | ${doctor.name[lang]}` },
    description: t.meta.description,
    applicationName: doctor.name[lang],
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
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
  if (!hasLocale(lang)) {
    return (
      <html lang={defaultLocale} dir={dirOf(defaultLocale)} className={fontVariables}>
        <body>{children}</body>
      </html>
    );
  }

  const t = getDictionary(lang);
  const other = otherLocale(lang);

  return (
    <html lang={lang} dir={dirOf(lang)} className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <SiteHeader
          locale={lang}
          other={other}
          name={doctor.name[lang]}
          specialty={doctor.specialty[lang]}
          nav={t.nav}
          a11y={t.a11y}
          language={t.language}
        />
        <main id="main">{children}</main>
        <SiteFooter locale={lang} other={other} t={t} />
        <DepthController />
      </body>
    </html>
  );
}
