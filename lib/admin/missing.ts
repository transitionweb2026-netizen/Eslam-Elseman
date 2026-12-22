import { entityFields, type ContentType } from "@/lib/cms/entities";
import type { Field, Fields } from "@/lib/cms/fields";
import { isSectionType, sectionDefinition } from "@/lib/cms/sections";
import type { Lang } from "./i18n";

const languageNames = { ar: { ar: "بالعربية", en: "in Arabic" }, en: { ar: "بالإنجليزية", en: "in English" } };

/** "steps.2.title_en" -> "الخطوات 3: العنوان بالإنجليزية" */
function describe(fields: Fields, key: string, lang: Lang): string {
  const [name, index, ...rest] = key.split(".");
  if (index !== undefined) {
    const field = fields[name];
    if (field?.kind !== "list") return key;
    return `${field.label[lang]} ${Number(index) + 1}: ${describe(field.fields, rest.join("."), lang)}`;
  }
  const direct: Field | undefined = fields[name];
  if (direct) return direct.label[lang];
  const localized = /^(.*)_(ar|en)$/.exec(name);
  const field = localized ? fields[localized[1]] : undefined;
  return field && localized ? `${field.label[lang]} ${languageNames[localized[2] as Lang][lang]}` : key;
}

/** Names of the fields that stop an item from being published. */
export function describeMissing(type: ContentType, missing: string[], lang: Lang, sections: { id: string; type: string }[] = []): string[] {
  return missing.map((key) => {
    const [sectionId, sectionKey] = key.split(":");
    if (sectionKey === undefined) return describe(entityFields(type), key, lang);
    const section = sections.find((entry) => entry.id === sectionId);
    if (!section || !isSectionType(section.type)) return sectionKey;
    const definition = sectionDefinition(section.type);
    return `${definition.label[lang]} — ${describe(definition.fields, sectionKey, lang)}`;
  });
}
