import type { ContentType } from "@/lib/cms/entities";
import type { MediaRow } from "@/lib/cms/records";
import type { FieldProblems } from "@/lib/cms/validate";
import type { ErrorCode } from "./errors";

export type Failure = { ok: false; error: ErrorCode; fields?: FieldProblems; missing?: string[] };
export type Result<T = null> = { ok: true; data: T } | Failure;

/** Bookkeeping columns of every content row. */
export type RowMeta = {
  id: string;
  version: number;
  status: "draft" | "published";
  published_version: number | null;
  published_at: string | null;
  updated_at: string;
  sort_order: number;
  is_demo: boolean;
};
export type Row = RowMeta & Record<string, unknown>;

export type SectionRow = {
  id: string;
  page_id: string;
  type: string;
  name: string;
  surface: string;
  is_visible: boolean;
  is_demo: boolean;
  sort_order: number;
  data: Record<string, unknown>;
  version: number;
  updated_at: string;
};

/** One line of the content_index view. */
export type IndexRow = {
  entity_type: ContentType;
  entity_id: string;
  label_ar: string;
  label_en: string;
  status: "draft" | "published";
  has_changes: boolean;
  is_demo: boolean;
  updated_at: string;
  published_at: string | null;
};

export type AdminMedia = MediaRow & {
  category: MediaCategory;
  file_name: string;
  title: string | null;
  size_bytes: number;
  created_at: string;
  previous: { file_name: string } | null;
};
export const adminMediaColumns =
  "id,kind,category,storage_path,previous,file_name,title,mime_type,size_bytes,width,height,blur_data_url,alt_ar,alt_en,position,mirror_rtl,is_demo,credit_creator,credit_license,credit_source,created_at";

export const mediaCategories = ["general", "cover", "service", "specialty", "article", "hero", "doctor", "brand"] as const;
export type MediaCategory = (typeof mediaCategories)[number];

export type MediaQuery = {
  q?: string;
  kind?: "image" | "video" | "document" | "";
  category?: MediaCategory | "";
  offset?: number;
};

export type MediaUse = { scope: "draft" | "published"; source_type: ContentType | "section"; source_id: string; label: string };

export const bookingStatuses = ["new", "contacted", "completed", "archived"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export type Booking = {
  id: string;
  name: string;
  phone: string;
  preferred_contact: "whatsapp" | "phone";
  preferred_time: "any" | "morning" | "evening";
  service_label: string;
  message: string;
  locale: "ar" | "en";
  status: BookingStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
};

export type Revision = {
  id: string;
  entity_type: ContentType | "section";
  entity_id: string;
  action: "create" | "update" | "reorder" | "publish" | "unpublish" | "delete" | "restore";
  label: string;
  actor_name: string;
  created_at: string;
  can_restore: boolean;
};

export type Option = { id: string; ar: string; en: string };
