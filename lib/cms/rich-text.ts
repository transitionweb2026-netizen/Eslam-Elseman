import { isSafeHref } from "./links";

/**
 * Article text. Stored as a small tree (never as HTML) and drawn by
 * components/articles/rich-text.tsx, which only knows the nodes listed here:
 * an unknown node or attribute cannot reach the page.
 */

export type RichMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "underline" }
  | { type: "strike" }
  | { type: "link"; attrs: { href: string } };

export type RichNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  marks?: RichMark[];
  text?: string;
};
export type RichDocument = RichNode & { type: "doc" };

export type Align = "start" | "center" | "end";

const MAX_NODES = 5000;
const MAX_TEXT = 200_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const blocks = new Set(["paragraph", "heading", "bulletList", "orderedList", "blockquote", "horizontalRule", "mediaImage", "youtube"]);
const inline = new Set(["text", "hardBreak"]);
/** Which children each node may have. */
const allowed: Record<string, Set<string>> = {
  doc: blocks,
  paragraph: inline,
  heading: inline,
  bulletList: new Set(["listItem"]),
  orderedList: new Set(["listItem"]),
  listItem: new Set(["paragraph", "bulletList", "orderedList"]),
  blockquote: new Set(["paragraph", "bulletList", "orderedList"]),
};

const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Editor alignment is physical ("left"); stored alignment follows the reading direction. */
const align = (value: unknown): Align | null => (value === "center" || value === "end" || value === "start" ? value : null);

function cleanMarks(value: unknown): RichMark[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((mark): RichMark[] => {
    if (!object(mark)) return [];
    if (mark.type === "bold" || mark.type === "italic" || mark.type === "underline" || mark.type === "strike") return [{ type: mark.type }];
    const href = object(mark.attrs) ? mark.attrs.href : undefined;
    if (mark.type === "link" && typeof href === "string" && href.length <= 2000 && isSafeHref(href)) return [{ type: "link", attrs: { href } }];
    return [];
  });
}

/**
 * Keeps only known nodes, attributes and safe links. Returns null for an empty
 * document, and throws "too_long" when it is unreasonably large.
 */
export function sanitizeRichText(value: unknown): RichDocument | null {
  if (!object(value) || value.type !== "doc") return null;
  let nodes = 0;
  let length = 0;

  const clean = (node: unknown, parent: string, depth: number): RichNode | null => {
    if (!object(node) || typeof node.type !== "string" || depth > 12 || !allowed[parent]?.has(node.type)) return null;
    if (++nodes > MAX_NODES) throw new Error("too_long");
    const attrs = object(node.attrs) ? node.attrs : {};
    const content = () =>
      (Array.isArray(node.content) ? node.content : []).map((child) => clean(child, node.type as string, depth + 1)).filter((child) => child !== null);

    switch (node.type) {
      case "text": {
        if (typeof node.text !== "string" || !node.text) return null;
        length += node.text.length;
        if (length > MAX_TEXT) throw new Error("too_long");
        const marks = cleanMarks(node.marks);
        return { type: "text", text: node.text, ...(marks.length && { marks }) };
      }
      case "hardBreak":
      case "horizontalRule":
        return { type: node.type };
      case "paragraph":
      case "heading": {
        const textAlign = align(attrs.textAlign);
        const level = attrs.level === 3 ? 3 : attrs.level === 4 ? 4 : 2;
        const next = { ...(node.type === "heading" && { level }), ...(textAlign && { textAlign }) };
        return { type: node.type, ...(Object.keys(next).length && { attrs: next }), content: content() };
      }
      case "orderedList": {
        const start = Number.isInteger(attrs.start) && (attrs.start as number) > 1 ? (attrs.start as number) : null;
        const list = content();
        return list.length ? { type: "orderedList", ...(start && { attrs: { start } }), content: list } : null;
      }
      case "bulletList":
      case "listItem":
      case "blockquote": {
        const children = content();
        return children.length ? { type: node.type, content: children } : null;
      }
      case "mediaImage": {
        if (typeof attrs.mediaId !== "string" || !UUID.test(attrs.mediaId)) return null;
        const caption = typeof attrs.caption === "string" ? attrs.caption.slice(0, 300) : "";
        return { type: "mediaImage", attrs: { mediaId: attrs.mediaId, caption } };
      }
      case "youtube": {
        if (typeof attrs.videoId !== "string" || !/^[\w-]{11}$/.test(attrs.videoId)) return null;
        return { type: "youtube", attrs: { videoId: attrs.videoId, portrait: attrs.portrait === true } };
      }
      default:
        return null;
    }
  };

  const content = (Array.isArray(value.content) ? value.content : []).map((node) => clean(node, "doc", 0)).filter((node) => node !== null);
  const document: RichDocument = { type: "doc", content };
  return hasContent(document) ? document : null;
}

function hasContent(node: RichNode): boolean {
  if (node.type === "text") return (node.text ?? "").trim() !== "";
  if (node.type === "mediaImage" || node.type === "youtube") return true;
  return (node.content ?? []).some(hasContent);
}

export function plainText(node: RichNode | null): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  const inner = (node.content ?? []).map(plainText).join("");
  return blocks.has(node.type) || node.type === "listItem" ? `${inner}\n` : inner;
}
