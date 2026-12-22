"use server";

import { mediaFolder, mediaTypes, isMediaPath, maxBytes } from "./media-rules";
import { MEDIA_BUCKET } from "@/lib/cms/records";
import { isUuid } from "@/lib/cms/validate";
import type { SupabaseClient } from "@supabase/supabase-js";
import { asAdmin, dbFailure, done, fail, refreshSite } from "./action-tools";
import { adminMediaColumns, mediaCategories, type AdminMedia, type MediaCategory, type MediaQuery, type MediaUse, type Result } from "./types";

/**
 * The media library. Files travel from the browser straight to Supabase Storage
 * (never through this server); these actions check what arrived and keep the
 * database record. Media records have no draft state: a change here is live at once.
 */

const PAGE = 48;
const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");
const size = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 && (value as number) < 40000 ? (value as number) : null);

export async function listMedia(query: MediaQuery): Promise<Result<{ items: AdminMedia[]; total: number }>> {
  return asAdmin(async ({ client }) => {
    const offset = Number.isInteger(query?.offset) ? Math.max(0, query.offset!) : 0;
    let request = client.from("media_assets").select(adminMediaColumns, { count: "exact" });
    if (query.kind === "image" || query.kind === "video" || query.kind === "document") request = request.eq("kind", query.kind);
    if (query.category && mediaCategories.includes(query.category)) request = request.eq("category", query.category);
    // Characters with a meaning in the filter syntax are not useful in a search.
    const words = text(query.q, 80).replace(/[%_*,().\\"':]/g, " ").trim();
    if (words) request = request.or(["file_name", "title", "alt_ar", "alt_en"].map((column) => `${column}.ilike.%${words}%`).join(","));
    const { data, error, count } = await request
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + PAGE - 1)
      .returns<AdminMedia[]>();
    return error ? dbFailure(error) : done({ items: data, total: count ?? data.length });
  });
}

export async function getMedia(ids: string[]): Promise<Result<AdminMedia[]>> {
  return asAdmin(async ({ client }) => {
    const wanted = Array.isArray(ids) ? ids.filter(isUuid).slice(0, 200) : [];
    if (wanted.length === 0) return done([]);
    const { data, error } = await client.from("media_assets").select(adminMediaColumns).in("id", wanted).returns<AdminMedia[]>();
    return error ? dbFailure(error) : done(data);
  });
}

export type UploadedFile = { path: string; fileName: string; width: number | null; height: number | null; blur: string | null };

/** What Storage really holds at a path; the browser's own claims are not trusted. */
async function inspect(client: SupabaseClient, path: string) {
  if (typeof path !== "string" || !isMediaPath(path)) return null;
  const { data } = await client.storage.from(MEDIA_BUCKET).info(path);
  const mime = data?.contentType ?? "";
  const bytes = data?.size ?? 0;
  const type = Object.hasOwn(mediaTypes, mime) ? mediaTypes[mime] : null;
  return type && bytes > 0 && path.endsWith(`.${type.extension}`) ? { mime, bytes, kind: type.kind } : null;
}

const blurOf = (value: unknown) =>
  typeof value === "string" && value.length < 6000 && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : null;

export async function registerMedia(
  file: UploadedFile,
  details: { category?: MediaCategory; alt_ar?: string; alt_en?: string; title?: string },
): Promise<Result<AdminMedia>> {
  return asAdmin(async ({ client, admin }) => {
    const found = await inspect(client, file?.path);
    if (!found) return fail("media_type");
    if (found.bytes > maxBytes[found.kind]) {
      await client.storage.from(MEDIA_BUCKET).remove([file.path]);
      return fail("media_size");
    }
    const category = details?.category && mediaCategories.includes(details.category) ? details.category : "general";
    if (!file.path.startsWith(`${mediaFolder(found.kind, category)}/`)) return fail("invalid");
    const { data, error } = await client
      .from("media_assets")
      .insert({
        kind: found.kind,
        category,
        storage_path: file.path,
        file_name: text(file.fileName, 200) || file.path.split("/").at(-1),
        title: text(details?.title, 200) || null,
        mime_type: found.mime,
        size_bytes: found.bytes,
        width: size(file.width),
        height: size(file.height),
        blur_data_url: blurOf(file.blur),
        alt_ar: text(details?.alt_ar, 300),
        alt_en: text(details?.alt_en, 300),
        uploaded_by: admin.id,
      })
      .select(adminMediaColumns)
      .single<AdminMedia>();
    return error ? dbFailure(error) : done(data);
  });
}

/** Removes a file whose upload was not completed. A file that belongs to a record stays. */
export async function discardUpload(path: string): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (typeof path !== "string" || !isMediaPath(path)) return fail("invalid");
    const { data } = await client.from("media_assets").select("id").or(`storage_path.eq."${path}",previous->>storage_path.eq."${path}"`).limit(1);
    if (!data || data.length) return fail("media_in_use");
    await client.storage.from(MEDIA_BUCKET).remove([path]);
    return done(null);
  });
}

export type MediaChanges = Partial<Pick<AdminMedia, "alt_ar" | "alt_en" | "title" | "category" | "position" | "mirror_rtl" | "is_demo">>;

export async function updateMedia(id: string, changes: MediaChanges): Promise<Result<AdminMedia>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id) || typeof changes !== "object" || changes === null) return fail("invalid");
    const patch: Record<string, unknown> = {};
    if (changes.alt_ar !== undefined) patch.alt_ar = text(changes.alt_ar, 300);
    if (changes.alt_en !== undefined) patch.alt_en = text(changes.alt_en, 300);
    if (changes.title !== undefined) patch.title = text(changes.title, 200) || null;
    if (changes.category !== undefined && mediaCategories.includes(changes.category)) patch.category = changes.category;
    if (typeof changes.position === "string" && /^\d{1,3}% \d{1,3}%$/.test(changes.position)) patch.position = changes.position;
    if (typeof changes.mirror_rtl === "boolean") patch.mirror_rtl = changes.mirror_rtl;
    if (typeof changes.is_demo === "boolean") patch.is_demo = changes.is_demo;
    if (Object.keys(patch).length === 0) return fail("invalid");
    const { data, error } = await client.from("media_assets").update(patch).eq("id", id).select(adminMediaColumns).maybeSingle<AdminMedia>();
    if (error) return dbFailure(error);
    if (!data) return fail("media_not_found");
    await refreshSite();
    return done(data);
  });
}

/** Where a file is used, in drafts and on the live site. */
export async function mediaUses(id: string): Promise<Result<MediaUse[]>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { data, error } = await client
      .from("media_references")
      .select("scope,source_type,source_id,label")
      .eq("media_id", id)
      .order("scope", { ascending: false })
      .returns<MediaUse[]>();
    return error ? dbFailure(error) : done(data);
  });
}

/** Deletes the record and its files. A file in use is refused unless `confirmed`. */
export async function deleteMedia(id: string, confirmed: boolean): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { data, error } = await client.rpc("delete_media", { p_id: id, p_confirmed: confirmed === true });
    if (error) return dbFailure(error);
    await refreshSite();
    const { error: storageError } = await client.storage.from(MEDIA_BUCKET).remove(data as string[]);
    if (storageError) console.error("[cms] file left in storage", storageError.message);
    return done(null);
  });
}

/** Points the record at a new file: every place that uses it shows the new one. */
export async function replaceMedia(id: string, file: UploadedFile): Promise<Result<AdminMedia>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const found = await inspect(client, file?.path);
    if (!found) return fail("media_type");
    if (found.bytes > maxBytes[found.kind]) return fail("media_size");
    const { data: obsolete, error } = await client.rpc("replace_media", {
      p_id: id,
      p_storage_path: file.path,
      p_file_name: text(file.fileName, 200) || file.path.split("/").at(-1),
      p_mime_type: found.mime,
      p_size_bytes: found.bytes,
      p_width: size(file.width),
      p_height: size(file.height),
      p_blur_data_url: blurOf(file.blur),
    });
    if (error) {
      await client.storage.from(MEDIA_BUCKET).remove([file.path]);
      return dbFailure(error);
    }
    await refreshSite();
    if (obsolete) await client.storage.from(MEDIA_BUCKET).remove([obsolete as string]);
    const { data } = await client.from("media_assets").select(adminMediaColumns).eq("id", id).single<AdminMedia>();
    return data ? done(data) : fail("media_not_found");
  });
}

export async function undoReplacement(id: string): Promise<Result<AdminMedia>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { error } = await client.rpc("undo_media_replacement", { p_id: id });
    if (error) return dbFailure(error);
    await refreshSite();
    const { data } = await client.from("media_assets").select(adminMediaColumns).eq("id", id).single<AdminMedia>();
    return data ? done(data) : fail("media_not_found");
  });
}
