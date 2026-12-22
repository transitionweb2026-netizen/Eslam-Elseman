/** Checks shared by the booking form (browser) and its server action. */

export type BookingInput = {
  name: string;
  phone: string;
  contact: "whatsapp" | "phone";
  time: "any" | "morning" | "evening";
  /** Slug of a procedure, "general" or "other". */
  service: string;
  notes: string;
};
export type BookingErrors = Partial<Record<"name" | "phone", true>>;

/** Convert Arabic-Indic and Persian digits so phone validation accepts them. */
export const toLatinDigits = (value: string) =>
  value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/** "+20 100-123 4567" -> "+201001234567"; null when it is not a phone number. */
export function normalizePhone(value: string): string | null {
  const latin = toLatinDigits(value).trim();
  if (!/^[+\d][\d\s().-]*$/.test(latin)) return null;
  const phone = (latin.startsWith("+") ? "+" : "") + latin.replace(/\D/g, "");
  return /^\+?\d{8,15}$/.test(phone) ? phone : null;
}

const line = (value: unknown, max: number) =>
  (typeof value === "string" ? value : "")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
const paragraph = (value: unknown, max: number) =>
  (typeof value === "string" ? value : "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ")
    .trim()
    .slice(0, max);

export function parseBooking(raw: Record<string, unknown>): { value: BookingInput; errors: BookingErrors } {
  const name = line(raw.name, 120);
  const phone = normalizePhone(typeof raw.phone === "string" ? raw.phone.slice(0, 40) : "");
  const errors: BookingErrors = {};
  if (name.length < 2) errors.name = true;
  if (!phone) errors.phone = true;
  return {
    errors,
    value: {
      name,
      phone: phone ?? "",
      contact: raw.contact === "phone" ? "phone" : "whatsapp",
      time: raw.time === "morning" || raw.time === "evening" ? raw.time : "any",
      service: line(raw.service, 80) || "general",
      notes: paragraph(raw.notes, 2000),
    },
  };
}
