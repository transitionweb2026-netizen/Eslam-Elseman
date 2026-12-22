/**
 * A small stand-in for a Supabase project, for trying the whole website on one
 * computer: the project's real migrations on a real PostgreSQL engine (PGlite),
 * behind the parts of the Auth, Data and Storage APIs that this project calls.
 *
 *   node --import ./scripts/register-ts.mjs tests/support/emulator.ts 54321
 *
 * It is a test tool. It is NOT Supabase, and passing against it does not replace a
 * check against the real project (npm run cms:check, docs/supabase-setup.md step 7).
 */
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createDatabase, server as serviceRole, visitor, type Actor } from "./database";

const JWT_SECRET = "emulator-only-secret-emulator-only-secret";
const PUBLISHABLE_KEY = "sb_publishable_emulator";
const SECRET_KEY = "sb_secret_emulator";
const IDENT = /^[a-z_][a-z0-9_]*$/;

class HttpError extends Error {
  readonly status: number;
  readonly body: Record<string, unknown>;
  constructor(status: number, body: Record<string, unknown>) {
    super(String(body.message ?? status));
    this.status = status;
    this.body = body;
  }
}
const quote = (name: string) => {
  if (!IDENT.test(name)) throw new HttpError(400, { code: "PGRST100", message: `bad identifier ${name}` });
  return `"${name}"`;
};

// ---------- Tokens ----------
const b64 = (value: string | Buffer) => Buffer.from(value).toString("base64url");
const sign = (text: string) => createHmac("sha256", JWT_SECRET).update(text).digest("base64url");
function createToken(claims: Record<string, unknown>) {
  const body = `${b64(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${b64(JSON.stringify(claims))}`;
  return `${body}.${sign(body)}`;
}
function readToken(token: string): { sub: string; session_id: string } | null {
  const [head, body, signature] = token.split(".");
  if (!signature) return null;
  const expected = sign(`${head}.${body}`);
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const claims = JSON.parse(Buffer.from(body, "base64url").toString());
  return claims.exp * 1000 > Date.now() ? claims : null;
}

// ---------- Query strings -> SQL ----------
/** "body_ar->>type" -> "body_ar"->>'type' */
function column(expression: string) {
  const [name, ...steps] = expression.split(/(->>?)/);
  let sql = `t.${quote(name)}`;
  for (let i = 0; i < steps.length; i += 2) {
    if (!IDENT.test(steps[i + 1])) throw new HttpError(400, { code: "PGRST100", message: "bad json path" });
    sql += `${steps[i]}'${steps[i + 1]}'`;
  }
  return sql;
}
function selectList(select: string) {
  if (!select || select === "*") return "t.*";
  return select
    .split(",")
    .map((part) => {
      if (part.includes("(")) throw new HttpError(400, { code: "PGRST100", message: "embedding is not emulated" });
      const [alias, source] = part.includes(":") ? part.split(":") : [null, part];
      const last = source.split(/->>?/).at(-1)!;
      return `${column(source)} as ${quote(alias ?? last)}`;
    })
    .join(", ");
}
function condition(name: string, filter: string, params: unknown[]): string {
  const negated = filter.startsWith("not.");
  const rest = negated ? filter.slice(4) : filter;
  const dot = rest.indexOf(".");
  const operator = rest.slice(0, dot);
  const value = rest.slice(dot + 1).replace(/^"(.*)"$/, "$1");
  const target = column(name);
  const bind = (entry: string) => `$${params.push(entry)}`;
  const operators: Record<string, () => string> = {
    eq: () => `${target}::text = ${bind(value)}`,
    neq: () => `${target}::text <> ${bind(value)}`,
    is: () => `${target} is ${{ null: "null", true: "true", false: "false" }[value] ?? "null"}`,
    in: () => `${target}::text in (${value.slice(1, -1).split(",").map((entry) => bind(entry.replace(/^"(.*)"$/, "$1"))).join(",") || "null"})`,
    ilike: () => `${target}::text ilike ${bind(value.replaceAll("*", "%"))}`,
    gte: () => `${target} >= ${bind(value)}`,
  };
  if (!operators[operator]) throw new HttpError(400, { code: "PGRST100", message: `operator ${operator} is not emulated` });
  return negated ? `not (${operators[operator]()})` : operators[operator]();
}
const reserved = new Set(["select", "order", "limit", "offset", "columns", "on_conflict"]);
function whereClause(url: URL, params: unknown[]) {
  const parts: string[] = [];
  for (const [key, value] of url.searchParams) {
    if (reserved.has(key)) continue;
    if (key === "or") {
      const inner = value.slice(1, -1).match(/[^,(]+\([^)]*\)|(?:[^,"]|"[^"]*")+/g) ?? [];
      parts.push(`(${inner.map((entry) => condition(entry.slice(0, entry.indexOf(".")), entry.slice(entry.indexOf(".") + 1), params)).join(" or ")})`);
    } else parts.push(condition(key, value, params));
  }
  return parts.length ? ` where ${parts.join(" and ")}` : "";
}
const orderClause = (url: URL) => {
  const order = url.searchParams.get("order");
  if (!order) return "";
  return ` order by ${order
    .split(",")
    .map((entry) => {
      const [name, direction = "asc"] = entry.split(".");
      return `${column(name)} ${direction === "desc" ? "desc nulls first" : "asc nulls last"}`;
    })
    .join(", ")}`;
};

export async function startEmulator(port: number) {
  const database = await createDatabase();
  const files = new Map<string, { bytes: Buffer; type: string }>();
  const uploads = new Map<string, { path: string; type: string; size: number; chunks: Buffer[]; received: number; owner: Actor }>();
  const refreshTokens = new Map<string, { userId: string; sessionId: string }>();
  const sessions = new Set<string>();
  let requests = 0;

  const read = async (request: IncomingMessage) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks);
  };
  function actorOf(request: IncomingMessage): Actor & { sessionId?: string } {
    const key = String(request.headers.apikey ?? "");
    const bearer = String(request.headers.authorization ?? "").replace(/^Bearer /, "");
    if (key !== PUBLISHABLE_KEY && key !== SECRET_KEY && !bearer) throw new HttpError(401, { message: "No API key found in request" });
    if (bearer && bearer !== key) {
      const claims = readToken(bearer);
      if (!claims) throw new HttpError(401, { code: "PGRST301", message: "JWT expired" });
      return { role: "authenticated", userId: claims.sub, sessionId: claims.session_id };
    }
    return key === SECRET_KEY ? serviceRole : visitor;
  }
  const userOf = async (id: string) => {
    const { rows } = await database.db.query<{ id: string; email: string; created_at: string }>("select id, email, created_at from auth.users where id = $1", [id]);
    return rows[0] && { ...rows[0], aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, identities: [] };
  };
  async function issue(userId: string, sessionId: string = randomUUID()) {
    sessions.add(sessionId);
    const refresh = randomUUID();
    refreshTokens.set(refresh, { userId, sessionId });
    const exp = Math.floor(Date.now() / 1000) + 3600;
    return {
      access_token: createToken({ sub: userId, role: "authenticated", aud: "authenticated", session_id: sessionId, iat: exp - 3600, exp }),
      token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: refresh, user: await userOf(userId),
    };
  }

  // ---------- Auth ----------
  async function auth(request: IncomingMessage, url: URL, body: () => Promise<Record<string, string>>) {
    const route = url.pathname.slice("/auth/v1".length);
    if (route === "/token") {
      const input = await body();
      if (url.searchParams.get("grant_type") === "refresh_token") {
        const entry = refreshTokens.get(input.refresh_token);
        if (!entry || !sessions.has(entry.sessionId)) throw new HttpError(400, { error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" });
        refreshTokens.delete(input.refresh_token);
        return issue(entry.userId, entry.sessionId);
      }
      const { rows } = await database.db.query<{ id: string }>("select id from auth.users where email = $1 and encrypted_password = $2", [input.email?.toLowerCase(), input.password]);
      if (!rows[0]) throw new HttpError(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
      return issue(rows[0].id);
    }
    if (route === "/.well-known/jwks.json") return { keys: [] };
    // Accounts are made only by the test setup: there is no sign-up here.
    if (route === "/settings") return { disable_signup: true, external: { email: true } };
    const actor = actorOf(request);
    if (route === "/admin/users" && actor.role === "service_role") {
      const { rows } = await database.db.query("select id, email, created_at from auth.users");
      return { users: rows, aud: "authenticated" };
    }
    const account = /^\/admin\/users\/([0-9a-f-]{36})$/.exec(route);
    if (account && request.method === "PUT" && actor.role === "service_role") {
      const { password } = await body();
      if (password) await database.db.query("update auth.users set encrypted_password = $1 where id = $2", [password, account[1]]);
      return userOf(account[1]);
    }
    if (!actor.userId || !sessions.has(actor.sessionId ?? "")) throw new HttpError(403, { error_code: "session_not_found", msg: "Session not found" });
    if (route === "/logout") {
      sessions.delete(actor.sessionId!);
      return null;
    }
    if (route === "/user" && request.method === "PUT") {
      const { password } = await body();
      if (password) await database.db.query("update auth.users set encrypted_password = $1 where id = $2", [password, actor.userId]);
    }
    if (route === "/user") return userOf(actor.userId);
    throw new HttpError(404, { msg: "not emulated" });
  }

  // ---------- Data API ----------
  async function data(request: IncomingMessage, url: URL, response: ServerResponse, body: () => Promise<unknown>) {
    const actor = actorOf(request);
    const target = url.pathname.slice("/rest/v1/".length);
    const prefer = String(request.headers.prefer ?? "");
    const single = String(request.headers.accept ?? "").includes("vnd.pgrst.object+json");
    const params: unknown[] = [];

    if (target.startsWith("rpc/")) {
      const name = target.slice(4);
      const input = ((await body()) ?? {}) as Record<string, unknown>;
      const { rows: known } = await database.db.query<{ names: string[]; types: string[]; retset: boolean }>(
        `select p.proargnames as names, array(select format_type(x, null) from unnest(p.proargtypes) x) as types, p.proretset as retset
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`,
        [name],
      );
      if (!known[0]) throw new HttpError(404, { code: "PGRST202", message: `Could not find the function public.${name}` });
      const used = known[0].types.map((type, i) => ({ name: known[0].names[i], type })).filter((arg) => arg.name in input);
      const call = `public.${quote(name)}(${used.map((arg) => `${quote(arg.name)} => x.${quote(arg.name)}`).join(", ")})`;
      const from = used.length ? `jsonb_to_record($1) as x(${used.map((arg) => `${quote(arg.name)} ${arg.type}`).join(", ")})` : "(select 1) as x";
      const values = used.length ? [JSON.stringify(input)] : [];
      if (known[0].retset) {
        const rows = await database.query(actor, `select r.* from ${from}, lateral ${call} as r`, values);
        return rows;
      }
      const rows = await database.query<{ result: unknown }>(actor, `select to_jsonb(${call}) as result from ${from}`, values);
      return rows[0]?.result ?? null;
    }

    const table = `public.${quote(target)}`;
    const list = selectList(url.searchParams.get("select") ?? "*");
    if (request.method === "GET" || request.method === "HEAD") {
      const where = whereClause(url, params);
      let total = "*";
      if (prefer.includes("count=exact")) {
        const [{ n }] = await database.query<{ n: number }>(actor, `select count(*)::int as n from ${table} t${where}`, params);
        total = String(n);
      }
      const limit = Math.min(1000, Number(url.searchParams.get("limit") ?? 1000));
      const offset = Number(url.searchParams.get("offset") ?? 0);
      const rows =
        request.method === "HEAD"
          ? []
          : (await database.query<{ row: unknown }>(actor, `select to_jsonb(q) as row from (select ${list} from ${table} t${where}${orderClause(url)} limit ${limit} offset ${offset}) q`, params)).map((r) => r.row);
      response.setHeader("Content-Range", `${rows.length ? `${offset}-${offset + rows.length - 1}` : "*"}/${total}`);
      if (single && rows.length !== 1) throw new HttpError(406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `The result contains ${rows.length} rows` });
      return single ? rows[0] : rows;
    }

    const returning = prefer.includes("return=representation");
    const run = async (sql: string, returned = "*") => {
      if (!returning) {
        await database.query(actor, sql, params);
        return null;
      }
      const rows = (await database.query<{ row: unknown }>(actor, `with t as (${sql} returning ${returned}) select to_jsonb(q) as row from (select ${list} from t) q`, params)).map((r) => r.row);
      if (single && rows.length !== 1) throw new HttpError(406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `The result contains ${rows.length} rows` });
      return single ? rows[0] : rows;
    };
    if (request.method === "POST") {
      const input = await body();
      const rows = (Array.isArray(input) ? input : [input]) as Record<string, unknown>[];
      const columns = [...new Set(rows.flatMap(Object.keys))].map(quote).join(", ");
      params.push(JSON.stringify(rows));
      const conflict = url.searchParams.get("on_conflict");
      const updates = Object.keys(rows[0] ?? {}).map((key) => `${quote(key)} = excluded.${quote(key)}`).join(", ");
      const onConflict = prefer.includes("resolution=ignore-duplicates")
        ? ` on conflict${conflict ? ` (${quote(conflict)})` : ""} do nothing`
        : prefer.includes("resolution=merge-duplicates") && conflict
          ? ` on conflict (${quote(conflict)}) do update set ${updates}`
          : "";
      response.statusCode = 201;
      return run(`insert into ${table} (${columns}) select ${columns} from jsonb_populate_recordset(null::${table}, $1)${onConflict}`);
    }
    if (request.method === "PATCH") {
      const input = (await body()) as Record<string, unknown>;
      params.push(JSON.stringify(input));
      const columns = Object.keys(input).map(quote);
      const where = whereClause(url, params);
      return run(`update ${table} t set (${columns.join(", ")}) = row(${columns.map((name) => `x.${name}`).join(", ")}) from jsonb_populate_record(null::${table}, $1) x${where}`, "t.*");
    }
    if (request.method === "DELETE") return run(`delete from ${table} t${whereClause(url, params)}`);
    throw new HttpError(405, { message: "method not emulated" });
  }

  // ---------- Storage ----------
  async function store(actor: Actor, path: string, type: string, bytes: Buffer) {
    const { rows } = await database.db.query<{ file_size_limit: number; allowed_mime_types: string[] }>("select file_size_limit, allowed_mime_types from storage.buckets where id = 'media'");
    if (!rows[0].allowed_mime_types.includes(type)) throw new HttpError(415, { statusCode: "415", error: "invalid_mime_type", message: `mime type ${type} is not supported` });
    if (bytes.length > Number(rows[0].file_size_limit)) throw new HttpError(413, { statusCode: "413", error: "Payload too large", message: "The object exceeded the maximum allowed size" });
    if (files.has(path)) throw new HttpError(409, { statusCode: "409", error: "Duplicate", message: "The resource already exists" });
    await database.query(actor, "insert into storage.objects (bucket_id, name, owner, metadata) values ('media', $1, $2, $3)", [
      path, actor.userId ?? null, JSON.stringify({ size: bytes.length, mimetype: type }),
    ]);
    files.set(path, { bytes, type });
  }
  async function storage(request: IncomingMessage, url: URL, response: ServerResponse, raw: () => Promise<Buffer>) {
    const route = decodeURIComponent(url.pathname.slice("/storage/v1".length));
    if (route.startsWith("/object/public/media/")) {
      const file = files.get(route.slice("/object/public/media/".length));
      if (!file) throw new HttpError(404, { error: "not_found", message: "Object not found" });
      response.setHeader("Content-Type", file.type);
      response.setHeader("Cache-Control", "public, max-age=31536000");
      return file.bytes;
    }
    const actor = actorOf(request);
    if (route.startsWith("/object/info/media/")) {
      const name = route.slice("/object/info/media/".length);
      const rows = await database.query<{ id: string; metadata: { size: number; mimetype: string } }>(actor, "select id, metadata from storage.objects where bucket_id = 'media' and name = $1", [name]);
      if (!rows[0]) throw new HttpError(404, { error: "not_found", message: "Object not found" });
      return { id: rows[0].id, name, bucket_id: "media", size: rows[0].metadata.size, content_type: rows[0].metadata.mimetype };
    }
    if (route === "/object/media" && request.method === "DELETE") {
      const { prefixes } = JSON.parse((await raw()).toString()) as { prefixes: string[] };
      const rows = await database.query<{ name: string }>(actor, "delete from storage.objects where bucket_id = 'media' and name = any ($1) returning name", [prefixes]);
      for (const row of rows) files.delete(row.name);
      return rows;
    }
    if (route.startsWith("/object/media/") && request.method === "POST") {
      const path = route.slice("/object/media/".length);
      let bytes = await raw();
      let type = String(request.headers["content-type"] ?? "").split(";")[0];
      if (type === "multipart/form-data") {
        const form = await new Response(new Uint8Array(bytes), { headers: { "Content-Type": request.headers["content-type"]! } }).formData();
        const file = [...form.values()].find((value) => value instanceof Blob) as Blob;
        bytes = Buffer.from(await file.arrayBuffer());
        type = file.type;
      }
      await store(actor, path, type, bytes);
      return { Id: randomUUID(), Key: `media/${path}` };
    }
    if (route.startsWith("/upload/resumable")) {
      response.setHeader("Tus-Resumable", "1.0.0");
      const id = route.split("/")[3];
      if (request.method === "POST") {
        const metadata = Object.fromEntries(
          String(request.headers["upload-metadata"]).split(",").map((pair) => {
            const [key, value = ""] = pair.trim().split(" ");
            return [key, Buffer.from(value, "base64").toString()];
          }),
        );
        const created = randomUUID();
        uploads.set(created, { path: metadata.objectName, type: metadata.contentType, size: Number(request.headers["upload-length"]), chunks: [], received: 0, owner: actor });
        response.setHeader("Location", `http://127.0.0.1:${port}/storage/v1/upload/resumable/${created}`);
        await append(created, await raw());
        response.setHeader("Upload-Offset", String(uploads.get(created)?.received ?? request.headers["upload-length"]));
        response.statusCode = 201;
        return null;
      }
      const upload = uploads.get(id);
      if (!upload) throw new HttpError(404, { message: "upload not found" });
      if (request.method === "PATCH") {
        await append(id, await raw());
        response.setHeader("Upload-Offset", String(upload.received));
        response.statusCode = 204;
        return null;
      }
      if (request.method === "DELETE") {
        uploads.delete(id);
        response.statusCode = 204;
        return null;
      }
      response.setHeader("Upload-Offset", String(upload.received));
      response.setHeader("Upload-Length", String(upload.size));
      return null;
    }
    throw new HttpError(404, { message: `not emulated: ${request.method} ${route}` });
  }
  async function append(id: string, chunk: Buffer) {
    const upload = uploads.get(id)!;
    upload.chunks.push(chunk);
    upload.received += chunk.length;
    if (upload.received >= upload.size) await store(upload.owner, upload.path, upload.type, Buffer.concat(upload.chunks));
  }

  const http = createServer((request, response) => {
    requests++;
    const url = new URL(request.url ?? "/", `http://127.0.0.1:${port}`);
    response.setHeader("Access-Control-Allow-Origin", String(request.headers.origin ?? "*"));
    response.setHeader("Access-Control-Allow-Headers", String(request.headers["access-control-request-headers"] ?? "*"));
    response.setHeader("Access-Control-Allow-Methods", "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS");
    response.setHeader("Access-Control-Expose-Headers", "Location,Upload-Offset,Upload-Length,Tus-Resumable,Content-Range");
    if (request.method === "OPTIONS") return void response.writeHead(204).end();

    let buffered: Promise<Buffer> | undefined;
    const raw = () => (buffered ??= read(request));
    const json = async () => {
      const text = (await raw()).toString();
      return text ? JSON.parse(text) : null;
    };
    (async () => {
      if (url.pathname.startsWith("/auth/v1/")) return auth(request, url, json);
      if (url.pathname.startsWith("/rest/v1/")) return data(request, url, response, json);
      if (url.pathname.startsWith("/storage/v1/")) return storage(request, url, response, raw);
      if (url.pathname === "/emulator/sql" && request.headers.apikey === SECRET_KEY) return (await database.db.query((await json()).sql)).rows;
      if (url.pathname === "/emulator/requests") return { requests };
      throw new HttpError(404, { message: "not found" });
    })().then(
      (result) => {
        if (result instanceof Buffer) return response.end(result);
        if (result === null || request.method === "HEAD") return response.end();
        response.setHeader("Content-Type", "application/json");
        response.end(JSON.stringify(result));
      },
      (error: Error & { code?: string; detail?: string }) => {
        const known = error instanceof HttpError;
        const status = known ? error.status : error.code === "42501" ? 403 : error.code === "23505" || error.code === "23503" ? 409 : 400;
        response.writeHead(status, { "Content-Type": "application/json" });
        response.end(JSON.stringify(known ? error.body : { code: error.code ?? "XX000", message: error.message, details: error.detail ?? null, hint: null }));
        if (!known && !error.code) console.error(request.method, request.url, error);
      },
    );
  });
  await new Promise<void>((resolve) => http.listen(port, "127.0.0.1", resolve));
  return { database, url: `http://127.0.0.1:${port}`, publishableKey: PUBLISHABLE_KEY, secretKey: SECRET_KEY, close: () => http.close() };
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("tests/support/emulator.ts")) {
  const port = Number(process.argv[2]) || 54321;
  const emulator = await startEmulator(port);
  // Accounts for trying the dashboard on this computer; they exist nowhere else.
  await emulator.database.createUser("owner@example.test", "owner", "emulator-password");
  await emulator.database.createUser("stranger@example.test", undefined, "emulator-password");
  console.log(`Emulator ready at ${emulator.url}`);
}
