import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite, type Transaction } from "@electric-sql/pglite";

const root = path.resolve(import.meta.dirname, "../..");
const migrationsDir = path.join(root, "supabase/migrations");

export type Actor = { role: "anon" | "authenticated" | "service_role"; userId?: string };
export const visitor: Actor = { role: "anon" };
export const server: Actor = { role: "service_role" };

export type Database = Awaited<ReturnType<typeof createDatabase>>;

export const migrationFiles = () => readdirSync(migrationsDir).filter((file) => file.endsWith(".sql")).sort();

/** A real PostgreSQL engine (PGlite) with the project's migrations applied. */
export async function createDatabase() {
  const db = new PGlite();
  await db.exec(readFileSync(path.join(root, "tests/support/supabase-shim.sql"), "utf8"));
  const migrate = async () => {
    for (const file of migrationFiles()) await db.exec(readFileSync(path.join(migrationsDir, file), "utf8"));
  };
  await migrate();

  /** Runs statements the way the Data API does: inside a transaction, as the caller's role. */
  const as = <T>(actor: Actor, run: (tx: Transaction) => Promise<T>): Promise<T> =>
    db.transaction(async (tx) => {
      const claims = JSON.stringify({ role: actor.role, ...(actor.userId && { sub: actor.userId }) });
      await tx.query("select set_config('request.jwt.claims', $1, true)", [claims]);
      await tx.exec(`set local role ${actor.role}`);
      return run(tx);
    }) as Promise<T>;

  const query = async <Row = Record<string, unknown>>(actor: Actor, sql: string, params: unknown[] = []) =>
    as(actor, async (tx) => (await tx.query<Row>(sql, params)).rows);

  const createUser = async (email: string, admin?: "owner" | "editor", password: string | null = null): Promise<Actor> => {
    const { rows } = await db.query<{ id: string }>(
      "insert into auth.users (email, encrypted_password) values ($1, $2) returning id",
      [email, password],
    );
    const userId = rows[0].id;
    if (admin) await db.query("insert into public.admin_users (user_id, email, role) values ($1, $2, $3)", [userId, email, admin]);
    return { role: "authenticated", userId };
  };

  return { db, migrate, as, query, createUser };
}
