import { ar, type Dictionary } from "@/content/dictionaries/ar";
import { en } from "@/content/dictionaries/en";
import type { Locale } from "@/content/types";

const dictionaries: Record<Locale, Dictionary> = { ar, en };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export const otherLocale = (locale: Locale): Locale => (locale === "ar" ? "en" : "ar");
