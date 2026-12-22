"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { hasLocale } from "@/content/types";
import { getPublishedSite } from "@/lib/cms/source";
import { createSecretClient } from "@/lib/supabase/server";
import { parseBooking } from "./validate";

export type BookingResult = { ok: true } | { ok: false; reason: "invalid" | "limited" | "failed" };

/** People need a few seconds to fill in the form; scripts do not. */
const MIN_FILL_MS = 2500;

/**
 * Saves a booking request. Called from the public form, so nothing it receives is
 * trusted: the values are checked again here, and the database applies its own
 * constraints and rate limits (submit_booking). Requests are never logged.
 */
export async function submitBooking(locale: string, raw: Record<string, unknown>): Promise<BookingResult> {
  if (!hasLocale(locale) || typeof raw !== "object" || raw === null) return { ok: false, reason: "invalid" };

  // A filled hidden field or an instant submit is a bot: answer as if it worked, and save nothing.
  if ((typeof raw.website === "string" && raw.website !== "") || !(Number(raw.elapsed) >= MIN_FILL_MS)) return { ok: true };

  const { value, errors } = parseBooking(raw);
  if (errors.name || errors.phone) return { ok: false, reason: "invalid" };

  const site = await getPublishedSite(locale);
  if (!site.settings.booking.enabled || !site.settings.booking.save) return { ok: false, reason: "failed" };
  const service = site.services.find((item) => item.id === value.service);
  const label = service?.name ?? (value.service === "other" ? site.t.form.other : site.t.form.general);

  const client = createSecretClient();
  if (!client) return { ok: false, reason: "failed" };

  const { error } = await client.rpc("submit_booking", {
    p_name: value.name,
    p_phone: value.phone,
    p_preferred_contact: value.contact,
    p_preferred_time: value.time,
    p_service_slug: service?.id ?? "",
    p_service_label: label.slice(0, 200),
    p_message: value.notes,
    p_locale: locale,
    p_source_hash: await sourceHash(),
  });
  if (!error) return { ok: true };
  return { ok: false, reason: error.message.includes("rate_limited") ? "limited" : "failed" };
}

/** Identifies a sender for rate limiting without storing the address itself. */
async function sourceHash(): Promise<string> {
  const list = await headers();
  // The hosting platform sets these; the last forwarded address is the one it added itself.
  const address = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHmac("sha256", `booking:${secret}`).update(address).digest("hex").slice(0, 32);
}
