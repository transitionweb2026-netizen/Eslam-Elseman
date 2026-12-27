/**
 * The rules that run before anything reaches the database or the page: field
 * validation, article text cleaning, links, colours, booking input and the
 * translation of stored content into the website. Plain functions, no database.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseBooking, normalizePhone } from "@/lib/booking/validate";
import { entityFields } from "@/lib/cms/entities";
import { colorProblem, defaultColors } from "@/lib/cms/colors";
import { isSafeHref, localizeHref } from "@/lib/cms/links";
import { plainText, sanitizeRichText } from "@/lib/cms/rich-text";
import { buildSeed, bundledSource } from "@/lib/cms/seed";
import { resolveSite } from "@/lib/cms/site";
import { arabicSlug, isLatinSlug, latinSlug } from "@/lib/cms/slug";
import { crossCheck, missingForPublishing, validateFields } from "@/lib/cms/validate";
import { summarize, toParagraphs } from "@/lib/text";

describe("field validation", () => {
  const service = entityFields("service");

  test("a draft needs its name in one language; publishing needs both", () => {
    assert.deepEqual(validateFields(service, { name_ar: "", name_en: "" }).problems.name_ar, "required");
    const { values, problems } = validateFields(service, { name_ar: "استئصال", slug: "x", specialty_id: null });
    assert.equal(problems.name_ar, undefined);
    assert.ok(missingForPublishing(service, values, ["ar", "en"]).includes("name_en"));
  });

  test("addresses, slugs and lengths are checked", () => {
    const { problems } = validateFields(service, { name_ar: "x", slug: "Not A Slug", cta_href: "javascript:alert(1)", summary_ar: "x".repeat(501) });
    assert.ok(problems.slug);
    assert.ok(problems.cta_href);
    assert.ok(problems.summary_ar);
  });

  test("an article summary of any length is accepted, with its paragraphs", () => {
    const summary = `${"فقرة أولى طويلة جداً ".repeat(300)}\n\n${"Second paragraph ".repeat(300)}`;
    const { values, problems } = validateFields(entityFields("article"), { title_ar: "مقال", excerpt_ar: summary });
    assert.equal(problems.excerpt_ar, undefined);
    assert.equal(toParagraphs(values.excerpt_ar as string).length, 2);
  });

  test("long text is shortened at a word for search results", () => {
    const short = summarize(`${"كلمة ".repeat(80)}نهاية`);
    assert.ok(short.length <= 160 && short.endsWith("…") && !short.includes("  "));
    assert.equal(summarize("Short summary.\n\nSecond line."), "Short summary. Second line.");
  });

  test("values of unknown keys never pass through", () => {
    const { values } = validateFields(service, { name_ar: "x", status: "published", published_version: 9, is_admin: true });
    assert.equal("status" in values || "published_version" in values || "is_admin" in values, false);
  });

  test("a testimonial approved without a date is refused", () => {
    assert.equal(crossCheck("testimonial", { approval_status: "approved", approved_on: null }).approved_on, "approval_date");
    assert.deepEqual(crossCheck("testimonial", { approval_status: "approved", approved_on: "2026-12-01" }), {});
  });

  test("brand colours too pale for dark text are refused", () => {
    assert.equal(colorProblem("primary", defaultColors.primary), null);
    assert.equal(colorProblem("secondary", defaultColors.secondary), null);
    assert.equal(colorProblem("primary", "#333333"), "contrast");
    assert.equal(crossCheck("settings", { color_primary: "#222222" }).color_primary, "contrast");
  });

  test("English cannot be the default language while it is switched off", () => {
    assert.equal(crossCheck("settings", { english_enabled: false, default_locale: "en" }).english_enabled, "english_default");
  });

  test("video addresses that cannot be embedded are refused", () => {
    assert.equal(crossCheck("video", { source_type: "youtube", source_url: "https://example.com/v.mp4" }).source_url, "video_url");
    assert.deepEqual(crossCheck("video", { source_type: "youtube", source_url: "https://youtu.be/dQw4w9WgXcQ" }), {});
  });
});

describe("article text", () => {
  test("only known nodes, marks and safe links survive", () => {
    const doc = sanitizeRichText({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "hi", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "bold" }] }] },
        { type: "script", content: [{ type: "text", text: "alert(1)" }] },
        { type: "paragraph", attrs: { onclick: "x", style: "color:red" }, content: [{ type: "text", text: "ok", marks: [{ type: "link", attrs: { href: "https://example.com", target: "_self" } }] }] },
        { type: "mediaImage", attrs: { id: "not-a-uuid" } },
      ],
    });
    assert.ok(doc);
    const json = JSON.stringify(doc);
    assert.ok(!json.includes("javascript:") && !json.includes("script") && !json.includes("onclick") && !json.includes("style") && !json.includes("not-a-uuid"));
    assert.ok(json.includes('"bold"') && json.includes("https://example.com"));
    assert.match(plainText(doc), /hi\s*ok/);
  });

  test("anything that is not a document is refused", () => {
    assert.equal(sanitizeRichText("<p>html</p>"), null);
    assert.equal(sanitizeRichText({ type: "paragraph" }), null);
  });
});

describe("links and addresses", () => {
  test("safe links only", () => {
    for (const ok of ["/contact#booking", "#faq", "https://wa.me/201000000000", "mailto:a@b.co", "tel:+201000000000"]) assert.ok(isSafeHref(ok), ok);
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.example", "/\\evil", "java\tscript:x", "http://localhost"]) assert.ok(!isSafeHref(bad), bad);
  });
  test("links are stored without a language and shown with one", () => {
    assert.equal(localizeHref("/contact#booking", "en"), "/en/contact#booking");
    assert.equal(localizeHref("/", "ar"), "/ar");
    assert.equal(localizeHref("/ar/about", "en"), "/ar/about");
    assert.equal(localizeHref("javascript:x", "en"), null);
  });
  test("slugs", () => {
    assert.equal(latinSlug("Laparoscopic Hernia Repair!"), "laparoscopic-hernia-repair");
    assert.ok(isLatinSlug("a-b-1") && !isLatinSlug("a--b") && !isLatinSlug("A"));
    assert.equal(arabicSlug("  حصوات المرارة: متى؟ "), "حصوات-المرارة-متى");
  });
});

describe("booking input", () => {
  test("phone numbers: Arabic digits, spaces and country codes", () => {
    assert.equal(normalizePhone("٠١٠ ١٢٣٤ ٥٦٧٨"), "01012345678");
    assert.equal(normalizePhone("+20 100-123 4567"), "+201001234567");
    assert.equal(normalizePhone("call me"), null);
    assert.equal(normalizePhone("123"), null);
  });
  test("unknown choices fall back, text is trimmed and limited", () => {
    const { value, errors } = parseBooking({ name: " \u202eأحمد\u0000 ", phone: "01012345678", contact: "fax", time: "night", notes: "x".repeat(5000) });
    assert.deepEqual(errors, {});
    assert.equal(value.name, "أحمد");
    assert.equal(value.contact, "whatsapp");
    assert.equal(value.time, "any");
    assert.equal(value.notes.length, 2000);
    assert.ok(parseBooking({ name: "a", phone: "" }).errors.phone);
  });
});

describe("content into the website", () => {
  test("the import is deterministic", () => {
    assert.deepEqual(buildSeed().rows.service.map((row) => row.id), buildSeed().rows.service.map((row) => row.id));
  });

  test("an unpublished page leaves the menus and every link to it", () => {
    const source = bundledSource();
    const without = { ...source, records: source.records.filter((record) => !(record.entity_type === "page" && record.data.key === "about")) };
    const site = resolveSite(without, "en");
    const json = JSON.stringify({ nav: site.nav, pages: site.pages });
    assert.equal(site.pages.about, undefined);
    assert.ok(!json.includes('"/en/about"'), "a link to /en/about is left");
    assert.ok(JSON.stringify(resolveSite(source, "en").pages).includes('"/en/about"'), "the full site does link to /en/about");
  });

  test("both languages resolve, and the Arabic site is the default", () => {
    const ar = resolveSite(bundledSource(), "ar");
    const en = resolveSite(bundledSource(), "en");
    assert.equal(ar.settings.defaultLocale, "ar");
    assert.equal(Object.keys(ar.pages).length, 6);
    assert.equal(Object.keys(en.pages).length, 6);
    assert.notEqual(ar.pages.home?.label, en.pages.home?.label);
  });
});
