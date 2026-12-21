import { Fragment } from "react";

/** Renders copy where *asterisk-wrapped* words get the brand highlighter. */
export function Emphasis({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
          <mark key={i} className="hl">
            {part.slice(1, -1)}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Plain-text version of highlighted copy (for metadata, aria labels). */
export const stripEmphasis = (text: string) => text.replace(/\*/g, "");
