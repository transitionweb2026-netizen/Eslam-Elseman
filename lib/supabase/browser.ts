import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** The signed-in administrator in the browser; used only to upload files to Storage. */
export const createBrowserSupabase = () => createBrowserClient(supabaseUrl, supabasePublishableKey);
