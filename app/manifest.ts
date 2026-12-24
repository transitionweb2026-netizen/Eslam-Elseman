import type { MetadataRoute } from "next";
import { getPublishedSite } from "@/lib/cms/source";

/** Web app manifest: the site's name and icon when it is saved to a home screen. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const main = await getPublishedSite("ar");
  const { settings, doctor } = await getPublishedSite(main.settings.defaultLocale);
  const locale = settings.defaultLocale;
  return {
    name: settings.name,
    short_name: doctor.shortName || settings.name,
    description: settings.seoDescription,
    lang: locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    start_url: `/${locale}`,
    scope: "/",
    display: "browser",
    background_color: "#fbf8ee",
    theme_color: "#15120d",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
