import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import { getLang } from "@/lib/admin/lang";
import "../globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | Dashboard", template: "%s | لوحة التحكم" },
  robots: { index: false, follow: false, nocache: true },
};

/** The dashboard is personal: it is rendered for each request and never prerendered. */
export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={fontVariables}>
      <body className="adm">{children}</body>
    </html>
  );
}
