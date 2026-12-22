import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Fields, RefType } from "@/lib/cms/fields";
import { getMediaIn, getOptions } from "./data";

const refTypes = (fields: Fields): RefType[] =>
  Object.values(fields).flatMap((field) => (field.kind === "ref" || field.kind === "refs" ? [field.to] : field.kind === "list" ? refTypes(field.fields) : []));

/** What an editor needs besides the values: names for its references and its media files. */
export async function getEditorData(client: SupabaseClient, fields: Fields, values: unknown) {
  const [options, media] = await Promise.all([getOptions(client, refTypes(fields)), getMediaIn(client, values)]);
  return { options, media };
}
