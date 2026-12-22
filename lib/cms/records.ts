import type { StaticImageData } from "next/image";
import type { ContentType } from "./entities";

/** One published (or previewed) item, as stored in published_content / content_snapshot. */
export type ContentRecord = {
  entity_type: ContentType;
  entity_id: string;
  sort_order: number;
  data: Record<string, unknown>;
  published_at?: string | null;
};

export type MediaRow = {
  id: string;
  kind: "image" | "video" | "document";
  storage_path: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  blur_data_url: string | null;
  alt_ar: string;
  alt_en: string;
  position: string;
  mirror_rtl: boolean;
  is_demo: boolean;
  credit_creator: string | null;
  credit_license: string | null;
  credit_source: string | null;
  /** Bundled file, only while the site runs on its built-in content. */
  bundled?: StaticImageData;
};

/** Columns of media_assets that visitors may read. */
export const publicMediaColumns =
  "id,kind,storage_path,mime_type,width,height,blur_data_url,alt_ar,alt_en,position,mirror_rtl,is_demo,credit_creator,credit_license,credit_source";

export type ContentSource = {
  /** bundled: content/*.ts; published: what visitors see; draft: an administrator's preview. */
  origin: "bundled" | "published" | "draft";
  records: ContentRecord[];
  media: MediaRow[];
};

export const MEDIA_BUCKET = "media";
