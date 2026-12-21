"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/content/types";

/** Link to the current page in the other language. */
export function LanguageLink({
  locale,
  other,
  className,
  children,
}: {
  locale: Locale;
  other: Locale;
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <Link href={`/${other}${pathname.slice(locale.length + 1)}`} hrefLang={other} lang={other} className={className}>
      {children}
    </Link>
  );
}
