/**
 * Copies the website's original content into Supabase.
 *
 *   npm run cms:seed              import what is missing and publish it
 *   npm run cms:seed -- --dry-run only show what would be imported
 *
 * Safe to run again at any time. Every imported item is noted in the seed_log table,
 * and an item listed there is never touched again: edits made in the dashboard are
 * not overwritten, and items deleted there do not come back.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { tables, type ContentType } from "../lib/cms/entities";
import { MEDIA_BUCKET } from "../lib/cms/records";
import { buildSeed, seedOrder, type SeedMedia, type SeedRow } from "../lib/cms/seed";
import { connect, stop } from "./cms-env";

const dryRun = process.argv.includes("--dry-run");
const client = connect();
const seed = buildSeed();

const log = await client.from("seed_log").select("seed_key").limit(5000);
if (log.error) {
  stop(
    /schema cache|does not exist/i.test(log.error.message)
      ? "the tables do not exist yet. Run the SQL files in supabase/migrations first (docs/supabase-setup.md, step 3)."
      : `could not read the database: ${log.error.message}`,
  );
}
const done = new Set(log.data.map((row) => row.seed_key as string));
const isNew = (row: SeedRow) => !done.has(row.seed_key);

async function remember(rows: SeedRow[]) {
  if (rows.length === 0) return;
  const { error } = await client.from("seed_log").upsert(rows.map(({ seed_key }) => ({ seed_key })), { onConflict: "seed_key", ignoreDuplicates: true });
  if (error) stop(`could not update seed_log: ${error.message}`);
}

// Photos are uploaded in parallel; their dates keep them in the original order.
const started = Date.now();
const createdAt = new Map(seed.media.map((media, i) => [media.id, new Date(started + i).toISOString()]));

/** Uploads one bundled photo and creates its record. */
async function importMedia({ file, ...media }: SeedMedia) {
  const bytes = await readFile(path.resolve(file.src));
  const image = sharp(bytes);
  const { width, height } = await image.metadata();
  const blur = await image.resize(12, 12, { fit: "inside" }).jpeg({ quality: 50 }).toBuffer();
  const { error: uploadError } = await client.storage
    .from(MEDIA_BUCKET)
    .upload(media.storage_path, bytes, { contentType: media.mime_type, cacheControl: "31536000", upsert: false });
  if (uploadError && !/exists|duplicate/i.test(uploadError.message)) stop(`could not upload ${media.file_name}: ${uploadError.message}`);
  const { error } = await client.from("media_assets").upsert(
    {
      ...media,
      created_at: createdAt.get(media.id),
      width,
      height,
      size_bytes: bytes.length,
      blur_data_url: `data:image/jpeg;base64,${blur.toString("base64")}`,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) stop(`could not save ${media.file_name}: ${error.message}`);
}

// ---------- Photos ----------
const photos = seed.media.filter(isNew);
console.log(`Photos: ${photos.length} to import, ${seed.media.length - photos.length} already imported`);
if (!dryRun) {
  const queue = [...photos];
  let finished = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let photo = queue.shift(); photo; photo = queue.shift()) {
        await importMedia(photo);
        await remember([photo]);
        if (++finished % 10 === 0) console.log(`  ${finished} / ${photos.length}`);
      }
    }),
  );
}

// ---------- Content ----------
const added = new Map<ContentType, SeedRow[]>();
const sections = seed.rows.section.filter(isNew);
const newPages = new Set(seed.rows.page.filter(isNew).map((row) => row.id));
for (const type of seedOrder) {
  // Sections come with their page. A page that is already managed in the dashboard
  // keeps the sections the administrator gave it.
  const rows = type === "section" ? sections.filter((row) => newPages.has(row.page_id as string)) : seed.rows[type].filter(isNew);
  console.log(`${tables[type]}: ${rows.length} to import, ${seed.rows[type].length - rows.length} already imported`);
  if (dryRun || rows.length === 0) continue;
  const { error } = await client.from(tables[type]).upsert(rows, { onConflict: "id", ignoreDuplicates: true });
  if (error) stop(`could not import ${tables[type]}: ${error.message}`);
  if (type !== "section") added.set(type, rows);
}

// ---------- Publish what was just imported, so the website looks the same as before ----------
for (const [type, rows] of added) {
  const ids = rows.map((row) => row.id);
  const { data: untouched, error: readError } = await client.from(tables[type]).select("id").in("id", ids).is("published_version", null);
  if (readError) stop(`could not read ${tables[type]}: ${readError.message}`);
  if (untouched.length) {
    const { error } = await client.rpc("publish_content", { p_type: type, p_ids: untouched.map((row) => row.id) });
    if (error) stop(`could not publish ${tables[type]}: ${error.message}`);
  }
  await remember(rows);
}
if (!dryRun) await remember(sections);

console.log(dryRun ? "\nDry run: nothing was changed." : "\nDone. The website now reads its content from Supabase.");
