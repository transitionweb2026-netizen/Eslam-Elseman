import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "./env";

/** Acts as the signed-in user (or as an anonymous visitor). Row Level Security applies. */
export async function createSessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Server components cannot write cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/**
 * An anonymous visitor without cookies, usable inside cached functions. Its requests
 * skip Next's own fetch cache, which survives rebuilds and could bring back old
 * content: what is cached, and for how long, is decided only in lib/cms/source.ts.
 */
export function createPublicClient() {
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

/**
 * Bypasses Row Level Security. Server only, and used for one thing on the website:
 * calling submit_booking(). Returns null while the key is not configured.
 */
export function createSecretClient() {
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!isSupabaseConfigured || !secret) return null;
  return createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
