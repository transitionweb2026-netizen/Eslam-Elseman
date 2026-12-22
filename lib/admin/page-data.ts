import "server-only";
import { notFound, redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isUuid } from "@/lib/cms/validate";
import { pages, type PageKey } from "@/lib/site";
import type { Row } from "./types";

export type PageRow = Row & { key: PageKey; label_ar: string; label_en: string };

/** A page by its key; an id (as used in the history) redirects to the key. */
export async function getPage(client: SupabaseClient, key: string, rest = ""): Promise<PageRow> {
  const byId = isUuid(key);
  if (!byId && !pages.includes(key as PageKey)) notFound();
  const { data, error } = await client.from("pages").select("*").eq(byId ? "id" : "key", key).maybeSingle<PageRow>();
  if (error) throw new Error(`Supabase: ${error.message}`);
  if (!data) notFound();
  if (byId) redirect(`/admin/pages/${data.key}${rest}`);
  return data;
}
