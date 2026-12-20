import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbReady?: Promise<void>;
};

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ready();
  if (databaseUrl !== "") {
    cache.dbPool ??= createPool(databaseUrl);
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const building =
    process.env.npm_lifecycle_event === "build" ||
    process.env.NEXT_PHASE === "phase-production-build";
  const production = process.env.NODE_ENV === "production";
  if ((published || production) && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}


function postgresSsl(connectionString: string): false | { rejectUnauthorized: boolean } {
  if (connectionString.includes("sslmode=disable")) return false;
  if (connectionString.includes("localhost") || connectionString.includes("127.0.0.1")) return false;
  try {
    const host = new URL(connectionString).hostname;
    if (!host.includes(".")) return false;
    return { rejectUnauthorized: false };
  } catch {
    return { rejectUnauthorized: false };
  }
}

// Optional: keep this app's tables in their own Postgres schema (e.g. when sharing a database).
function schemaName(): string {
  const schema = process.env.DATABASE_SCHEMA?.trim() ?? "";
  return /^[a-z_][a-z0-9_]*$/.test(schema) ? schema : "";
}

function createPool(connectionString: string): pg.Pool {
  const schema = schemaName();
  return new pg.Pool({
    connectionString,
    ssl: postgresSsl(connectionString),
    max: 5,
    ...(schema ? { options: "-c search_path=" + schema } : {}),
  });
}

async function ensureSchema(): Promise<void> {
  const schema = schemaName();
  if (!schema) return;
  // Create through a plain connection so it works even before the schema exists.
  const client = new pg.Client({ connectionString: databaseUrl, ssl: postgresSsl(databaseUrl) });
  await client.connect();
  try {
    await client.query('CREATE SCHEMA IF NOT EXISTS "' + schema + '"');
  } finally {
    await client.end();
  }
}

async function ready(): Promise<void> {
  cache.dbReady ??= boot().catch((error: unknown) => {
    cache.dbReady = undefined;
    throw error;
  });
  await cache.dbReady;
}

async function boot(): Promise<void> {
  if (databaseUrl !== "") {
    cache.dbPool ??= createPool(databaseUrl);
    await ensureSchema();
    await cache.dbPool.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name text primary key, applied_at timestamptz not null default now())",
    );
    const done = new Set(
      (await cache.dbPool.query<{ name: string }>("SELECT name FROM schema_migrations")).rows.map((r) => r.name),
    );
    const files = await migrationFiles();
    for (const file of files.filter((f) => !done.has(f))) {
      const client = await cache.dbPool.connect();
      try {
        await client.query("BEGIN");
        await client.query(await readFile(path.join(process.cwd(), "migrations", file), "utf8"));
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }
    return;
  }
  cache.dbLocal ??= startLocal();
  await cache.dbLocal;
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    const files = await migrationFiles();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(path.join(process.cwd(), "migrations", file), "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function migrationFiles(): Promise<string[]> {
  return (await readdir(path.join(process.cwd(), "migrations")).catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
}
