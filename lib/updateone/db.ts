import { Pool, type QueryResultRow } from "pg";

// Singleton pg Pool — reused across hot reloads in dev, and across
// serverless invocations in the same warm container in prod.
// Works against both a local Postgres and Neon's pooled connection string.
declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  const isNeon = connectionString.includes("neon.tech");
  return new Pool({
    connectionString,
    ssl: isNeon ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30_000,
  });
}

// Lazy singleton: the pool (and the DATABASE_URL check inside createPool)
// is only created the first time a query actually runs. This matters for
// Next.js `next build`, which imports route/page modules to collect build
// metadata even for pages marked `force-dynamic` — if the pool were created
// eagerly at module load, a missing DATABASE_URL would crash the build
// itself instead of failing gracefully at request time.
function getPool(): Pool {
  if (!global.__pgPool) {
    global.__pgPool = createPool();
  }
  return global.__pgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
) {
  const pool = getPool();
  const start = Date.now();
  const result = await pool.query<T>(text, params);
  const ms = Date.now() - start;
  if (process.env.NODE_ENV !== "production") {
    console.log(`[sql] ${ms}ms  ${text.replace(/\s+/g, " ").trim()}`);
  }
  return result;
}

// Run a set of statements inside a single transaction.
export async function withTransaction<T>(
  fn: (client: import("pg").PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
