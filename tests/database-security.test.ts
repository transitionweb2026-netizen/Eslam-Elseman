import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { createDatabase, server, visitor, type Actor, type Database } from "./support/database";
import { seedDatabase } from "./support/seed";

/** Who may read and change what, checked on a real PostgreSQL engine as each role. */

let database: Database;
let admin: Actor;
let editor: Actor;
let stranger: Actor;
let disabled: Actor;

const refused = /permission denied|row-level security|not_authorized/;
const count = async (actor: Actor, table: string) => (await database.query<{ n: number }>(actor, `select count(*)::int as n from ${table}`))[0].n;

const contentTables = [
  "pages", "page_sections", "doctor_profile", "specialties", "services", "video_categories", "videos",
  "article_categories", "articles", "testimonials", "faqs", "navigation_items", "footer_settings", "site_settings", "interface_texts",
];
const privateTables = ["admin_users", "booking_requests", "content_revisions", "media_references", "seed_log"];

before(async () => {
  database = await createDatabase();
  await seedDatabase(database);
  admin = await database.createUser("owner@example.test", "owner");
  editor = await database.createUser("editor@example.test", "editor");
  stranger = await database.createUser("stranger@example.test");
  disabled = await database.createUser("disabled@example.test", "editor");
  await database.db.query("update public.admin_users set is_active = false where user_id = $1", [disabled.userId]);
  await database.db.exec(`
    insert into public.booking_requests (name, phone, message) values ('Test Patient', '+201000000000', 'private');
    insert into storage.objects (bucket_id, name) values ('media', 'images/a/photo.jpg');
  `);
});

describe("row level security is on everywhere", () => {
  test("every public table has RLS and at least one policy", async () => {
    const { rows } = await database.db.query<{ relname: string; relrowsecurity: boolean; policies: number }>(`
      select c.relname, c.relrowsecurity,
             (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r', 'p')`);
    assert.equal(rows.length, 22);
    for (const row of rows) assert.ok(row.relrowsecurity && row.policies > 0, `${row.relname} is not protected`);
  });

  test("security definer functions pin their search_path", async () => {
    const { rows } = await database.db.query<{ proname: string }>(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('public', 'private') and p.prosecdef
        and not coalesce(array_to_string(p.proconfig, ','), '') like '%search_path=%'`);
    assert.deepEqual(rows, []);
  });

  test("views run with the caller's rights", async () => {
    const { rows } = await database.db.query<{ relname: string }>(`
      select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'v' and not coalesce(c.reloptions::text, '') like '%security_invoker=true%'`);
    assert.deepEqual(rows, []);
  });
});

for (const [name, who] of [
  ["a visitor", () => visitor],
  ["a signed-in user who is not an administrator", () => stranger],
  ["a deactivated administrator", () => disabled],
] as const) {
  describe(`${name}`, () => {
    test("reads published content", async () => {
      assert.ok((await count(who(), "public.published_content")) > 50);
    });

    test("reads no working copies and no private tables", async () => {
      for (const table of [...contentTables, ...privateTables]) {
        const rows = await count(who(), `public.${table}`).catch((error: Error) => {
          assert.match(error.message, refused);
          return 0;
        });
        assert.equal(rows, 0, `${table} leaks ${rows} rows`);
      }
    });

    test("cannot read drafts through the snapshot views", async () => {
      for (const view of ["content_snapshot", "content_index"]) {
        const rows = await count(who(), `public.${view}`).catch((error: Error) => {
          assert.match(error.message, refused);
          return 0;
        });
        assert.equal(rows, 0);
      }
    });

    test("cannot write anything", async () => {
      const statements = [
        "insert into public.services (slug, name_ar) values ('hacked', 'x')",
        "insert into public.published_content (entity_type, entity_id, data) values ('faq', gen_random_uuid(), '{}')",
        "update public.published_content set data = '{}'",
        "delete from public.published_content",
        "insert into public.booking_requests (name, phone) values ('Spam', '+201000000001')",
        "insert into public.media_assets (kind, storage_path, file_name, mime_type, size_bytes) values ('image', 'x', 'x', 'image/png', 1)",
        "insert into storage.objects (bucket_id, name) values ('media', 'images/x/evil.jpg')",
      ];
      for (const sql of statements) await assert.rejects(database.query(who(), sql), refused, sql);
      // Updates and deletes that RLS filters change nothing.
      for (const sql of ["update public.services set name_ar = 'x'", "delete from public.services", "update public.booking_requests set status = 'archived'", "delete from public.media_assets"]) {
        await database.query(who(), sql).catch((error: Error) => assert.match(error.message, refused));
      }
      const { rows } = await database.db.query<{ n: number }>("select count(*)::int as n from public.services where name_ar <> 'x'");
      assert.equal(rows[0].n, 10);
    });

    test("cannot make itself an administrator", async () => {
      await assert.rejects(
        database.query(who(), "insert into public.admin_users (user_id, email, role) select $1::uuid, 'x@example.test', 'owner'", [who().userId ?? admin.userId]),
        refused,
      );
      await database
        .query(who(), "update public.admin_users set is_active = true, role = 'owner'")
        .catch((error: Error) => assert.match(error.message, refused));
      const { rows } = await database.db.query("select 1 from public.admin_users where is_active and email in ('stranger@example.test', 'disabled@example.test')");
      assert.equal(rows.length, 0);
    });

    test("cannot call publishing, media or booking functions", async () => {
      const id = "00000000-0000-4000-8000-000000000000";
      for (const sql of [
        `select public.publish_content('service', array['${id}']::uuid[])`,
        `select public.unpublish_content('service', array['${id}']::uuid[])`,
        `select public.reorder_content('service', array['${id}']::uuid[])`,
        `select public.restore_revision('${id}')`,
        `select public.delete_media('${id}', true)`,
        `select public.undo_media_replacement('${id}')`,
        `select public.submit_booking('Name', '+201000000009', 'phone', 'any', '', '', '', 'ar', 'h')`,
      ]) {
        await assert.rejects(database.query(who(), sql), refused, sql);
      }
    });

    test("cannot list, replace or delete stored files", async () => {
      assert.equal(await count(who(), "storage.objects"), 0);
      await database.query(who(), "delete from storage.objects");
      await database.query(who(), "update storage.objects set name = 'images/a/other.jpg'");
      const { rows } = await database.db.query<{ name: string }>("select name from storage.objects");
      assert.deepEqual(rows.map((row) => row.name), ["images/a/photo.jpg"]);
    });
  });
}

describe("visitors and media", () => {
  test("only media used by published content is readable, without private columns", async () => {
    const { rows } = await database.db.query<{ id: string }>(
      "insert into public.media_assets (kind, storage_path, file_name, mime_type, size_bytes) values ('image', 'images/z/secret.jpg', 'secret.jpg', 'image/jpeg', 5) returning id",
    );
    assert.equal((await database.query(visitor, "select id from public.media_assets where id = $1", [rows[0].id])).length, 0);
    assert.ok((await database.query(visitor, "select id from public.media_assets")).length > 30);
    await assert.rejects(database.query(visitor, "select file_name from public.media_assets"), refused);
    await assert.rejects(database.query(visitor, "select uploaded_by from public.media_assets"), refused);
  });

  test("published content never carries private fields", async () => {
    const { rows } = await database.db.query<{ keys: string }>("select distinct jsonb_object_keys(data) as keys from public.published_content");
    for (const key of ["consent_note", "created_by", "updated_by", "seed_key", "version"]) assert.ok(!rows.some((row) => row.keys === key), key);
  });
});

describe("administrators", () => {
  for (const [name, who] of [["owner", () => admin], ["editor", () => editor]] as const) {
    test(`an active ${name} manages content, media, files and bookings`, async () => {
      assert.equal(await count(who(), "public.services"), 10);
      assert.equal(await count(who(), "public.booking_requests"), 1);
      const [created] = await database.query<{ id: string }>(who(), "insert into public.faqs (question_ar, question_en) values ('س', 'Q') returning id");
      await database.query(who(), "update public.faqs set answer_en = 'A' where id = $1", [created.id]);
      await database.query(who(), "delete from public.faqs where id = $1", [created.id]);
      await database.query(who(), "insert into storage.objects (bucket_id, name) values ('media', $1)", [`images/${name}/ok.jpg`]);
      await database.query(who(), "update public.booking_requests set status = 'contacted', admin_notes = 'called'");
      assert.equal((await database.query<{ handled_by: string }>(who(), "select handled_by from public.booking_requests"))[0].handled_by, who().userId);
      await database.query(who(), "update public.booking_requests set status = 'new'");
    });
  }

  test("cannot add or remove the fixed pages, or edit the history, the admin list or published copies", async () => {
    for (const sql of [
      "insert into public.pages (key) values ('home')",
      "delete from public.pages",
      "delete from public.content_revisions",
      "insert into public.admin_users (user_id, email) select id, 'x' from auth.users limit 1",
      "update public.published_content set data = '{}'",
      "update public.booking_requests set phone = '+201111111111'",
      "insert into public.booking_requests (name, phone) values ('Fake', '+201000000002')",
    ]) {
      await assert.rejects(database.query(admin, sql), refused, sql);
    }
  });

  test("cannot store files outside the media folders", async () => {
    await assert.rejects(database.query(admin, "insert into storage.objects (bucket_id, name) values ('media', 'other/file.jpg')"), refused);
  });

  test("the bucket limits size and file types, and never accepts SVG", async () => {
    const { rows } = await database.db.query<{ file_size_limit: number; allowed_mime_types: string[] }>("select * from storage.buckets where id = 'media'");
    assert.ok(Number(rows[0].file_size_limit) <= 200 * 1024 * 1024);
    assert.ok(!rows[0].allowed_mime_types.some((type) => /svg|html|\*/.test(type)));
  });

  test("current_admin() answers only for active administrators", async () => {
    const ask = async (actor: Actor) => (await database.query(actor, "select * from public.current_admin()")).length;
    assert.equal(await ask(admin), 1);
    assert.equal(await ask(stranger), 0);
    assert.equal(await ask(disabled), 0);
    await assert.rejects(ask(visitor), refused);
  });
});

describe("booking requests", () => {
  const submit = (phone: string, source: string, message = "") =>
    database.query<{ id: string }>(
      server,
      "select public.submit_booking('Mona', $1, 'whatsapp', 'any', 'thyroid', 'Thyroid', $2, 'en', $3) as id",
      [phone, message, source],
    );

  test("are stored with the chosen procedure", async () => {
    const [{ id }] = await submit("+201000000010", "source-a", "first");
    const { rows } = await database.db.query<{ slug: string; status: string }>(
      "select s.slug, b.status from public.booking_requests b join public.services s on s.id = b.service_id where b.id = $1",
      [id],
    );
    assert.deepEqual(rows, [{ slug: "thyroid", status: "new" }]);
  });

  test("a repeated submit is one request", async () => {
    const [first] = await submit("+201000000011", "source-b", "same");
    const [second] = await submit("+201000000011", "source-b", "same");
    assert.equal(first.id, second.id);
  });

  test("are limited per phone and per sender", async () => {
    for (let i = 0; i < 3; i++) await submit("+201000000012", `sender-${i}`, `message ${i}`);
    await assert.rejects(submit("+201000000012", "sender-9", "one more"), /rate_limited/);
    for (let i = 0; i < 5; i++) await submit(`+20100000010${i}`, "busy-sender", `m${i}`);
    await assert.rejects(submit("+201000000199", "busy-sender", "one more"), /rate_limited/);
  });

  test("are validated by the database itself", async () => {
    await assert.rejects(submit("javascript:alert(1)", "source-c"), /violates check constraint/);
  });
});
