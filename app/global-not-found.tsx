import type { Metadata } from "next";
import { doctor } from "@/content/doctor";
import { NotFoundView } from "@/components/not-found-view";
import { fontVariables } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `404 — ${doctor.name.en}`,
  description: "This page could not be found.",
};

/** Served for URLs that match no route at all (e.g. /ar/anything). */
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body>
        <NotFoundView />
      </body>
    </html>
  );
}
