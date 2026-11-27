/**
 * One small query layer over node-postgres.
 *
 * Works with Vercel Postgres / Neon, Supabase, Railway or a local server.
 * Reads whichever connection variable your provider set, so you do not have to
 * rename anything after creating the database.
 *
 * Usage:  sql`SELECT * FROM users WHERE id = ${id}`
 */
import "server-only";
import { Pool } from "pg";

type Result<T = any> = { rows: T[] };

function connectionString() {
  return (
    process.env.POSTGRES_URL ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    ""
  );
}

let pool: Pool | undefined;

function getPool() {
  if (pool) return pool;
  const url = connectionString();
  if (!url) {
    throw new Error(
      "No database connection string found. Set POSTGRES_URL (or DATABASE_URL) in your environment."
    );
  }
  // Hosted providers need TLS; a local server normally does not.
  const local = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/i.test(url);
  pool = new Pool({
    connectionString: url,
    ssl: local ? undefined : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  // A dropped idle connection must not take the process down.
  pool.on("error", () => {});
  return pool;
}

function build(strings: TemplateStringsArray, values: any[]) {
  let text = "";
  strings.forEach((part, i) => {
    text += part;
    if (i < values.length) text += `$${i + 1}`;
  });
  return text;
}

function run<T>(text: string, params: any[]): Promise<Result<T>> {
  return getPool().query(text, params) as unknown as Promise<Result<T>>;
}

export const sql = Object.assign(
  <T = any>(strings: TemplateStringsArray, ...values: any[]): Promise<Result<T>> =>
    run<T>(build(strings, values), values),
  {
    query: <T = any>(text: string, params: any[] = []): Promise<Result<T>> => run<T>(text, params),
  }
);
