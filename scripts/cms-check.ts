/**
 * Checks a Supabase project the way a visitor would: with the publishable key only.
 * Run it after the setup (docs/supabase-setup.md, step 7) and after any change to
 * the database rules.
 *
 *   npm run cms:check
 *
 * It changes nothing. The write attempts are built to fail even if a rule were
 * missing (values the table constraints reject, an empty list to publish); only a
 * "permission denied" answer counts as a pass. The one exception is the upload
 * probe: if it were accepted, the script says which file to delete.
 */
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local (docs/supabase-setup.md, step 4).");
  process.exit(1);
}
const visitor = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let failed = 0;
const report = (ok: boolean, name: string, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${detail ? `  (${detail})` : ""}`);
};
const denied = (error: { code?: string } | null) => error?.code === "42501" || error?.code === "PGRST301";

console.log(`Checking ${url} as a visitor\n`);

// The public site
const { count, error: readError } = await visitor.from("published_content").select("entity_id", { count: "exact", head: true });
report(!readError && (count ?? 0) > 0, "visitors can read the published content", readError?.message ?? `${count} items; 0 means the seed has not run`);

const { data: files } = await visitor.from("media_assets").select("storage_path").limit(1);
const photo = files?.[0]?.storage_path;
const download = photo ? await fetch(`${url}/storage/v1/object/public/media/${photo}`) : null;
// An unread body keeps the shared connection busy and stalls the requests after it.
await download?.body?.cancel();
report(download?.status === 200, "published photos can be downloaded", photo ? `HTTP ${download?.status}` : "no published photo found");

// Private records
for (const table of ["booking_requests", "admin_users", "content_revisions", "media_references", "seed_log", "pages", "page_sections", "services", "articles", "testimonials"]) {
  const { data, error } = await visitor.from(table).select("*").limit(1);
  report(denied(error) || (!error && data.length === 0), `visitors cannot read ${table}`, error ? `refused: ${error.code}` : `${data.length} rows visible`);
}

// Writes
// Invalid on purpose (name too short, unknown language), so nothing could be stored either way.
const invalid = { p_name: "x", p_phone: "0", p_preferred_contact: "phone", p_preferred_time: "any", p_service_slug: null, p_service_label: "", p_message: "", p_locale: "xx", p_source_hash: "cms-check" };
const booking = await visitor.from("booking_requests").insert({ name: invalid.p_name, phone: invalid.p_phone, locale: invalid.p_locale });
report(denied(booking.error), "visitors cannot write booking requests directly", booking.error?.code ?? "accepted");
const submit = await visitor.rpc("submit_booking", invalid);
report(denied(submit.error), "visitors cannot call the booking function directly", submit.error?.code ?? "accepted");
const publish = await visitor.rpc("publish_content", { p_type: "service", p_ids: [] });
report(denied(publish.error), "visitors cannot publish", publish.error?.code ?? "accepted");

// Storage
const probe = `images/cms-check/${crypto.randomUUID()}.png`;
const png = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64"));
const upload = await visitor.storage.from("media").upload(probe, png, { contentType: "image/png", upsert: false });
report(Boolean(upload.error), "visitors cannot upload files", upload.error ? "refused" : `ACCEPTED: delete media/${probe} in Storage`);
const listing = await visitor.storage.from("media").list("images", { limit: 5 });
report(Boolean(listing.error) || (listing.data ?? []).length === 0, "visitors cannot list the files", listing.error ? "refused" : `${listing.data?.length} visible`);

// Accounts
const settings = (await (await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })).json().catch(() => ({}))) as { disable_signup?: boolean };
report(settings.disable_signup === true, "nobody can sign up (Authentication > Sign In / Providers > Allow new users to sign up: off)", `disable_signup = ${settings.disable_signup}`);

console.log(failed ? `\n${failed} check(s) failed. Do not publish the website until they pass.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
