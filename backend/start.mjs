import { rateLimit } from "express-rate-limit";
import express from "express";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { access } from "node:fs/promises";
import { loadEnvFile } from "node:process";
import { createLibraryMiddleware } from "./library.mjs";
import { openPostgres } from "./postgres.mjs";
import { openSQLite } from "./sqlite.mjs";

try {
  loadEnvFile(new URL("../.env", import.meta.url));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const dist = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
const index = resolve(dist, "index.html");
await access(index);
const connectionString = process.env.DATABASE_URL?.trim();
const db = connectionString ? openPostgres(connectionString) : openSQLite();
try {
  await db.query(`SELECT 1 FROM accounts, sessions, books, availability, loans,
    membership, inventory, reservations, favorites, journal, reviews, reports LIMIT 0`);
} catch (error) {
  await db.close();
  if (connectionString) {
    console.error("PostgreSQL startup check failed. Verify DATABASE_URL, then run npm run db:migrate and npm run db:seed.");
  } else {
    console.error("SQLite startup check failed. Verify HIBR_DATABASE and the local database file.");
  }
  throw error;
}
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
