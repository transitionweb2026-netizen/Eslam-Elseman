import { colorProblem, isHexColor } from "./colors";
import { emptyValue, isFieldActive, storedKeys, type Field, type Fields } from "./fields";
import { isHttpUrl, isSafeHref } from "./links";
import { sanitizeRichText } from "./rich-text";
import { isArabicSlug, isLatinSlug } from "./slug";
import type { FieldErrorCode } from "@/lib/admin/errors";
import { parseYouTube } from "@/lib/video";

/**
 * Cleans and checks values against their field definitions. The form runs it for
 * immediate feedback; the server action runs the same code again and only stores
 * what comes out of it. Unknown keys are dropped.
 */

export type FieldProblems = Record<string, FieldErrorCode>;
export type Values = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

const isObject = (value: unknown): value is Values => typeof value === "object" && value !== null && !Array.isArray(value);
const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/ {2,}/g, " ").trim();
const paragraphs = (value: string) =>
  value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const formats: Record<string, (value: string) => FieldErrorCode | null> = {
  slug: (v) => (isLatinSlug(v) ? null : "slug"),
  slug_ar: (v) => (isArabicSlug(v) ? null : "slug_ar"),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : "email"),
  phone: (v) => (/^\+?[\d\s()-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 5 ? null : "phone"),
  whatsapp: (v) => (/^[1-9]\d{7,14}$/.test(v) ? null : "whatsapp"),
  url: (v) => (isHttpUrl(v) ? null : "url"),
  duration: (v) => (/^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(v) ? null : "duration"),
  text: () => null,
};

/** The stored form of one value, or the problem with it. */
function check(field: Field, value: unknown): { value: unknown; problem?: FieldErrorCode; nested?: FieldProblems } {
  const empty = emptyValue(field);
  switch (field.kind) {
    case "text":
    case "plain": {
      if (value !== null && value !== undefined && typeof value !== "string") return { value: empty, problem: "invalid" };
      const clean = field.kind === "text" && field.long ? paragraphs(value ?? "") : oneLine(value ?? "");
      if (clean.length > field.max) return { value: clean, problem: "too_long" };
      const problem = field.kind === "plain" && clean ? formats[field.format ?? "text"](clean) : null;
      return problem ? { value: clean, problem } : { value: clean };
    }
    case "link": {
      const clean = typeof value === "string" ? value.trim() : "";
      return clean && (clean.length > 2000 || !isSafeHref(clean)) ? { value: clean, problem: "link" } : { value: clean };
    }
    case "lines":
    case "plain_lines": {
      const list = (Array.isArray(value) ? value : []).filter((v) => typeof v === "string").map(oneLine).filter(Boolean);
      if (list.length > field.max) return { value: list, problem: "too_many" };
      if (field.kind === "lines" && list.some((v) => v.length > field.itemMax)) return { value: list, problem: "too_long" };
      if (field.kind === "plain_lines" && list.some((v) => formats[field.format](v))) return { value: list, problem: field.format };
      return { value: list };
    }
    case "rich":
      try {
        return { value: sanitizeRichText(value) };
      } catch {
        return { value: null, problem: "too_long" };
      }
    case "image":
    case "file":
    case "ref":
      return value === null || value === undefined || value === "" ? { value: null } : isUuid(value) ? { value } : { value: null, problem: "invalid" };
    case "images":
    case "refs": {
      const list = [...new Set((Array.isArray(value) ? value : []).filter(isUuid))];
      return list.length > field.max ? { value: list, problem: "too_many" } : { value: list };
    }
    case "choices":
      return { value: field.options.map((option) => option.value).filter((v) => Array.isArray(value) && value.includes(v)) };
    case "toggle":
      return { value: typeof value === "boolean" ? value : field.initial };
    case "number": {
      if (value === null || value === undefined || value === "") return { value: null };
      const n = typeof value === "number" ? value : Number(value);
      const valid = Number.isFinite(n) && n >= field.min && n <= field.max && (field.decimal || Number.isInteger(n));
      return valid ? { value: n } : { value: null, problem: "number" };
    }
    case "date": {
      if (!value) return { value: null };
      const valid = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
      return valid && new Date(value as string).toISOString().startsWith(value as string) ? { value } : { value: null, problem: "date" };
    }
    case "color": {
      const clean = typeof value === "string" ? value.trim().toLowerCase() : "";
      return isHexColor(clean) ? { value: clean } : { value: field.initial, problem: "color" };
    }
    case "select":
      return field.options.some((option) => option.value === value) ? { value } : value ? { value: empty, problem: "invalid" } : { value: empty };
    case "list": {
      const entries = (Array.isArray(value) ? value : []).filter(isObject);
      if (entries.length > field.max) return { value: entries, problem: "too_many" };
      const nested: FieldProblems = {};
      const clean = entries.map((entry, i) => {
        const result = validateFields(field.fields, entry);
        for (const [key, problem] of Object.entries(result.problems)) nested[`${i}.${key}`] = problem;
        const id = typeof entry.id === "string" && /^[\w-]{1,64}$/.test(entry.id) ? entry.id : crypto.randomUUID();
        return { id, ...result.values };
      });
      return { value: clean, nested };
    }
  }
}

export const isEmpty = (value: unknown) =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

/**
 * Every stored key of the fields, cleaned. A draft needs its required texts in at
 * least one language; publishing needs both (missingForPublishing).
 */
export function validateFields(fields: Fields, input: Values): { values: Values; problems: FieldProblems } {
  const values: Values = {};
  const problems: FieldProblems = {};
  for (const [name, field] of Object.entries(fields)) {
    const keys = storedKeys(name, field);
    for (const key of keys) {
      const result = check(field, key in input ? input[key] : emptyValue(field));
      values[key] = result.value;
      if (result.problem) problems[key] = result.problem;
      for (const [path, problem] of Object.entries(result.nested ?? {})) problems[`${key}.${path}`] = problem;
    }
    if (field.required && isFieldActive(field, input) && keys.every((key) => isEmpty(values[key]))) problems[keys[0]] ??= "required";
  }
  return { values, problems };
}

/** Rules that involve more than one field. */
export function crossCheck(type: string, values: Values): FieldProblems {
  const problems: FieldProblems = {};
  // Only YouTube can be embedded from an address; other sites open in a new tab.
  const youtubeOnly = type === "testimonial" || (type === "video" && (values.source_type === "youtube" || values.source_type === "shorts"));
  if (youtubeOnly && typeof values.source_url === "string" && values.source_url && !parseYouTube(values.source_url)) problems.source_url = "video_url";
  if (type === "testimonial" && values.approval_status === "approved" && !values.approved_on) problems.approved_on = "approval_date";
  if (type === "settings") {
    for (const role of ["primary", "secondary"] as const) {
      const value = values[`color_${role}`];
      if (isHexColor(value) && colorProblem(role, value)) problems[`color_${role}`] = "contrast";
    }
    if (values.english_enabled === false && values.default_locale === "en") problems.english_enabled = "english_default";
  }
  return problems;
}

/** Stored keys that must be filled before an item can appear on the site. */
export function missingForPublishing(fields: Fields, values: Values, languages: readonly string[]): string[] {
  const missing: string[] = [];
  for (const [name, field] of Object.entries(fields)) {
    if (!isFieldActive(field, values)) continue;
    if (field.required) {
      const keys = field.localized ? languages.map((lang) => `${name}_${lang}`) : [name];
      missing.push(...keys.filter((key) => isEmpty(values[key])));
    }
    if (field.kind === "list" && Array.isArray(values[name])) {
      (values[name] as Values[]).forEach((entry, i) => {
        missing.push(...missingForPublishing(field.fields, entry, languages).map((key) => `${name}.${i}.${key}`));
      });
    }
  }
  return missing;
}
