import express from "express";
import { resolve } from "node:path";
import { access } from "node:fs/promises";
import { createLibraryMiddleware } from "./library.mjs";
import { openPostgres } from "./postgres.mjs";

const dist = resolve("dist");
const index = resolve(dist, "index.html");
await access(index);
const db = openPostgres();
await db.query("SELECT id FROM availability LIMIT 0");
const api = createLibraryMiddleware(db);
const app = express();
app.disable("x-powered-by");
app.use(api);
app.use(express.static(dist));
app.get("/{*path}", (req, res) => {
  if (req.accepts("html")) res.sendFile(index);
  else res.sendStatus(404);
});

const server = app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1", () => {
  console.log("Hibr Library listening on port", server.address().port);
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close(() => api.close()));
}
