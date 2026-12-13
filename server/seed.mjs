import { catalog } from "../src/catalog.js";
import { openPool, transaction } from "./postgres.mjs";

const pool = openPool();
try {
  await transaction(pool, async (client) => {
    for (const [position, book] of catalog.entries()) {
      await client.query(`
        INSERT INTO books (id, title, author, category, cover, url, position)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO NOTHING`,
        [book.id, book.title, book.author, book.category, book.cover, book.url, position]);
    }
  });
} finally {
  await pool.end();
}
