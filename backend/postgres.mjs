import { Pool } from "pg";

export function openPool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString?.trim()) {
    throw new Error("DATABASE_URL is required. Set it in the project-root .env to your PostgreSQL connection URL.");
  }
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

export function openPostgres(connectionString) {
  const pool = openPool(connectionString);
  async function query(sql, values) {
    return (await pool.query(sql, values)).rows;
  }
  return {
    query,
    books: () => query("SELECT id, title, author, category, cover, url, copies, borrowed, waiting FROM availability ORDER BY position, id"),
    hasBook: async (id) => (await query("SELECT id FROM books WHERE id = $1", [id])).length > 0,
    batch: (statements, bookId) => transaction(pool, async (client) => {
      if (bookId) await client.query("SELECT id FROM books WHERE id = $1 FOR UPDATE", [bookId]);
      const results = [];
      for (const [sql, values] of statements) {
        results.push((await client.query(sql, values)).rows);
      }
      return results;
    }),
    close: () => pool.end(),
  };
}
