"use client";

import { ChevronDown, ImagePlus, Plus, Trash2, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { fieldErrors } from "@/lib/admin/errors";
import { formatSize } from "@/lib/admin/i18n";
import type { AdminMedia, MediaCategory } from "@/lib/admin/types";
import { contrast } from "@/lib/cms/colors";
import { emptyValues, isFieldActive, type Field, type Fields, type ListField, type RefType } from "@/lib/cms/fields";
import type { RichDocument } from "@/lib/cms/rich-text";
import { isEmpty, type Values } from "@/lib/cms/validate";
import { cn } from "@/lib/cn";
import { MediaPicker } from "../media/picker";
import { MediaThumb } from "../media/thumb";
import { useAdmin } from "../provider";
import { SortableList } from "../sortable";
import { useForm } from "./context";
import { LinkInput } from "./link-input";

/** The article editor is large, so only pages that need it load it. */
const RichEditor = dynamic(() => import("./rich-editor"), { ssr: false, loading: () => <div className="adm-skeleton h-72" /> });

type FormProps = {
  fields: Fields;
  values: Values;
  onChange: (key: string, value: unknown) => void;
  /** Position inside a list, e.g. "steps.0." */
  path?: string;
};

/** Draws the inputs for a set of fields, in the content language chosen in the tabs. */
export function FieldsForm({ fields, values, onChange, path = "" }: FormProps) {
  return (
    <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
      {Object.entries(fields).map(([name, field]) =>
        isFieldActive(field, values) ? (
          <div key={name} className={cn("min-w-0", !field.half && "sm:col-span-2")}>
            <FieldInput name={name} field={field} values={values} onChange={onChange} path={path} />
          </div>
        ) : null,
      )}
    </div>
  );
}

export const fieldId = (key: string) => `f-${key.replaceAll(".", "-")}`;

function FieldInput({ name, field, values, onChange, path }: { name: string; field: Field; values: Values; onChange: FormProps["onChange"]; path: string }) {
  const { tr, pick } = useAdmin();
  const { contentLang, problems } = useForm();
  const key = field.localized ? `${name}_${contentLang}` : name;
  const id = fieldId(path + key);
  const value = values[key];
  const set = (next: unknown) => onChange(key, next);
  const problem = problems[path + key];
  const otherMissing = field.localized && !isEmpty(value) && isEmpty(values[`${name}_${contentLang === "ar" ? "en" : "ar"}`]);
  const describedBy = [field.help && `${id}-help`, problem && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const aria = { id, "aria-describedby": describedBy, "aria-invalid": problem ? true : undefined };
  const contentDir = contentLang === "ar" ? ("rtl" as const) : ("ltr" as const);

  // A switch reads better beside its label than under it.
  if (field.kind === "toggle") {
    return (
      <div className="flex items-start gap-3.5">
        <Switch id={id} checked={value === true} onChange={set} labelledBy={`${id}-label`} describedBy={describedBy} />
        <div>
          <label id={`${id}-label`} htmlFor={id} className="cursor-pointer font-medium">
            {pick(field.label)}
          </label>
          {field.help && (
            <p id={`${id}-help`} className="text-sm text-stone">
              {pick(field.help)}
            </p>
          )}
          <Problem id={id} code={problem} />
        </div>
      </div>
    );
  }

  let control: ReactNode;
  let grouped = false;
  switch (field.kind) {
    case "text": {
      const text = String(value ?? "");
      const props = { ...aria, value: text, dir: contentDir, lang: contentLang, onChange: (event: { target: { value: string } }) => set(event.target.value), className: "adm-input" };
      control = (
        <>
          {field.long ? <textarea rows={field.max > 1500 ? 8 : 3} {...props} /> : <input {...props} />}
          {text.length > field.max * 0.85 && (
            <p className={cn("mt-1 text-xs", text.length > field.max ? "font-semibold text-[#a3301a]" : "text-stone")}>
              {text.length} / {field.max}
            </p>
          )}
          {field.highlight && (
            <p className="mt-1 text-xs text-stone">{tr("ضع الكلمات بين *نجمتين* لتظهر بالتظليل الذهبي.", "Put words between *asterisks* to highlight them.")}</p>
          )}
        </>
      );
      break;
    }
    case "plain":
      control = (
        <input
          {...aria}
          value={String(value ?? "")}
          dir={field.format === "slug_ar" ? "rtl" : field.format && field.format !== "text" ? "ltr" : "auto"}
          inputMode={field.format === "whatsapp" || field.format === "phone" ? "tel" : field.format === "email" ? "email" : field.format === "url" ? "url" : undefined}
          onChange={(event) => set(event.target.value)}
          className="adm-input"
        />
      );
      break;
    case "number":
      control = (
        <input
          {...aria}
          type="number"
          dir="ltr"
          min={field.min}
          max={field.max}
          step={field.decimal ? "any" : 1}
          value={typeof value === "number" ? value : ""}
          onChange={(event) => set(event.target.value === "" ? null : event.target.valueAsNumber)}
          className="adm-input"
        />
      );
      break;
    case "date":
      control = <input {...aria} type="date" value={String(value ?? "")} onChange={(event) => set(event.target.value || null)} className="adm-input" />;
      break;
    case "color":
      control = <ColorInput aria={aria} value={String(value ?? "")} initial={field.initial} onChange={set} />;
      break;
    case "select":
      control = (
        <select {...aria} value={String(value ?? "")} onChange={(event) => set(event.target.value)} className="adm-input">
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {pick(option.label)}
            </option>
          ))}
        </select>
      );
      break;
    case "link":
      control = <LinkInput aria={aria} value={String(value ?? "")} onChange={set} />;
      break;
    case "ref":
      control = <RefInput aria={aria} to={field.to} value={value} onChange={set} />;
      break;
    case "choices": {
      grouped = true;
      const chosen = Array.isArray(value) ? value : [];
      control = (
        <div className="flex flex-wrap gap-2">
          {field.options.map((option) => (
            <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-2 border border-ink/20 bg-white px-3.5 has-checked:border-gold has-checked:bg-lemon-pale has-focus-visible:outline-2 has-focus-visible:outline-gold-deep">
              <input
                type="checkbox"
                checked={chosen.includes(option.value)}
                onChange={(event) => set(event.target.checked ? [...chosen, option.value] : chosen.filter((entry) => entry !== option.value))}
                className="size-4 accent-gold-deep"
              />
              {pick(option.label)}
            </label>
          ))}
        </div>
      );
      break;
    }
    case "lines":
    case "plain_lines":
      grouped = true;
      control = <LinesInput id={id} dir={field.kind === "lines" ? contentDir : "ltr"} value={value} max={field.max} onChange={set} label={pick(field.label)} />;
      break;
    case "refs":
      grouped = true;
      control = <RefsInput id={id} to={field.to} value={value} max={field.max} onChange={set} />;
      break;
    case "image":
    case "file":
      grouped = true;
      control = <MediaInput id={id} kind={field.kind === "file" ? "video" : "image"} shape={field.kind === "image" ? field.shape : "portrait"} value={value} onChange={set} />;
      break;
    case "images":
      grouped = true;
      control = <ImagesInput id={id} value={value} max={field.max} onChange={set} />;
      break;
    case "rich":
      grouped = true;
      control = <RichEditor key={contentLang} id={id} lang={contentLang} label={pick(field.label)} value={(value ?? null) as RichDocument | null} onChange={set} />;
      break;
    case "list":
      grouped = true;
      control = <ListInput id={id} field={field} value={value} onChange={set} path={`${path}${name}.`} />;
      break;
  }

  const label = (
    <>
      {pick(field.label)}
      {field.required && (
        <span className="text-gold-deep" title={tr("مطلوب للنشر", "Required for publishing")}>
          {" "}
          *
        </span>
      )}
      {otherMissing && (
        <span className="ms-2 text-xs font-normal text-[#a3301a]">
          {contentLang === "ar" ? tr("النص الإنجليزي ناقص", "English is missing") : tr("النص العربي ناقص", "Arabic is missing")}
        </span>
      )}
    </>
  );
  const footer = (
    <>
      {field.help && (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-stone">
          {pick(field.help)}
        </p>
      )}
      <Problem id={id} code={problem} />
    </>
  );
  return grouped ? (
    <fieldset aria-describedby={describedBy} className="min-w-0">
      <legend className="mb-1.5 font-medium">{label}</legend>
      {control}
      {footer}
    </fieldset>
  ) : (
    <>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {control}
      {footer}
    </>
  );
}

function Problem({ id, code }: { id: string; code: keyof typeof fieldErrors | undefined }) {
  const { pick } = useAdmin();
  return code ? (
    <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[#a3301a]">
      {pick(fieldErrors[code])}
    </p>
  ) : null;
}

type SwitchProps = { id?: string; checked: boolean; onChange: (value: boolean) => void; label?: string; labelledBy?: string; describedBy?: string; disabled?: boolean };
export function Switch({ id, checked, onChange, label, labelledBy, describedBy, disabled }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      className="adm-switch"
      onClick={() => onChange(!checked)}
    />
  );
}

type Aria = { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean };

function ColorInput({ aria, value, initial, onChange }: { aria: Aria; value: string; initial: string; onChange: (value: string) => void }) {
  const { tr } = useAdmin();
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  return (
    <div className="flex items-center gap-2.5">
      <input
        type="color"
        aria-label={tr("اختر من لوحة الألوان", "Pick a colour")}
        value={valid ? value : initial}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-14 cursor-pointer border border-ink/28 bg-white p-1"
      />
      <input {...aria} value={value} dir="ltr" maxLength={7} onChange={(event) => onChange(event.target.value.toLowerCase())} className="adm-input !w-32" />
      {valid && (
        <span className="px-3 py-2 text-sm font-semibold text-ink" style={{ backgroundColor: value }}>
          {contrast(value, "#15120d").toFixed(1)}:1
        </span>
      )}
      {value !== initial && (
        <button type="button" className="adm-btn adm-btn--plain adm-btn--sm" onClick={() => onChange(initial)}>
          {tr("اللون الأصلي", "Original")}
        </button>
      )}
    </div>
  );
}

function useOptionName(to: RefType) {
  const { lang, tr } = useAdmin();
  const { options } = useForm();
  const list = options[to] ?? [];
  const nameOf = (id: string) => {
    const option = list.find((entry) => entry.id === id);
    return option ? option[lang] || option.ar || option.en || tr("بدون اسم", "Untitled") : tr("عنصر محذوف", "Deleted item");
  };
  return { list, nameOf };
}

function RefInput({ aria, to, value, onChange }: { aria: Aria; to: RefType; value: unknown; onChange: (value: string | null) => void }) {
  const { tr } = useAdmin();
  const { list, nameOf } = useOptionName(to);
  const current = typeof value === "string" ? value : "";
  return (
    <select {...aria} value={current} onChange={(event) => onChange(event.target.value || null)} className="adm-input">
      <option value="">{tr("بدون", "None")}</option>
      {current && !list.some((option) => option.id === current) && <option value={current}>{nameOf(current)}</option>}
      {list.map((option) => (
        <option key={option.id} value={option.id}>
          {nameOf(option.id)}
        </option>
      ))}
    </select>
  );
}

const strings = (value: unknown) => (Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : []);

function RefsInput({ id, to, value, max, onChange }: { id: string; to: RefType; value: unknown; max: number; onChange: (value: string[]) => void }) {
  const { tr } = useAdmin();
  const { list, nameOf } = useOptionName(to);
  const chosen = strings(value);
  const rest = list.filter((option) => !chosen.includes(option.id));
  return (
    <>
      <SortableList items={chosen.map((entry) => ({ id: entry }))} onReorder={(items) => onChange(items.map((item) => item.id))} className="space-y-1.5">
        {(item, controls) => (
          <div className="flex items-center gap-2 border border-ink/12 bg-white px-2 py-1">
            {controls}
            <span className="grow">{nameOf(item.id)}</span>
            <button type="button" className="adm-icon adm-icon--danger" aria-label={tr(`إزالة ${nameOf(item.id)}`, `Remove ${nameOf(item.id)}`)} onClick={() => onChange(chosen.filter((entry) => entry !== item.id))}>
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </SortableList>
      {rest.length > 0 && chosen.length < max && (
        <select id={id} aria-label={tr("أضف عنصراً", "Add an item")} value="" onChange={(event) => event.target.value && onChange([...chosen, event.target.value])} className="adm-input mt-2">
          <option value="">{tr("+ أضف…", "+ Add…")}</option>
          {rest.map((option) => (
            <option key={option.id} value={option.id}>
              {nameOf(option.id)}
            </option>
          ))}
        </select>
      )}
    </>
  );
}

function LinesInput({ id, dir, value, max, onChange, label }: { id: string; dir: "rtl" | "ltr"; value: unknown; max: number; onChange: (value: string[]) => void; label: string }) {
  const { tr } = useAdmin();
  const list = strings(value);
  const items = list.map((text, index) => ({ id: String(index), text }));
  return (
    <>
      <SortableList items={items} onReorder={(next) => onChange(next.map((item) => item.text))} className="space-y-1.5">
        {(item, controls, index) => (
          <div className="flex items-center gap-1.5">
            {controls}
            <input
              id={index === 0 ? id : undefined}
              aria-label={`${label} ${index + 1}`}
              value={item.text}
              dir={dir}
              onChange={(event) => onChange(list.map((text, i) => (i === index ? event.target.value : text)))}
              className="adm-input"
            />
            <button type="button" className="adm-icon adm-icon--danger" aria-label={tr("احذف السطر", "Remove line")} onClick={() => onChange(list.filter((_, i) => i !== index))}>
              <Trash2 aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </SortableList>
      {list.length < max && (
        <button id={list.length ? undefined : id} type="button" className="adm-btn adm-btn--line adm-btn--sm mt-2" onClick={() => onChange([...list, ""])}>
          <Plus aria-hidden className="size-4" />
          {tr("أضف سطراً", "Add a line")}
        </button>
      )}
    </>
  );
}

const shapes = { wide: "aspect-[3/2] w-60", portrait: "aspect-[9/16] w-36", square: "aspect-square w-40" };

/** Suggests the matching category for files uploaded from a field. */
const categoryFor = (id: string): MediaCategory =>
  id.includes("cover") ? "cover" : id.includes("portrait") || id.includes("gallery") ? "doctor" : id.includes("logo") || id.includes("favicon") ? "brand" : "general";

function MediaInput({ id, kind, shape = "wide", value, onChange }: { id: string; kind: "image" | "video"; shape?: keyof typeof shapes; value: unknown; onChange: (value: string | null) => void }) {
  const { tr } = useAdmin();
  const { media: find, addMedia, contentLang } = useForm();
  const [open, setOpen] = useState(false);
  const media = find(value);
  const pick = (chosen: AdminMedia) => {
    addMedia(chosen);
    onChange(chosen.id);
    setOpen(false);
  };
  return (
    <div className="flex flex-wrap items-end gap-4">
      <button
        id={id}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={media ? tr("غيّر الملف", "Change the file") : kind === "video" ? tr("اختر فيديو", "Choose a video") : tr("اختر صورة", "Choose an image")}
        className={cn("relative flex max-w-full cursor-pointer items-center justify-center overflow-hidden border border-ink/20 bg-white hover:border-gold", shapes[shape])}
      >
        {media ? <MediaThumb media={media} sizes="240px" /> : <ImagePlus aria-hidden className="size-7 text-gold-deep" strokeWidth={1.6} />}
      </button>
      <div className="min-w-0 space-y-2 text-sm">
        {media ? (
          <>
            <p className="max-w-60 truncate" dir="auto">
              {media.title || media.file_name}
            </p>
            <p className="text-stone">
              {formatSize(media.size_bytes)}
              {media.width ? <span dir="ltr"> · {media.width}×{media.height}</span> : null}
            </p>
            {kind === "image" && !media[`alt_${contentLang}`] && (
              <p className="max-w-60 text-gold-deep">
                {contentLang === "ar" ? tr("بدون وصف بديل عربي. أضفه من مكتبة الوسائط.", "No Arabic alternative text. Add it in the media library.") : tr("بدون وصف بديل إنجليزي. أضفه من مكتبة الوسائط.", "No English alternative text. Add it in the media library.")}
              </p>
            )}
          </>
        ) : (
          <p className="text-stone">{value ? tr("الملف محذوف", "The file was deleted") : tr("لم يُختر ملف", "Nothing chosen")}</p>
        )}
        <div className="flex gap-2">
          <button type="button" className="adm-btn adm-btn--line adm-btn--sm" onClick={() => setOpen(true)}>
            {media ? tr("تغيير", "Change") : tr("اختر أو ارفع", "Choose or upload")}
          </button>
          {Boolean(value) && (
            <button type="button" className="adm-btn adm-btn--plain adm-btn--sm" onClick={() => onChange(null)}>
              {tr("إزالة", "Remove")}
            </button>
          )}
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} kind={kind} category={categoryFor(id)} selected={typeof value === "string" ? [value] : []} onPick={pick} />
    </div>
  );
}

function ImagesInput({ id, value, max, onChange }: { id: string; value: unknown; max: number; onChange: (value: string[]) => void }) {
  const { tr } = useAdmin();
  const { media: find, addMedia } = useForm();
  const [open, setOpen] = useState(false);
  const chosen = strings(value);
  return (
    <>
      <SortableList grid items={chosen.map((entry) => ({ id: entry }))} onReorder={(items) => onChange(items.map((item) => item.id))} className="flex flex-wrap gap-3">
        {(item, controls) => {
          const media = find(item.id);
          return (
            <div className="w-36 bg-white">
              <div className="relative aspect-square overflow-hidden bg-ink">{media && <MediaThumb media={media} sizes="160px" />}</div>
              <div className="flex items-center justify-between">
                {controls}
                <button type="button" className="adm-icon adm-icon--danger" aria-label={tr("إزالة الصورة", "Remove image")} onClick={() => onChange(chosen.filter((entry) => entry !== item.id))}>
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            </div>
          );
        }}
      </SortableList>
      <button id={id} type="button" disabled={chosen.length >= max} className="adm-btn adm-btn--line adm-btn--sm mt-3" onClick={() => setOpen(true)}>
        <ImagePlus aria-hidden className="size-4" />
        {tr("أضف صوراً", "Add images")}
      </button>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        kind="image"
        multiple
        category={categoryFor(id)}
        selected={chosen}
        onPick={(media) => {
          addMedia(media);
          onChange(chosen.includes(media.id) ? chosen.filter((entry) => entry !== media.id) : chosen.length < max ? [...chosen, media.id] : chosen);
        }}
      />
    </>
  );
}

type Entry = Values & { id: string };

function ListInput({ id, field, value, onChange, path }: { id: string; field: ListField; value: unknown; onChange: (value: Entry[]) => void; path: string }) {
  const { tr, pick, confirm, lang } = useAdmin();
  const { contentLang, problems } = useForm();
  const [open, setOpen] = useState<string[]>([]);
  const entries = (Array.isArray(value) ? value : []) as Entry[];
  const titleOf = (entry: Entry, index: number) => {
    for (const [name, inner] of Object.entries(field.fields)) {
      if (inner.kind !== "text") continue;
      const text = entry[`${name}_${contentLang}`] || entry[`${name}_${lang}`] || entry[`${name}_ar`];
      if (typeof text === "string" && text) return text.replaceAll("*", "");
    }
    return `${pick(field.item)} ${index + 1}`;
  };

  return (
    <>
      <SortableList items={entries} onReorder={onChange} className="space-y-2">
        {(entry, controls, index) => {
          const hasProblem = Object.keys(problems).some((key) => key.startsWith(`${path}${index}.`));
          const isOpen = open.includes(entry.id) || hasProblem;
          const title = titleOf(entry, index);
          return (
            <div className={cn("border bg-white", hasProblem ? "border-[#a3301a]" : "border-ink/15")}>
              <div className="flex items-center gap-1 ps-1">
                {controls}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen((list) => (list.includes(entry.id) ? list.filter((other) => other !== entry.id) : [...list, entry.id]))}
                  className="flex min-h-12 min-w-0 grow cursor-pointer items-center gap-2 text-start font-medium"
                >
                  <span className="num w-6 flex-none text-center text-sm text-gold-deep">{index + 1}</span>
                  <span className="min-w-0 grow truncate" dir="auto">
                    {title}
                  </span>
                  <ChevronDown aria-hidden className={cn("size-4 flex-none text-stone transition-transform", isOpen && "rotate-180")} />
                </button>
                <button
                  type="button"
                  className="adm-icon adm-icon--danger"
                  aria-label={tr(`احذف: ${title}`, `Delete: ${title}`)}
                  onClick={() =>
                    void confirm({ title: tr(`حذف «${title}»؟`, `Delete “${title}”?`), body: tr("يُحذف من المسودة، ولا يتغير الموقع قبل النشر.", "It is removed from the draft; the site does not change until you publish."), confirm: tr("احذف", "Delete"), danger: true }).then(
                      (yes) => yes && onChange(entries.filter((other) => other.id !== entry.id)),
                    )
                  }
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
              {isOpen && (
                <div className="border-t border-ink/10 p-4 sm:p-5">
                  <FieldsForm
                    fields={field.fields}
                    values={entry}
                    path={`${path}${index}.`}
                    onChange={(key, next) => onChange(entries.map((other) => (other.id === entry.id ? { ...other, [key]: next } : other)))}
                  />
                </div>
              )}
            </div>
          );
        }}
      </SortableList>
      {entries.length < field.max && (
        <button
          id={id}
          type="button"
          className="adm-btn adm-btn--line adm-btn--sm mt-2.5"
          onClick={() => {
            const entry = { id: crypto.randomUUID(), ...emptyValues(field.fields) };
            onChange([...entries, entry]);
            setOpen((list) => [...list, entry.id]);
          }}
        >
          <Plus aria-hidden className="size-4" />
          {tr(`أضف ${field.item.ar}`, `Add ${field.item.en.toLowerCase()}`)}
        </button>
      )}
    </>
  );
}
