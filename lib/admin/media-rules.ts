import type { MediaCategory } from "./types";

/** What may be uploaded. The storage bucket enforces the same types and its own size limit. */
export const mediaTypes: Record<string, { kind: "image" | "video" | "document"; extension: string }> = {
  "image/jpeg": { kind: "image", extension: "jpg" },
  "image/png": { kind: "image", extension: "png" },
  "image/webp": { kind: "image", extension: "webp" },
  "image/avif": { kind: "image", extension: "avif" },
  "video/mp4": { kind: "video", extension: "mp4" },
  "video/webm": { kind: "video", extension: "webm" },
  "video/quicktime": { kind: "video", extension: "mov" },
  "application/pdf": { kind: "document", extension: "pdf" },
};

const MB = 1024 * 1024;
const videoLimit = Number(process.env.NEXT_PUBLIC_MAX_VIDEO_MB) || 50;
/** The bucket itself stops at 200 MB; Supabase's free plan stops at 50 MB a file. */
export const maxBytes = { image: 10 * MB, video: Math.min(200, Math.max(1, videoLimit)) * MB, document: 20 * MB } as const;

export const mediaFolder = (kind: "image" | "video" | "document", category: MediaCategory) =>
  kind === "video" ? "videos" : kind === "document" ? "documents" : category === "cover" ? "covers" : "images";

/** images/<random id>/<name>.<extension> */
export const isMediaPath = (path: string) =>
  /^(images|videos|covers|documents)\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9]+(-[a-z0-9]+)*\.(jpg|png|webp|avif|mp4|webm|mov|pdf)$/.test(path);
