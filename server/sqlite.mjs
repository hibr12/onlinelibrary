import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { catalog } from "./catalog.mjs";

export function openSQLite(databasePath = resolve(process.env.HIBR_DATABASE ?? ".library-data/library.sqlite")) {
  if (databasePath !== ":memory:") mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(databasePath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL, recovery TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id),
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id),
      book_id TEXT NOT NULL, due_date TEXT NOT NULL, returned_at TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_loan
      ON loans(account_id, book_id) WHERE returned_at IS NULL;
  `);

  const migrations = new URL("./migrations/", import.meta.url);
  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec("CREATE TABLE IF NOT EXISTS hibr_migrations (name TEXT PRIMARY KEY)");
    const record = db.prepare("INSERT OR IGNORE INTO hibr_migrations VALUES (?)");
    for (const name of readdirSync(migrations).sort()) {
      if (name.endsWith(".sql") && !name.startsWith("001_") && !name.startsWith("003_") && record.run(name).changes) {
        db.exec(readFileSync(new URL(name, migrations), "utf8"));
      }
    }
    const seed = db.prepare("INSERT OR IGNORE INTO books (id,title,author,category,cover,url,position) VALUES (?,?,?,?,?,?,?)");
    catalog.forEach((book, index) => seed.run(book.id, book.title, book.author ?? null, book.category, book.cover, book.url, index));
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    db.close();
    throw error;
  }

  // No await inside a SQLite transaction on this shared synchronous connection.
  function query(sql, values = []) {
    const statement = db.prepare(sql);
    const params = Object.fromEntries(values.map((value, i) => [`$${i + 1}`, value]));
    return statement.all(params);
  }

  return {
    query,
    books: () => query("SELECT id, title, author, category, cover, url FROM books ORDER BY position, id"),
    hasBook: (id) => query("SELECT id FROM books WHERE id = $1", [id]).length > 0,
    batch(statements) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const results = statements.map(([sql, values]) => query(sql, values));
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close(),
  };
}
