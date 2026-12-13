import { readdir, readFile } from "node:fs/promises";
import { openPool, transaction } from "./postgres.mjs";

const directory = new URL("./migrations/", import.meta.url);
const pool = openPool();
try {
  await transaction(pool, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(5241031)");
    await client.query("CREATE TABLE IF NOT EXISTS hibr_migrations (name text PRIMARY KEY)");
    const files = (await readdir(directory)).filter(name => name.endsWith(".sql")).sort();
    for (const name of files) {
      const applied = await client.query(
        "INSERT INTO hibr_migrations VALUES ($1) ON CONFLICT DO NOTHING", [name]);
      if (applied.rowCount) {
        await client.query(await readFile(new URL(name, directory), "utf8"));
        console.log("Applied", name);
      }
    }
  });
} finally {
  await pool.end();
}
