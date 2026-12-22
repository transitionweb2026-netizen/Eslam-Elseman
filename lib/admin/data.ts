import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { entities, tables, type ContentType } from "@/lib/cms/entities";
import type { RefType } from "@/lib/cms/fields";
import { adminMediaColumns, type AdminMedia, type IndexRow, type Option, type Revision, type Row, type SectionRow } from "./types";

/** Reads for the dashboard pages. Every query runs as the signed-in administrator. */

function rows<T>(result: { data: unknown; error: { message: string } | null }): T[] {
  if (result.error) throw new Error(`Supabase: ${result.error.message}`);
  return (result.data ?? []) as T[];
}

export const getIndex = async (client: SupabaseClient) =>
  rows<IndexRow>(await client.from("content_index").select("*").order("updated_at", { ascending: false }).limit(1000));

/** What a list page shows of each item: never the long texts. */
export type ListRow = {
  id: string;
  ar: string;
  en: string;
  status: "draft" | "published";
  hasChanges: boolean;
  isDemo: boolean;
  updatedAt: string;
  imageId: string | null;
  filter: string | null;
  /** Extra states: switched off, waiting for approval, unconfirmed, without a video. */
  flags: ("off" | "unapproved" | "unconfirmed" | "no_video" | "no_body")[];
};

const flagColumns: Partial<Record<ContentType, string>> = {
  specialty: "is_enabled",
  service: "is_confirmed",
  video: "source_type",
  article: "body_ar->>type",
  testimonial: "approval_status",
  faq: "is_enabled",
  navigation: "is_enabled",
};

export async function getList(client: SupabaseClient, type: ContentType): Promise<ListRow[]> {
  const { labelField, imageField, filterField } = entities[type];
  const flag = flagColumns[type];
  const columns = [
    "id", `ar:${labelField}_ar`, `en:${labelField}_en`, "status", "version", "published_version", "is_demo", "updated_at",
    imageField && `image:${imageField}`,
    filterField && `filter:${filterField}`,
    flag && `flag:${flag}`,
  ].filter(Boolean);
  const list = rows<Record<string, unknown>>(
    await client.from(tables[type]).select(columns.join(",")).order("sort_order").order("created_at").limit(1000),
  );
  return list.map((row) => ({
    id: row.id as string,
    ar: row.ar as string,
    en: row.en as string,
    status: row.status as ListRow["status"],
    hasChanges: row.version !== row.published_version,
    isDemo: row.is_demo === true,
    updatedAt: row.updated_at as string,
    imageId: (row.image as string | null) ?? null,
    filter: (row.filter as string | null) ?? null,
    flags: [
      (type === "specialty" || type === "faq" || type === "navigation") && row.flag === false && "off",
      type === "testimonial" && row.flag !== "approved" && "unapproved",
      type === "service" && row.flag === false && "unconfirmed",
      type === "video" && row.flag === "none" && "no_video",
      type === "article" && !row.flag && "no_body",
    ].filter((entry) => entry !== false) as ListRow["flags"],
  }));
}

export async function getRow(client: SupabaseClient, type: ContentType, id: string | null): Promise<Row | null> {
  let query = client.from(tables[type]).select("*");
  if (id) query = query.eq("id", id);
  const { data, error } = await query.limit(1).maybeSingle<Row>();
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}

export async function getSections(client: SupabaseClient, pageId: string): Promise<SectionRow[]> {
  return rows(await client.from("page_sections").select("*").eq("page_id", pageId).order("sort_order").order("created_at").order("id"));
}

/** Names of the items a reference field can point at. */
export type Options = Partial<Record<RefType, Option[]>>;
export async function getOptions(client: SupabaseClient, types: readonly RefType[]): Promise<Options> {
  const lists = await Promise.all(
    [...new Set(types)].map(async (type) => {
      const label = entities[type].labelField;
      const list = rows<Option>(await client.from(tables[type]).select(`id,ar:${label}_ar,en:${label}_en`).order("sort_order").limit(1000));
      return [type, list] as const;
    }),
  );
  return Object.fromEntries(lists);
}

/** Every media file mentioned anywhere in the given values. */
export async function getMediaIn(client: SupabaseClient, ...values: unknown[]): Promise<AdminMedia[]> {
  const ids = [...new Set(JSON.stringify(values).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) ?? [])];
  const chunks = Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, i * 100 + 100));
  const lists = await Promise.all(
    chunks.map(async (chunk) => rows<AdminMedia>(await client.from("media_assets").select(adminMediaColumns).in("id", chunk))),
  );
  return lists.flat();
}

export async function getRevisions(client: SupabaseClient, limit: number, filter?: { type: string; id: string }): Promise<Revision[]> {
  let query = client.from("content_revisions").select("id,entity_type,entity_id,action,label,actor_name,created_at,kind:snapshot->>id");
  if (filter) query = query.eq("entity_type", filter.type).eq("entity_id", filter.id);
  const list = rows<Omit<Revision, "can_restore"> & { kind: string | null }>(
    await query.order("created_at", { ascending: false }).order("version", { ascending: false }).limit(limit),
  );
  return list.map(({ kind, ...entry }) => ({ ...entry, can_restore: kind !== null }));
}

export async function countRows(client: SupabaseClient, table: string, filter?: [column: string, value: string]): Promise<number> {
  let query = client.from(table).select("*", { count: "exact", head: true });
  if (filter) query = query.eq(...filter);
  const { count, error } = await query;
  if (error) throw new Error(`Supabase: ${error.message}`);
  return count ?? 0;
}
