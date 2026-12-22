import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { bundledSource, seedId } from "@/lib/cms/seed";
import { resolveSite } from "@/lib/cms/site";
import type { ContentRecord, ContentSource, MediaRow } from "@/lib/cms/records";
import { createDatabase, server, visitor, type Actor, type Database } from "./support/database";
import { seedDatabase } from "./support/seed";

/** Draft, publish, preview, order, history and media safeguards. */

let database: Database;
let admin: Actor;
type Row = Record<string, unknown>;

const service = seedId("service:thyroid");
const published = async (type: string, id: string) =>
  (await database.query<{ data: Row }>(visitor, "select data from public.published_content where entity_type = $1 and entity_id = $2", [type, id]))[0]?.data;
const working = async (table: string, id: string) => (await database.query<Row>(admin, `select * from public.${table} where id = $1`, [id]))[0];
const publish = (type: string, ...ids: string[]) => database.query(admin, "select public.publish_content($1, $2)", [type, ids]);

before(async () => {
  database = await createDatabase();
  await seedDatabase(database);
  admin = await database.createUser("owner@example.test", "owner");
});

describe("migration", () => {
  test("the database gives the same website as the bundled content", async () => {
    const records = await database.query<ContentRecord>(
      visitor,
      "select entity_type, entity_id, sort_order, data from public.published_content order by entity_type, sort_order, entity_id",
    );
    const bundled = bundledSource();
    // Same files on both sides: only the texts and structure are compared here.
    const media = bundled.media;
    const strip = (source: ContentSource) => JSON.parse(JSON.stringify({ ...resolveSite(source, "ar"), origin: "", settings: null })) as unknown;
    assert.deepEqual(strip({ origin: "published", records, media }), strip(bundled));
  });

  test("visitors can read every image that the pages use", async () => {
    const visible = await database.query<MediaRow>(visitor, "select id from public.media_assets");
    const { rows } = await database.db.query<{ media_id: string }>("select distinct media_id from public.media_references where scope = 'published'");
    assert.equal(visible.length, rows.length);
  });
});

describe("draft isolation", () => {
  test("a saved draft is invisible until it is published", async () => {
    const before = await published("service", service);
    await database.query(admin, "update public.services set name_ar = 'مسودة سرية' where id = $1", [service]);
    assert.deepEqual(await published("service", service), before);

    const draft = await working("services", service);
    assert.equal(draft.name_ar, "مسودة سرية");
    assert.notEqual(draft.version, draft.published_version);

    const preview = await database.query<{ data: Row }>(admin, "select data from public.content_snapshot where entity_id = $1", [service]);
    assert.equal(preview[0].data.name_ar, "مسودة سرية");

    await publish("service", service);
    assert.equal((await published("service", service))?.name_ar, "مسودة سرية");
    const after = await working("services", service);
    assert.equal(after.version, after.published_version);
  });

  test("saving one language leaves the other untouched", async () => {
    const english = (await working("services", service)).name_en;
    await database.query(admin, "update public.services set name_ar = 'اسم جديد' where id = $1", [service]);
    assert.equal((await working("services", service)).name_en, english);
  });

  test("a client cannot set the publishing columns itself", async () => {
    const [{ id }] = await database.query<{ id: string }>(
      admin,
      "insert into public.faqs (question_ar, status, published_version, version) values ('س', 'published', 1, 1) returning id",
    );
    assert.equal((await working("faqs", id)).status, "draft");
    await database.query(admin, "update public.faqs set status = 'published', published_version = 99, version = 99 where id = $1", [id]);
    const row = await working("faqs", id);
    assert.equal(row.status, "draft");
    assert.equal(row.published_version, null);
    assert.equal(await published("faq", id), undefined);
  });

  test("a save that changes nothing does not create a version", async () => {
    const { version } = await working("services", service);
    await database.query(admin, "update public.services set name_ar = name_ar where id = $1", [service]);
    assert.equal((await working("services", service)).version, version);
  });

  test("unpublishing and deleting remove the public copy", async () => {
    const video = seedId("video:surgery-day");
    await database.query(admin, "select public.unpublish_content('video', $1)", [[video]]);
    assert.equal(await published("video", video), undefined);
    assert.equal((await working("videos", video)).status, "draft");
    await publish("video", video);
    await database.query(admin, "delete from public.videos where id = $1", [video]);
    assert.equal(await published("video", video), undefined);
  });

  test("the home page and the single records cannot be unpublished", async () => {
    await assert.rejects(database.query(admin, "select public.unpublish_content('page', $1)", [[seedId("page:home")]]), /cannot_unpublish_home/);
    await assert.rejects(database.query(admin, "select public.unpublish_content('settings', $1)", [[seedId("settings:main")]]), /cannot_unpublish/);
  });

  test("publishing an item that is switched off takes it off the site", async () => {
    const faq = seedId("faq:general-5");
    await database.query(admin, "update public.faqs set is_enabled = false where id = $1", [faq]);
    assert.ok(await published("faq", faq));
    await publish("faq", faq);
    assert.equal(await published("faq", faq), undefined);
  });
});

describe("sections", () => {
  const page = seedId("page:home");
  const sections = async () => ((await published("page", page))?.sections ?? []) as { id: string; type: string }[];

  test("a section edit is an unpublished change of its page", async () => {
    const [{ id }] = await database.query<{ id: string }>(admin, "select id from public.page_sections where page_id = $1 and type = 'cta'", [page]);
    await database.query(admin, `update public.page_sections set data = data || '{"title_en": "Draft title"}' where id = $1`, [id]);
    const row = await working("pages", page);
    assert.notEqual(row.version, row.published_version);
    assert.ok(!JSON.stringify(await sections()).includes("Draft title"));
    await publish("page", page);
    assert.ok(JSON.stringify(await sections()).includes("Draft title"));
  });

  test("order and visibility follow the draft only after publishing", async () => {
    const before = (await sections()).map((s) => s.id);
    const next = [before[0], ...before.slice(1).reverse()];
    await database.query(admin, "select public.reorder_content('section', $1)", [next]);
    await database.query(admin, "update public.page_sections set is_visible = false where id = $1", [next[1]]);
    assert.deepEqual((await sections()).map((s) => s.id), before);
    await publish("page", page);
    assert.deepEqual((await sections()).map((s) => s.id), next.filter((id) => id !== next[1]));
  });

  test("a hidden section is not in the public data at all", async () => {
    const [{ n }] = await database.query<{ n: number }>(admin, "select count(*)::int as n from public.page_sections where page_id = $1", [page]);
    assert.equal((await sections()).length, n - 1);
  });
});

describe("order", () => {
  test("reordering services reaches visitors when published", async () => {
    const ids = (await database.query<{ id: string }>(admin, "select id from public.services order by sort_order")).map((row) => row.id);
    const next = [...ids].reverse();
    await database.query(admin, "select public.reorder_content('service', $1)", [next]);
    const order = async () =>
      (await database.query<{ entity_id: string }>(visitor, "select entity_id from public.published_content where entity_type = 'service' order by sort_order")).map((r) => r.entity_id);
    assert.deepEqual(await order(), ids);
    await publish("service", ...ids);
    assert.deepEqual(await order(), next);
  });
});

describe("testimonials", () => {
  const add = async (columns: string, values: string) =>
    (await database.query<{ id: string }>(admin, `insert into public.testimonials (kind, author_ar, quote_ar, ${columns}) values ('written', 'م', 'نص', ${values}) returning id`))[0].id;

  test("cannot be published without approval", async () => {
    for (const status of ["pending", "withdrawn"]) {
      const id = await add("approval_status", `'${status}'`);
      await assert.rejects(publish("testimonial", id), /testimonial_not_approved/);
      assert.equal(await published("testimonial", id), undefined);
    }
  });

  test("cannot be approved without a date", async () => {
    await assert.rejects(add("approval_status", "'approved'"), /testimonials_approval_needs_date/);
  });

  test("cannot be published while marked as demo content", async () => {
    const id = await add("approval_status, approved_on, is_demo", "'approved', '2026-12-01', true");
    await assert.rejects(publish("testimonial", id), /testimonial_not_approved/);
  });

  test("leave the site in the same save when the approval is withdrawn or the item is marked as demo", async () => {
    for (const change of ["approval_status = 'withdrawn'", "approval_status = 'pending'", "is_demo = true"]) {
      const id = await add("approval_status, approved_on", "'approved', '2026-12-01'");
      await publish("testimonial", id);
      await database.query(admin, `update public.testimonials set quote_ar = 'نص آخر' where id = $1`, [id]);
      assert.ok(await published("testimonial", id), "an ordinary edit keeps it published");
      await database.query(admin, `update public.testimonials set ${change} where id = $1`, [id]);
      assert.equal(await published("testimonial", id), undefined, change);
      const row = await working("testimonials", id);
      assert.deepEqual([row.status, row.published_version, row.published_at], ["draft", null, null]);
      const log = await database.query(admin, "select 1 from public.content_revisions where entity_id = $1 and action = 'unpublish'", [id]);
      assert.equal(log.length, 1);
    }
  });

  test("are published once approved, without the private consent note", async () => {
    const id = await add("approval_status, approved_on, consent_note", "'approved', '2026-12-01', 'folder 12'");
    await publish("testimonial", id);
    const data = await published("testimonial", id);
    assert.equal(data?.author_ar, "م");
    assert.ok(!JSON.stringify(data).includes("folder 12"));
  });
});

describe("history", () => {
  test("every change is recorded with its author and can be restored as a draft", async () => {
    const id = seedId("service:breast");
    const original = (await working("services", id)).summary_en;
    await database.query(admin, "update public.services set summary_en = 'Oops' where id = $1", [id]);
    const revisions = await database.query<{ id: string; action: string; actor_name: string; summary: string }>(
      admin,
      "select id, action, actor_name, snapshot ->> 'summary_en' as summary from public.content_revisions where entity_id = $1 order by created_at desc, version desc",
      [id],
    );
    assert.equal(revisions[0].actor_name, "owner@example.test");
    const earlier = revisions.find((entry) => entry.summary === original);
    assert.ok(earlier);
    await database.query(admin, "select public.restore_revision($1)", [earlier.id]);
    assert.equal((await working("services", id)).summary_en, original);
    assert.equal((await published("service", id))?.summary_en, original);
  });

  test("a deleted item can be brought back as a draft", async () => {
    const id = seedId("faq:general-1");
    await database.query(admin, "delete from public.faqs where id = $1", [id]);
    const [revision] = await database.query<{ id: string }>(admin, "select id from public.content_revisions where entity_id = $1 and action = 'delete'", [id]);
    await database.query(admin, "select public.restore_revision($1)", [revision.id]);
    assert.equal((await working("faqs", id)).status, "draft");
    assert.equal(await published("faq", id), undefined);
  });
});

describe("media safeguards", () => {
  const image = seedId("media:svc-breast");

  test("a file in use cannot be deleted without confirmation", async () => {
    await assert.rejects(database.query(admin, "select public.delete_media($1)", [image]), /media_in_use/);
    await assert.rejects(database.query(admin, "delete from public.media_assets where id = $1", [image]), /media_in_use/);
    const uses = await database.query<{ scope: string; source_type: string }>(admin, "select scope, source_type from public.media_references where media_id = $1", [image]);
    assert.deepEqual(new Set(uses.map((use) => `${use.scope}:${use.source_type}`)), new Set(["draft:service", "published:service"]));
  });

  test("references inside sections, lists and article texts count", async () => {
    const inSection = await database.query(admin, "select 1 from public.media_references where media_id = $1 and source_type = 'page'", [seedId("media:place-ward")]);
    assert.ok(inSection.length > 0);
    const article = seedId("article:gallstones");
    const photo = seedId("media:svc-pilonidal");
    await database.query(admin, "update public.articles set body_ar = $2 where id = $1", [
      article,
      JSON.stringify({ type: "doc", content: [{ type: "mediaImage", attrs: { mediaId: photo } }] }),
    ]);
    const inBody = await database.query(admin, "select 1 from public.media_references where media_id = $1 and source_type = 'article'", [photo]);
    assert.equal(inBody.length, 1);
  });

  test("article texts stay out of the site data and reach visitors only when published", async () => {
    const article = seedId("article:gallstones");
    const body = async () =>
      (await database.query<{ body: Row; data: Row }>(visitor, "select body, data from public.published_content where entity_id = $1", [article]))[0];
    assert.equal((await body()).body?.ar ?? null, null);
    await publish("article", article);
    assert.ok((await body()).body.ar);
    assert.equal((await body()).data.has_body_ar, true);
    assert.equal((await body()).data.body_ar, undefined);
  });

  test("replacing keeps every reference, and can be undone once", async () => {
    const replace = (path: string) =>
      database.query<{ old: string | null }>(admin, "select public.replace_media($1, $2, 'new.jpg', 'image/jpeg', 10, 100, 100, null) as old", [image, path]);
    const original = (await working("media_assets", image)).storage_path as string;
    assert.equal((await replace("images/new/1.jpg"))[0].old, null);
    assert.equal((await published("service", seedId("service:breast")))?.image_id, image);
    assert.equal((await replace("images/new/2.jpg"))[0].old, original);
    await database.query(admin, "select public.undo_media_replacement($1)", [image]);
    assert.equal((await working("media_assets", image)).storage_path, "images/new/1.jpg");
    await assert.rejects(
      database.query(admin, "select public.replace_media($1, 'videos/x/1.mp4', 'x.mp4', 'video/mp4', 10, 1, 1, null)", [image]),
      /media_kind_mismatch/,
    );
  });

  test("a confirmed deletion returns the files to remove", async () => {
    const [{ paths }] = await database.query<{ paths: string[] }>(admin, "select public.delete_media($1, true) as paths", [image]);
    assert.deepEqual(new Set(paths), new Set(["images/new/1.jpg", "images/new/2.jpg"]));
    assert.equal((await working("services", seedId("service:breast"))).image_id, null);
  });
});

describe("running the migrations again", () => {
  test("changes no content", async () => {
    const snapshot = () => database.db.query("select entity_type, entity_id, data from public.published_content order by 1, 2");
    const before = (await snapshot()).rows;
    await database.migrate();
    assert.deepEqual((await snapshot()).rows, before);
    assert.ok((await database.query(server, "select 1 from public.services")).length > 0);
  });
});
