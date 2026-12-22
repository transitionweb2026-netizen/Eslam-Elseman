export type VideoOrientation = "portrait" | "landscape";

/** What a video address resolves to. */
export type VideoSource =
  | { kind: "youtube"; id: string; embedUrl: string; orientation: VideoOrientation }
  | { kind: "file"; url: string; orientation: VideoOrientation }
  /** A page on another site: opened in a new tab, never embedded. */
  | { kind: "link"; url: string; orientation: VideoOrientation };

const YOUTUBE_ID = /^[\w-]{11}$/;

export function parseYouTube(src: string): { id: string; shorts: boolean } | null {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | undefined;
  let shorts = false;

  if (host === "youtu.be") id = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") {
      id = url.searchParams.get("v") ?? undefined;
    } else if (parts[0] === "shorts") {
      id = parts[1];
      shorts = true;
    } else if (parts[0] === "embed" || parts[0] === "live") {
      id = parts[1];
    }
  }
  return id && YOUTUBE_ID.test(id) ? { id, shorts } : null;
}

/**
 * Resolves a video `src`:
 * - YouTube Shorts → portrait (9:16); watch / youtu.be / embed links → landscape (16:9).
 * - Paths or URLs ending in .mp4 / .webm / .mov → a native player, portrait by default.
 * - Any other https address → a link opened in a new tab.
 * `orientation` overrides the detected shape. Unknown values return null.
 */
export function parseVideo(src: string | null, orientation?: VideoOrientation): VideoSource | null {
  if (!src) return null;
  const yt = parseYouTube(src);
  if (yt) {
    return {
      kind: "youtube",
      id: yt.id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt.id}?autoplay=1&rel=0&playsinline=1`,
      orientation: orientation ?? (yt.shorts ? "portrait" : "landscape"),
    };
  }
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(src)) {
    return { kind: "file", url: src, orientation: orientation ?? "portrait" };
  }
  if (src.startsWith("https://")) return { kind: "link", url: src, orientation: orientation ?? "portrait" };
  return null;
}
