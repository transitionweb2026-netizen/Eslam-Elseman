import type { Transaction } from "@electric-sql/pglite";
import { tables, type ContentType } from "@/lib/cms/entities";
import { buildSeed, seedOrder } from "@/lib/cms/seed";
import { server, type Database } from "./database";

/** Columns of the array type text[]; every other array or object is jsonb. */
const isTextArray = (key: string) => /^(steps|benefits|points|tags)_(ar|en)$/.test(key) || key === "phones" || key === "pages";

export async function insertRow(tx: Transaction, table: string, row: Record<string, unknown>) {
  const keys = Object.keys(row);
  const values = keys.map((key) => {
    const value = row[key];
    return value !== null && typeof value === "object" && !isTextArray(key) ? JSON.stringify(value) : value;
  });
  await tx.query(
    `insert into public.${table} (${keys.map((key) => `"${key}"`).join(", ")}) values (${keys.map((_, i) => `$${i + 1}`).join(", ")})`,
    values,
  );
}

/** Loads the website's original content and publishes it, like scripts/cms-seed.mjs does. */
export async function seedDatabase(database: Database) {
  const seed = buildSeed();
  await database.as(server, async (tx) => {
    for (const { file: _file, ...media } of seed.media) {
      void _file;
      await insertRow(tx, "media_assets", { ...media, width: media.width || 1200, height: media.height || 800, size_bytes: 1000 });
    }
    for (const type of seedOrder) for (const row of seed.rows[type]) await insertRow(tx, tables[type], row);
    for (const type of seedOrder) {
      if (type === "section") continue;
      const ids = seed.rows[type].map((row) => row.id);
      await tx.query("select public.publish_content($1, $2)", [type satisfies ContentType, ids]);
    }
  });
  return seed;
}
