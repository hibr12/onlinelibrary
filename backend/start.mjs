import { rateLimit } from "express-rate-limit";
import express from "express";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { access } from "node:fs/promises";
import { createLibraryMiddleware } from "./library.mjs";
import { openPostgres } from "./postgres.mjs";

const dist = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
const index = resolve(dist, "index.html");
await access(index);
const db = openPostgres();
await db.query("SELECT id FROM availability LIMIT 0");
const api = createLibraryMiddleware(db);
const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set("Content-Security-Policy", "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  next();
});
app.post(["/api/login", "/api/register", "/api/reset"], rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
}));
app.use(api);
app.use(express.static(dist));
app.get("/{*path}", (req, res) => {
  if (req.accepts("html")) res.sendFile(index);
  else res.sendStatus(404);
});

const server = app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1", async (error) => {
  if (error) {
    console.error("Cannot start Hibr Library:", error.code);
    process.exitCode = 1;
    await api.close();
    return;
  }
  console.log("Hibr Library listening on port", server.address().port);
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close(() => api.close()));
}
