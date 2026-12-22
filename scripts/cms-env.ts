import { existsSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Connects a setup script with the secret key from .env.local. Never used by the website. */
export function connect(): SupabaseClient {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const missing = [!url && "NEXT_PUBLIC_SUPABASE_URL", !secret && "SUPABASE_SECRET_KEY"].filter(Boolean);
  if (missing.length) {
    console.error(`Missing in .env.local: ${missing.join(", ")}\nSee docs/supabase-setup.md for where to find each value.`);
    process.exit(1);
  }
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function stop(message: string): never {
  console.error(`\nStopped: ${message}`);
  process.exit(1);
}
