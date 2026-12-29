import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { entities, entityFields, tables, type ContentType } from "@/lib/cms/entities";
import { latinSlug } from "@/lib/cms/slug";
import type { Values } from "@/lib/cms/validate";

/**
 * Addresses ("slug": /ar/services/<slug>) are never typed by hand. An item gets one
 * from its English name, or a short code such as "service-3f9a" while it has none;
 * the code becomes a real address as soon as there is an English name, as long as
 * the item has never been published (after that, its links are kept).
 */

export const hasAddress = (type: ContentType) => "slug" in entityFields(type);

const prefix = (type: ContentType) => latinSlug(type);
const placeholder = (type: ContentType) => `${prefix(type)}-${crypto.randomUUID().slice(0, 4)}`;
export const isPlaceholderAddress = (type: ContentType, slug: unknown) =>
  typeof slug === "string" && new RegExp(`^${prefix(type)}-[0-9a-f]{4}$`).test(slug);

const fromName = (type: ContentType, values: Values) => latinSlug(String(values[`${entities[type].labelField}_en`] ?? ""));

/** `base`, or `base-2`, `base-3`… when another item already has it. */
export async function freeAddress(client: SupabaseClient, type: ContentType, base: string, ownId?: string): Promise<string> {
  // Addresses are lowercase, so ilike finds the same rows as like.
  const { data, error } = await client.from(tables[type]).select("id, slug").ilike("slug", `${base}%`);
  // Unable to look: a random ending is almost surely free (the database still refuses a duplicate).
  if (error) return `${base.slice(0, 74)}-${crypto.randomUUID().slice(0, 4)}`;
  const taken = new Set((data ?? []).filter((row) => row.id !== ownId).map((row) => row.slug as string));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) {
    const next = `${base.slice(0, 74).replace(/-+$/, "")}-${n}`;
    if (!taken.has(next)) return next;
  }
}

/** Address of a new item: the one it was given (made free), else from its English name, else a code. */
export async function newAddress(client: SupabaseClient, type: ContentType, values: Values): Promise<string> {
  const base = (typeof values.slug === "string" && values.slug) || fromName(type, values);
  return base ? freeAddress(client, type, base) : placeholder(type);
}

/**
 * Address of a saved item. Emptying the field keeps the address it has; a code is
 * replaced by the English name while the item has never been published.
 */
export async function savedAddress(client: SupabaseClient, type: ContentType, row: Values, values: Values): Promise<string> {
  const current = String(row.slug ?? "");
  const wanted = typeof values.slug === "string" ? values.slug : "";
  if (wanted && wanted !== current) return freeAddress(client, type, wanted, String(row.id));
  const name = fromName(type, values);
  if (row.published_version == null && isPlaceholderAddress(type, current) && name) return freeAddress(client, type, name, String(row.id));
  return current;
}
