/**
 * One query interface over two drivers.
 *
 *  - On Vercel (Vercel Postgres / Neon) it uses @vercel/postgres, which is
 *    built for serverless and will not exhaust connections.
 *  - Against any other Postgres (a local server, Supabase, Railway) it falls
 *    back to node-postgres, so the project runs anywhere.
 *
 * Both paths accept the same tagged-template syntax:   sql`SELECT ... ${value}`
 */
import "server-only";

type Result<T = any> = { rows: T[] };

const url = process.env.POSTGRES_URL ?? "";
const useVercelDriver =
  /neon\.tech|vercel-storage\.com|pooler\.supabase\.com/i.test(url) || Boolean(process.env.VERCEL);

let vercelPool: any;
let pgPool: any;

async function exec<T = any>(text: string, params: any[]): Promise<Result<T>> {
  if (!url) throw new Error("POSTGRES_URL is not set");

  if (useVercelDriver) {
    if (!vercelPool) {
      const { createPool } = await import("@vercel/postgres");
      vercelPool = createPool({ connectionString: url });
    }
    return vercelPool.query(text, params);
  }

  if (!pgPool) {
    const pg = await import("pg");
    const Pool = (pg as any).default?.Pool ?? (pg as any).Pool;
    pgPool = new Pool({
      connectionString: url,
      ssl: /sslmode=require/i.test(url) ? { rejectUnauthorized: false } : undefined,
      max: 5,
    });
  }
  return pgPool.query(text, params);
}

function build(strings: TemplateStringsArray, values: any[]) {
  let text = "";
  strings.forEach((part, i) => {
    text += part;
    if (i < values.length) text += `$${i + 1}`;
  });
  return text;
}

export const sql = Object.assign(
  <T = any>(strings: TemplateStringsArray, ...values: any[]): Promise<Result<T>> =>
    exec<T>(build(strings, values), values),
  {
    query: <T = any>(text: string, params: any[] = []): Promise<Result<T>> => exec<T>(text, params),
  }
);
