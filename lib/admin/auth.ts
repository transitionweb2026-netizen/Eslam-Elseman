import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

export type Admin = { id: string; email: string; name: string; role: "owner" | "editor" };
export type AdminSession = { admin: Admin; client: SupabaseClient };

/**
 * The signed-in administrator, or null. Two independent checks on every request:
 * the Auth server confirms the session is still valid, and the database confirms
 * that this user is an active administrator. The returned client acts as that
 * user, so Row Level Security applies to everything done with it.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  if (!isSupabaseConfigured) return null;
  // Personal and different on every request: never part of a prerender, where the
  // Auth library's clock reads are refused.
  await connection();
  const client = await createSessionClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const { data: row } = await client
    .rpc("current_admin")
    .maybeSingle<{ user_id: string; email: string; display_name: string; role: Admin["role"] }>();
  if (!row || row.user_id !== data.user.id) return null;
  return { client, admin: { id: row.user_id, email: row.email, name: row.display_name || row.email, role: row.role } };
});

/** For dashboard pages: everyone else goes to the sign-in page. */
export async function requireAdmin(): Promise<AdminSession> {
  return (await getAdminSession()) ?? redirect("/admin/login");
}
