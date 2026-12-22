import "server-only";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { entities, entityFields, tables, type ContentType } from "@/lib/cms/entities";
import { isSectionType, sectionDefinition } from "@/lib/cms/sections";
import { CONTENT_TAG } from "@/lib/cms/source";
import { missingForPublishing, type Values } from "@/lib/cms/validate";
import { createPublicClient } from "@/lib/supabase/server";
import { getAdminSession, type AdminSession } from "./auth";
import { isErrorCode, type ErrorCode } from "./errors";
import type { Failure, Result, SectionRow } from "./types";

/**
 * After every change visitors can see: everything tagged with the site's content
 * expires at once.
 *
 * Arabic article pages are then opened once by the server itself. In testing
 * (Next.js 16.5.3), the first request to an Arabic article page after an update
 * still received the previous version, and the second the new one; this first
 * request now happens here, before visitors arrive. Every other page, and every
 * English article page, is up to date on the first request without it.
 */
export async function refreshSite(changed: readonly string[] = []) {
  updateTag(CONTENT_TAG);
  const origin = await ownOrigin();
  if (origin) after(() => openArabicArticles(origin, changed));
}

/** This deployment's own address, from the request the administrator just sent. */
async function ownOrigin(): Promise<string | null> {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return null;
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  const protocol = (list.get("x-forwarded-proto") ?? (local ? "http" : "https")).split(",")[0].trim();
  return protocol === "http" || protocol === "https" ? `${protocol}://${host}` : null;
}

/** The articles just changed go first. */
async function openArabicArticles(origin: string, changed: readonly string[]) {
  const { data } = await createPublicClient().from("published_content").select("entity_id,data").eq("entity_type", "article").limit(500);
  const queue = (data ?? [])
    .filter(({ data: article }) => typeof article?.slug_ar === "string" && article.slug_ar)
    .sort((a, b) => Number(changed.includes(b.entity_id)) - Number(changed.includes(a.entity_id)))
    .map(({ data: article }) => `/ar/articles/${encodeURIComponent(article.slug_ar as string)}`);
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) {
        await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(15000) })
          .then((response) => response.body?.cancel())
          .catch(() => {});
      }
    }),
  );
}

export const fail = (error: ErrorCode, more: Omit<Failure, "ok" | "error"> = {}): Failure => ({ ok: false, error, ...more });
export const done = <T>(data: T): Result<T> => ({ ok: true, data });

type DbError = { code?: string; message: string; details?: string | null };

/** Database errors in the words of lib/admin/errors.ts. Details stay in the server log. */
export function dbFailure(error: DbError): Failure {
  if (isErrorCode(error.message)) return fail(error.message);
  if (error.message === "cannot_unpublish_home") return fail("cannot_unpublish");
  switch (error.code) {
    case "42501":
    case "PGRST301":
    case "PGRST303":
      return fail("not_authorized");
    case "23505": {
      const column = /\(([a-z_]+)\)/.exec(error.details ?? "")?.[1];
      return fail("duplicate", column ? { fields: { [column]: "duplicate" } } : {});
    }
    case "23503":
      return fail("in_use");
    case "23514":
    case "22P02":
      return fail("invalid");
  }
  console.error("[cms]", error.code ?? "", error.message);
  return fail("failed");
}

/** Every mutation goes through here: without an active administrator nothing runs. */
export async function asAdmin<T>(run: (session: AdminSession) => Promise<Result<T>>): Promise<Result<T>> {
  const session = await getAdminSession();
  if (!session) return fail("not_authorized");
  try {
    return await run(session);
  } catch (error) {
    // Next.js uses thrown values for redirects; they must pass through.
    if (typeof error === "object" && error !== null && "digest" in error) throw error;
    console.error("[cms]", error instanceof Error ? error.message : error);
    return fail("failed");
  }
}

/** Languages a published item must be written in. */
export async function activeLanguages(client: SupabaseClient): Promise<("ar" | "en")[]> {
  const { data } = await client.from("site_settings").select("english_enabled").maybeSingle();
  return data?.english_enabled === false ? ["ar"] : ["ar", "en"];
}

const parents: Partial<Record<ContentType, { column: string; type: ContentType }>> = {
  service: { column: "specialty_id", type: "specialty" },
  video: { column: "category_id", type: "video_category" },
  article: { column: "category_id", type: "article_category" },
};

/** Why an item cannot be published yet, or null. */
export async function publishingProblem(client: SupabaseClient, type: ContentType, id: string): Promise<Failure | null> {
  const { data: row, error } = await client.from(tables[type]).select("*").eq("id", id).maybeSingle<Values>();
  if (error) return dbFailure(error);
  if (!row) return fail("not_found");
  // Said first: no translation helps a testimonial the patient has not approved. The database refuses it as well.
  if (type === "testimonial" && (row.approval_status !== "approved" || !row.approved_on || row.is_demo === true)) return fail("testimonial_not_approved");
  const languages = await activeLanguages(client);
  const missing = missingForPublishing(entityFields(type), row, languages);

  if (type === "page") {
    const { data: sections } = await client.from("page_sections").select("*").eq("page_id", id).eq("is_visible", true).returns<SectionRow[]>();
    for (const section of sections ?? []) {
      if (!isSectionType(section.type)) continue;
      const definition = sectionDefinition(section.type);
      missing.push(...missingForPublishing(definition.fields, section.data, languages).map((key) => `${section.id}:${key}`));
    }
  }
  if (missing.length) return fail("incomplete", { missing });

  const parent = parents[type];
  if (parent && row[parent.column]) {
    const { data } = await client.from(tables[parent.type]).select("status").eq("id", row[parent.column]).maybeSingle();
    if (data?.status !== "published") return fail("parent_unpublished");
  }
  return null;
}

export const isCollection = (type: ContentType) => entities[type].collection !== undefined;
