"use server";

import { cookies, draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { entities, entityFields, isContentType, tables, type ContentType } from "@/lib/cms/entities";
import { flattenTexts, interfaceTexts } from "@/lib/cms/interface-texts";
import { addableSections, isSectionType, sectionDefinition } from "@/lib/cms/sections";
import { seedOrder } from "@/lib/cms/seed";
import { latinSlug } from "@/lib/cms/slug";
import { crossCheck, isUuid, validateFields, type Values } from "@/lib/cms/validate";
import { storedKeys } from "@/lib/cms/fields";
import { getDictionary } from "@/lib/i18n";
import type { PageKey } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";
import { asAdmin, dbFailure, done, fail, isCollection, publishingProblem, refreshSite } from "./action-tools";
import { hasAddress, newAddress, savedAddress } from "./addresses";
import type { ErrorCode } from "./errors";
import { isLang, LANG_COOKIE, type Lang } from "./i18n";
import { bookingStatuses, type BookingStatus, type Result, type Row, type SectionRow } from "./types";

/**
 * Everything the dashboard can change. Each action checks the administrator first
 * (asAdmin), validates its input against the field definitions, and writes with the
 * administrator's own session, so Row Level Security has the last word.
 *
 * Saving only touches working copies. What visitors see changes in publish and
 * unpublish (and when a published item or file is deleted), which refresh the site.
 */

// ---------- Session ----------

export type LoginState = { error: "wrong" | "limited" | "setup" | null };

/** Only addresses inside the dashboard are followed after signing in. */
const safeNext = (value: unknown) => (typeof value === "string" && /^\/admin(\/[\w\-/]*)?(\?[\w\-=&%]*)?$/.test(value) ? value : "/admin");

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured) return { error: "setup" };
  const email = String(form.get("email") ?? "").trim().slice(0, 320);
  const password = String(form.get("password") ?? "").slice(0, 512);
  if (!email || !password) return { error: "wrong" };

  const client = await createSessionClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { error: error.status === 429 ? "limited" : "wrong" };
  const { data: admin } = await client.rpc("current_admin").maybeSingle();
  if (!admin) {
    // A valid account without access gets the same answer as a wrong password.
    await client.auth.signOut({ scope: "local" });
    return { error: "wrong" };
  }
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  (await draftMode()).disable();
  if (isSupabaseConfigured) await (await createSessionClient()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function setLanguage(lang: Lang) {
  if (!isLang(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/admin", maxAge: 31536000, sameSite: "lax", httpOnly: true });
}

export async function changePassword(current: string, next: string): Promise<Result> {
  return asAdmin(async ({ admin, client }) => {
    if (typeof current !== "string" || typeof next !== "string") return fail("invalid");
    if (next.length < 12 || next.length > 200) return fail("weak_password");
    const { error: wrong } = await client.auth.signInWithPassword({ email: admin.email, password: current });
    if (wrong) return fail("wrong_password");
    const { error } = await client.auth.updateUser({ password: next });
    return error ? fail(error.code === "weak_password" ? "weak_password" : "failed") : done(null);
  });
}

// ---------- Content items ----------

/** Creates a draft. */
export async function createContent(type: ContentType, input: Values): Promise<Result<Row>> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !entities[type].collection?.create) return fail("invalid");
    const { values, problems } = validateFields(entityFields(type), Object(input));
    Object.assign(problems, crossCheck(type, values));
    if (Object.keys(problems).length) return fail("invalid", { fields: problems });
    if (hasAddress(type)) values.slug = await newAddress(client, type, values);

    const { data: last } = await client.from(tables[type]).select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await client
      .from(tables[type])
      .insert({ ...values, sort_order: (last?.sort_order ?? 0) + 10 })
      .select("*")
      .single<Row>();
    return error ? dbFailure(error) : done(data);
  });
}

/**
 * Saves the changed keys of a draft. `version` is the one the form was opened with:
 * if somebody saved in between, nothing is overwritten.
 */
export async function saveContent(type: ContentType, id: string, version: number, changes: Values): Promise<Result<Row>> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || type === "texts" || !isUuid(id) || !Number.isInteger(version)) return fail("invalid");
    const { data: row, error: readError } = await client.from(tables[type]).select("*").eq("id", id).maybeSingle<Row>();
    if (readError) return dbFailure(readError);
    if (!row) return fail("not_found");

    const fields = entityFields(type);
    const { values, problems } = validateFields(fields, { ...row, ...Object(changes) });
    Object.assign(problems, crossCheck(type, values));
    if (Object.keys(problems).length) return fail("invalid", { fields: problems });

    const known = new Set(Object.entries(fields).flatMap(([name, field]) => storedKeys(name, field)));
    const keys = new Set(Object.keys(Object(changes)).filter((key) => known.has(key)));
    if (hasAddress(type)) {
      values.slug = await savedAddress(client, type, row, values);
      if (values.slug !== row.slug) keys.add("slug");
    }
    const patch = Object.fromEntries([...keys].map((key) => [key, values[key]]));
    if (Object.keys(patch).length === 0) return done(row);
    const { data, error } = await client.from(tables[type]).update(patch).eq("id", id).eq("version", version).select("*").maybeSingle<Row>();
    if (error) return dbFailure(error);
    if (!data) return fail("conflict");
    // A testimonial whose approval was withdrawn leaves the site in the same save (database trigger).
    if (row.status === "published" && data.status !== "published") await refreshSite();
    return done(data);
  });
}

/** Interface texts: only values that differ from the built-in ones are stored. */
export async function saveTexts(id: string, version: number, texts: Record<Lang, Record<string, string>>): Promise<Result<Row>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id) || !Number.isInteger(version)) return fail("invalid");
    const clean = (lang: Lang) => {
      const base = flattenTexts(interfaceTexts(getDictionary(lang)));
      return Object.fromEntries(
        Object.entries(Object(Object(texts)[lang]) as Record<string, unknown>)
          .filter((entry): entry is [string, string] => Object.hasOwn(base, entry[0]) && typeof entry[1] === "string")
          .map(([path, value]) => [path, value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, 1200)])
          .filter(([path, value]) => value && value !== base[path]),
      );
    };
    const { data, error } = await client
      .from("interface_texts")
      .update({ texts_ar: clean("ar"), texts_en: clean("en") })
      .eq("id", id)
      .eq("version", version)
      .select("*")
      .maybeSingle<Row>();
    if (error) return dbFailure(error);
    return data ? done(data) : fail("conflict");
  });
}

export async function duplicateContent(type: ContentType, id: string): Promise<Result<Row>> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !entities[type].collection?.duplicate || !isUuid(id)) return fail("invalid");
    const { data: row } = await client.from(tables[type]).select("*").eq("id", id).maybeSingle<Row>();
    if (!row) return fail("not_found");
    const copy = validateFields(entityFields(type), row).values;
    const label = entities[type].labelField;
    if (copy[`${label}_ar`]) copy[`${label}_ar`] = `${copy[`${label}_ar`]} (نسخة)`;
    if (copy[`${label}_en`]) copy[`${label}_en`] = `${copy[`${label}_en`]} (copy)`;
    if ("is_featured" in copy) copy.is_featured = false;

    // A copy needs its own address.
    const suffix = crypto.randomUUID().slice(0, 4);
    for (const key of ["slug", "slug_ar", "slug_en"]) {
      if (typeof copy[key] === "string" && copy[key]) copy[key] = `${(copy[key] as string).slice(0, 70).replace(/-+$/, "")}-${suffix}`;
    }
    const { data, error } = await client.from(tables[type]).insert({ ...copy, sort_order: row.sort_order + 1 }).select("*").single<Row>();
    return error ? dbFailure(error) : done(data);
  });
}

export async function deleteContent(type: ContentType, id: string): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !isCollection(type) || !isUuid(id)) return fail("invalid");
    const { data, error } = await client.from(tables[type]).delete().eq("id", id).select("id,status").maybeSingle();
    if (error) return dbFailure(error);
    if (!data) return fail("not_found");
    if (data.status === "published") await refreshSite();
    return done(null);
  });
}

/** Saves the order as a draft; it reaches the site when the items are published. */
export async function reorderContent(type: ContentType, ids: string[]): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !entities[type].collection?.order || !Array.isArray(ids) || !ids.every(isUuid)) return fail("invalid");
    const { error } = await client.rpc("reorder_content", { p_type: type, p_ids: ids });
    return error ? dbFailure(error) : done(null);
  });
}

// ---------- Publishing ----------

export type PublishItem = { type: ContentType; id: string };
export type PublishReport = { published: number; skipped: (PublishItem & { error: ErrorCode; missing?: string[] })[] };

const publishOrder: ContentType[] = [...seedOrder.filter((type) => type !== "section"), "testimonial"];

/** Publishes the items that are ready and says why the others are not. */
export async function publishMany(items: PublishItem[]): Promise<Result<PublishReport>> {
  return asAdmin(async ({ client }) => {
    if (!Array.isArray(items) || items.length > 500 || !items.every((item) => isContentType(item?.type) && isUuid(item?.id))) return fail("invalid");
    const report: PublishReport = { published: 0, skipped: [] };
    // Categories go before the items that need them.
    for (const type of publishOrder) {
      const ready: string[] = [];
      for (const item of items.filter((entry) => entry.type === type)) {
        const problem = await publishingProblem(client, type, item.id);
        if (problem) report.skipped.push({ ...item, error: problem.error, missing: problem.missing });
        else ready.push(item.id);
      }
      if (ready.length === 0) continue;
      const { data, error } = await client.rpc("publish_content", { p_type: type, p_ids: ready });
      if (error) {
        const { error: code } = dbFailure(error);
        report.skipped.push(...ready.map((id) => ({ type, id, error: code })));
      } else report.published += data as number;
    }
    if (report.published) await refreshSite(items.map((item) => item.id));
    return done(report);
  });
}

export async function publish(type: ContentType, id: string): Promise<Result<Row>> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !isUuid(id)) return fail("invalid");
    const problem = await publishingProblem(client, type, id);
    if (problem) return problem;
    const { error } = await client.rpc("publish_content", { p_type: type, p_ids: [id] });
    if (error) return dbFailure(error);
    await refreshSite([id]);
    const { data } = await client.from(tables[type]).select("*").eq("id", id).single<Row>();
    return data ? done(data) : fail("not_found");
  });
}

export async function unpublish(type: ContentType, ids: string[]): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isContentType(type) || !Array.isArray(ids) || !ids.every(isUuid)) return fail("invalid");
    const { error } = await client.rpc("unpublish_content", { p_type: type, p_ids: ids });
    if (error) return dbFailure(error);
    await refreshSite();
    return done(null);
  });
}

export async function restoreRevision(id: string): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { error } = await client.rpc("restore_revision", { p_revision: id });
    if (error) return dbFailure(error);
    // Restoring a testimonial to a version without approval takes it off the site.
    await refreshSite();
    return done(null);
  });
}

// ---------- Page sections ----------

export type SectionSettings = Partial<Pick<SectionRow, "name" | "surface" | "is_visible" | "is_demo">>;

export async function addSection(pageId: string, type: string): Promise<Result<SectionRow>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(pageId) || !isSectionType(type)) return fail("invalid");
    const [{ data: page }, { data: present }] = await Promise.all([
      client.from("pages").select("key").eq("id", pageId).maybeSingle<{ key: PageKey }>(),
      client.from("page_sections").select("type,sort_order").eq("page_id", pageId),
    ]);
    if (!page) return fail("not_found");
    if (!addableSections(page.key, (present ?? []).map((row) => row.type as string)).includes(type)) return fail("section_not_allowed");
    const definition = sectionDefinition(type);
    const { data, error } = await client
      .from("page_sections")
      .insert({
        page_id: pageId,
        type,
        surface: definition.surfaces[0],
        // Hidden until it has content.
        is_visible: false,
        sort_order: Math.max(0, ...(present ?? []).map((row) => row.sort_order as number)) + 10,
        data: validateFields(definition.fields, {}).values,
      })
      .select("*")
      .single<SectionRow>();
    return error ? dbFailure(error) : done(data);
  });
}

export async function saveSection(id: string, version: number, changes: Values, settings: SectionSettings): Promise<Result<SectionRow>> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id) || !Number.isInteger(version)) return fail("invalid");
    const { data: row } = await client.from("page_sections").select("*").eq("id", id).maybeSingle<SectionRow>();
    if (!row || !isSectionType(row.type)) return fail("not_found");
    const definition = sectionDefinition(row.type);
    const patch: Record<string, unknown> = {};

    if (settings && typeof settings === "object") {
      if (typeof settings.name === "string") patch.name = settings.name.replace(/\s+/g, " ").trim().slice(0, 80);
      if (typeof settings.is_demo === "boolean") patch.is_demo = settings.is_demo;
      if (settings.surface !== undefined) {
        if (!(definition.surfaces as readonly string[]).includes(settings.surface)) return fail("invalid");
        patch.surface = settings.surface;
      }
      if (typeof settings.is_visible === "boolean") {
        if (definition.fixed && !settings.is_visible) return fail("section_fixed");
        patch.is_visible = settings.is_visible;
      }
    }
    if (Object.keys(Object(changes)).length) {
      const { values, problems } = validateFields(definition.fields, { ...row.data, ...Object(changes) });
      if (Object.keys(problems).length) return fail("invalid", { fields: problems });
      patch.data = values;
    }
    if (Object.keys(patch).length === 0) return done(row);
    const { data, error } = await client.from("page_sections").update(patch).eq("id", id).eq("version", version).select("*").maybeSingle<SectionRow>();
    if (error) return dbFailure(error);
    return data ? done(data) : fail("conflict");
  });
}

export async function deleteSection(id: string): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { data: row } = await client.from("page_sections").select("type").eq("id", id).maybeSingle();
    if (!row) return fail("not_found");
    if (isSectionType(row.type) && sectionDefinition(row.type).fixed) return fail("section_fixed");
    const { error } = await client.from("page_sections").delete().eq("id", id);
    return error ? dbFailure(error) : done(null);
  });
}

export async function reorderSections(pageId: string, ids: string[]): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(pageId) || !Array.isArray(ids)) return fail("invalid");
    const { data: rows } = await client.from("page_sections").select("id,type").eq("page_id", pageId);
    const types = new Map((rows ?? []).map((row) => [row.id as string, row.type as string]));
    if (types.size !== ids.length || new Set(ids).size !== ids.length || !ids.every((id) => types.has(id))) return fail("conflict");
    const isFixed = (id: string) => {
      const type = types.get(id)!;
      return isSectionType(type) && sectionDefinition(type).fixed === true;
    };
    if (ids.some((id, i) => isFixed(id) && i !== 0)) return fail("section_fixed");
    const { error } = await client.rpc("reorder_content", { p_type: "section", p_ids: ids });
    return error ? dbFailure(error) : done(null);
  });
}

// ---------- Booking requests ----------

export async function updateBooking(id: string, changes: { status?: BookingStatus; admin_notes?: string }): Promise<Result> {
  return asAdmin(async ({ client }) => {
    const patch: Record<string, string> = {};
    if (changes?.status !== undefined) {
      if (!bookingStatuses.includes(changes.status)) return fail("invalid");
      patch.status = changes.status;
    }
    if (typeof changes?.admin_notes === "string") patch.admin_notes = changes.admin_notes.trim().slice(0, 4000);
    if (!isUuid(id) || Object.keys(patch).length === 0) return fail("invalid");
    const { data, error } = await client.from("booking_requests").update(patch).eq("id", id).select("id").maybeSingle();
    if (error) return dbFailure(error);
    return data ? done(null) : fail("not_found");
  });
}

export async function deleteBooking(id: string): Promise<Result> {
  return asAdmin(async ({ client }) => {
    if (!isUuid(id)) return fail("invalid");
    const { error } = await client.from("booking_requests").delete().eq("id", id);
    return error ? dbFailure(error) : done(null);
  });
}

/** Suggests an address for a new item from its English (or any Latin) name. */
export async function suggestSlug(value: string): Promise<string> {
  return latinSlug(String(value).slice(0, 300));
}
