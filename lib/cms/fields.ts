import type { Localized } from "@/content/types";
import type { Picture } from "@/lib/images";

/**
 * Field definitions. One definition drives the admin form, the server-side
 * validation and the shape the website components receive.
 *
 * A localized field called `title` is stored as two independent values,
 * `title_ar` and `title_en`; saving one language never touches the other.
 */

/** Anything another item can point at. */
export type RefType = "service" | "specialty" | "video" | "video_category" | "article" | "article_category";

type Common = {
  label: Localized;
  help?: Localized;
  required?: boolean;
  /** Show the field only when another field has one of these values. */
  when?: { field: string; is: readonly (string | boolean)[] };
  /** Half-width on wide screens. */
  half?: boolean;
};

export type TextField = Common & { kind: "text"; localized: true; max: number; long?: boolean; highlight?: boolean };
export type PlainField = Common & { kind: "plain"; localized: false; max: number; format?: PlainFormat };
export type PlainFormat = "slug" | "slug_ar" | "email" | "phone" | "whatsapp" | "url" | "duration" | "text";
export type LinesField = Common & { kind: "lines"; localized: true; max: number; itemMax: number };
export type PlainLinesField = Common & { kind: "plain_lines"; localized: false; max: number; format: "phone" };
export type RichField = Common & { kind: "rich"; localized: true };
export type ImageField = Common & { kind: "image"; localized: false; shape?: "wide" | "portrait" | "square" };
export type FileField = Common & { kind: "file"; localized: false; accept: "video" };
export type ImagesField = Common & { kind: "images"; localized: false; max: number };
export type LinkField = Common & { kind: "link"; localized: false };
export type ToggleField = Common & { kind: "toggle"; localized: false; initial: boolean };
export type SelectField<V extends string = string> = Common & {
  kind: "select";
  localized: false;
  options: readonly { value: V; label: Localized }[];
};
export type ChoicesField = Common & { kind: "choices"; localized: false; options: readonly { value: string; label: Localized }[] };
export type NumberField = Common & { kind: "number"; localized: false; min: number; max: number; decimal?: boolean };
export type DateField = Common & { kind: "date"; localized: false };
export type ColorField = Common & { kind: "color"; localized: false; initial: string };
export type RefField = Common & { kind: "ref"; localized: false; to: RefType };
export type RefsField = Common & { kind: "refs"; localized: false; to: RefType; max: number };
export type ListField<F extends Fields = Fields> = Common & {
  kind: "list";
  localized: false;
  fields: F;
  max: number;
  /** Name of one entry, e.g. "step". */
  item: Localized;
};

export type Field =
  | TextField
  | PlainField
  | LinesField
  | PlainLinesField
  | RichField
  | ImageField
  | FileField
  | ImagesField
  | LinkField
  | ToggleField
  | SelectField
  | ChoicesField
  | NumberField
  | DateField
  | ColorField
  | RefField
  | RefsField
  | ListField;

export type Fields = { readonly [name: string]: Field };

type Options = Partial<Omit<Common, "label">>;
const l = (ar: string, en: string): Localized => ({ ar, en });

/** One line of text in both languages. */
export const text = (ar: string, en: string, options: Options & { max?: number; highlight?: boolean } = {}): TextField => ({
  kind: "text", localized: true, label: l(ar, en), max: 200, ...options,
});
/** A paragraph in both languages. */
/**
 * For long writing that should never have to be shortened, such as an article summary.
 * The dashboard shows no counter; the ceiling only stops abuse.
 */
export const NO_LIMIT = 100_000;

export const area = (ar: string, en: string, options: Options & { max?: number; highlight?: boolean } = {}): TextField => ({
  kind: "text", localized: true, label: l(ar, en), long: true, max: 1200, ...options,
});
/** A display title; words between *asterisks* are highlighted. */
export const title = (ar: string, en: string, options: Options = {}): TextField => ({
  kind: "text", localized: true, label: l(ar, en), max: 200, highlight: true, ...options,
});
export const plain = (ar: string, en: string, options: Options & { max?: number; format?: PlainFormat } = {}): PlainField => ({
  kind: "plain", localized: false, label: l(ar, en), max: 300, ...options,
});
/** A short list of lines in both languages. */
export const lines = (ar: string, en: string, options: Options & { max?: number; itemMax?: number } = {}): LinesField => ({
  kind: "lines", localized: true, label: l(ar, en), max: 20, itemMax: 400, ...options,
});
export const phones = (ar: string, en: string, options: Options = {}): PlainLinesField => ({
  kind: "plain_lines", localized: false, label: l(ar, en), max: 5, format: "phone", ...options,
});
export const rich = (ar: string, en: string, options: Options = {}): RichField => ({
  kind: "rich", localized: true, label: l(ar, en), ...options,
});
export const image = (ar: string, en: string, options: Options & { shape?: ImageField["shape"] } = {}): ImageField => ({
  kind: "image", localized: false, label: l(ar, en), ...options,
});
export const videoFile = (ar: string, en: string, options: Options = {}): FileField => ({
  kind: "file", localized: false, accept: "video", label: l(ar, en), ...options,
});
export const images = (ar: string, en: string, options: Options & { max?: number } = {}): ImagesField => ({
  kind: "images", localized: false, label: l(ar, en), max: 24, ...options,
});
export const link = (ar: string, en: string, options: Options = {}): LinkField => ({
  kind: "link", localized: false, label: l(ar, en), ...options,
});
export const toggle = (ar: string, en: string, options: Options & { initial?: boolean } = {}): ToggleField => ({
  kind: "toggle", localized: false, label: l(ar, en), initial: true, ...options,
});
export const select = <const V extends string>(
  ar: string,
  en: string,
  options: readonly { value: V; label: Localized }[],
  more: Options = {},
): SelectField<V> => ({ kind: "select", localized: false, label: l(ar, en), options, ...more });
export const choices = (ar: string, en: string, options: ChoicesField["options"], more: Options = {}): ChoicesField => ({
  kind: "choices", localized: false, label: l(ar, en), options, ...more,
});
export const number = (ar: string, en: string, options: Options & { min?: number; max?: number; decimal?: boolean } = {}): NumberField => ({
  kind: "number", localized: false, label: l(ar, en), min: 0, max: 100000, ...options,
});
export const date = (ar: string, en: string, options: Options = {}): DateField => ({
  kind: "date", localized: false, label: l(ar, en), ...options,
});
export const color = (ar: string, en: string, initial: string, options: Options = {}): ColorField => ({
  kind: "color", localized: false, label: l(ar, en), initial, ...options,
});
export const ref = (ar: string, en: string, to: RefType, options: Options = {}): RefField => ({
  kind: "ref", localized: false, label: l(ar, en), to, ...options,
});
export const refs = (ar: string, en: string, to: RefType, options: Options & { max?: number } = {}): RefsField => ({
  kind: "refs", localized: false, label: l(ar, en), to, max: 24, ...options,
});
export const list = <const F extends Fields>(
  ar: string,
  en: string,
  item: Localized,
  fields: F,
  options: Options & { max?: number } = {},
): ListField<F> => ({ kind: "list", localized: false, label: l(ar, en), item, fields, max: 24, ...options });

/** What a component receives for a field, already resolved for one language. */
export type FieldValue<F> = F extends { kind: "text" | "plain" | "color" }
  ? string
  : F extends { kind: "lines" | "plain_lines" | "refs" | "choices" }
    ? string[]
    : F extends { kind: "image" }
      ? Picture | null
      : F extends { kind: "images" }
        ? Picture[]
        : F extends { kind: "link" | "ref" | "file" | "date" }
          ? string | null
          : F extends { kind: "toggle" }
            ? boolean
            : F extends { kind: "number" }
              ? number | null
              : F extends SelectField<infer V>
                ? V
                : F extends ListField<infer I>
                  ? ({ id: string } & FieldValues<I>)[]
                  : unknown;

export type FieldValues<F> = { -readonly [K in keyof F]: FieldValue<F[K]> };

/** Stored keys of a field: one, or one per language. */
export const storedKeys = (name: string, field: Field) => (field.localized ? [`${name}_ar`, `${name}_en`] : [name]);

/** Empty value of one stored key. */
export function emptyValue(field: Field): unknown {
  switch (field.kind) {
    case "text":
    case "plain":
    case "link":
      return "";
    case "lines":
    case "plain_lines":
    case "images":
    case "choices":
    case "refs":
    case "list":
      return [];
    case "toggle":
      return field.initial;
    case "color":
      return field.initial;
    case "select":
      return field.options[0].value;
    default:
      return null;
  }
}

export function emptyValues(fields: Fields): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const [name, field] of Object.entries(fields)) {
    for (const key of storedKeys(name, field)) values[key] = emptyValue(field);
  }
  return values;
}

/** Whether a conditional field applies to the current values. */
export const isFieldActive = (field: Field, values: Record<string, unknown>) =>
  !field.when || field.when.is.includes(values[field.when.field] as string | boolean);
