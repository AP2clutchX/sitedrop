import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL?.trim() ?? "";
const files = (await readdir("migrations").catch(() => []))
  .filter((f) => f.endsWith(".sql"))
  .sort();
if (url === "" || files.length === 0) {
  console.log("migrate: nothing to do");
  process.exit(0);
}
const conn = process.env.DATABASE_URL_UNPOOLED?.trim() || url;
function postgresSsl(cs) {
  if (cs.includes("sslmode=disable") || cs.includes("localhost") || cs.includes("127.0.0.1")) return false;
  try { if (!new URL(cs).hostname.includes(".")) return false; } catch {}
  return { rejectUnauthorized: false };
}
const client = new pg.Client({ connectionString: conn, ssl: postgresSsl(conn) });
await client.connect();
const schema = process.env.DATABASE_SCHEMA?.trim() ?? "";
if (/^[a-z_][a-z0-9_]*$/.test(schema)) {
  await client.query('create schema if not exists "' + schema + '"');
  await client.query('set search_path to "' + schema + '"');
  console.log("migrate: using schema " + schema);
}
try {
  await client.query("set lock_timeout = '60s'");
  await client.query("select pg_advisory_lock(7272741)");
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  for (const file of files.filter((f) => !done.has(f))) {
    await client.query("begin");
    try {
      await client.query(await readFile(`migrations/${file}`, "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
} finally {
  await client.end();
}
