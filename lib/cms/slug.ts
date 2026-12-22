const clean = (value: string) => value.replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "");

/** "Gallbladder removal (keyhole)" -> "gallbladder-removal-keyhole" */
export const latinSlug = (value: string) =>
  clean(
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-"),
  ).slice(0, 80);

/** "متى يحتاج الفتق إلى جراحة؟" -> "متى-يحتاج-الفتق-إلى-جراحة" */
export const arabicSlug = (value: string) =>
  clean(
    value
      .normalize("NFC")
      .replace(/[\u064b-\u065f\u0640\u0670]/g, "")
      .toLowerCase()
      .replace(/[^\u0621-\u064a\u0660-\u0669a-z0-9]+/g, "-"),
  ).slice(0, 120);

export const isLatinSlug = (value: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
export const isArabicSlug = (value: string) => value !== "" && value === arabicSlug(value);
