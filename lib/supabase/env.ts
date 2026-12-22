/**
 * Supabase settings, all from environment variables (.env.example, docs/supabase-setup.md).
 * Only the two NEXT_PUBLIC_ values may reach the browser; both are public by design
 * and give no access beyond what Row Level Security allows.
 */
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until the project is connected: the site then shows its bundled content and the dashboard explains the setup. */
export const isSupabaseConfigured = /^https?:\/\/\S+$/.test(supabaseUrl) && supabasePublishableKey !== "";
