/** Splits text written in a textarea into paragraphs: an empty line starts a new one. */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/**
 * A one-line summary of at most `max` characters, cut at a word boundary, for
 * places with a fixed size such as the search-result description.
 */
export function summarize(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,،؛;:.\-–—]+$/, "")}…`;
}
