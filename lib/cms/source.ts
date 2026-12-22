import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/content/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient, createSessionClient } from "@/lib/supabase/server";
import { publicMediaColumns, type ContentRecord, type ContentSource, type MediaRow } from "./records";
import type { RichDocument } from "./rich-text";
import { bundledSource } from "./seed";
import { resolveSite, type Site } from "./site";

/** Tag of everything visitors see. Every publishing action expires it (lib/admin/actions.ts). */
export const CONTENT_TAG = "cms";

const PAGE_SIZE = 1000;

/** Reads every row of a query, in pages: the Data API returns at most 1000 at a time. */
async function readAll<T>(run: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await run(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Supabase: ${error.message}`);
    const page = data as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

async function readSource(client: SupabaseClient, origin: "published" | "draft"): Promise<ContentSource | null> {
  const [records, media] = await Promise.all([
    readAll<ContentRecord>((from, to) =>
      client
        .from(origin === "draft" ? "content_snapshot" : "published_content")
        .select(origin === "draft" ? "entity_type,entity_id,sort_order,data" : "entity_type,entity_id,sort_order,data,published_at")
        .order("entity_type")
        .order("sort_order")
        .order("entity_id")
        .range(from, to),
    ),
    readAll<MediaRow>((from, to) => client.from("media_assets").select(publicMediaColumns).order("created_at").order("id").range(from, to)),
  ]);
  // Without a settings row the database has not been seeded yet.
  return records.some((record) => record.entity_type === "settings") ? { origin, records, media } : null;
}

async function loadPublished(): Promise<ContentSource> {
  if (!isSupabaseConfigured) return bundledSource();
  return (await readSource(createPublicClient(), "published")) ?? bundledSource();
}

/** What visitors see, whoever asks. For the sitemap and other places that must never contain drafts. */
export async function getPublishedSite(locale: Locale): Promise<Site> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return resolveSite(await loadPublished(), locale);
}

/** Drafts, read with the administrator's own session: without one the database returns nothing. */
const loadDraft = cache(async (): Promise<ContentSource | null> => {
  const client = await createSessionClient();
  const { data: admin } = await client.rpc("current_admin").maybeSingle();
  return admin ? readSource(client, "draft") : null;
});

/** True only for an administrator who opened a preview. */
export const isPreview = cache(async () => isSupabaseConfigured && (await draftMode()).isEnabled && (await loadDraft()) !== null);

/** Everything a page needs, in one language. */
export const getSite = cache(async (locale: Locale): Promise<Site> => {
  if (await isPreview()) return resolveSite((await loadDraft())!, locale);
  return getPublishedSite(locale);
});

async function getPublishedBody(id: string, locale: Locale): Promise<RichDocument | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  if (!isSupabaseConfigured) return null;
  const { data, error } = await createPublicClient()
    .from("published_content")
    .select("body")
    .eq("entity_type", "article")
    .eq("entity_id", id)
    .maybeSingle();
  if (error) throw new Error(`Supabase: ${error.message}`);
  return ((data?.body as Record<Locale, RichDocument> | null)?.[locale] ?? null) as RichDocument | null;
}

/** Full text of an article (long, so it is not part of the site data). */
export async function getArticleBody(id: string, locale: Locale): Promise<RichDocument | null> {
  if (!(await isPreview())) return getPublishedBody(id, locale);
  const client = await createSessionClient();
  const { data } = await client.from("content_snapshot").select("body").eq("entity_type", "article").eq("entity_id", id).maybeSingle();
  return ((data?.body as Record<Locale, RichDocument> | null)?.[locale] ?? null) as RichDocument | null;
}

/** Media used inside article texts. */
export async function getMediaMap(): Promise<Map<string, MediaRow>> {
  const rows = (await isPreview()) ? (await loadDraft())!.media : await getPublishedMedia();
  return new Map(rows.map((row) => [row.id, row]));
}
async function getPublishedMedia(): Promise<MediaRow[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return (await loadPublished()).media;
}
