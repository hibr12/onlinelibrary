import { Pool } from "pg";

export function openPool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) throw new Error("Set DATABASE_URL to the Hibr PostgreSQL database.");
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000, max: 10 });
  pool.on("error", (error) => console.error("PostgreSQL connection error", error.code));
  return pool;
}

export async function transaction(pool, operation) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
