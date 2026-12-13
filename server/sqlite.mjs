import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { catalog } from "../src/catalog.js";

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

  // No await inside a SQLite transaction on this shared synchronous connection.
  function query(sql, values = []) {
    const statement = db.prepare(sql);
    const params = Object.fromEntries(values.map((value, i) => [`$${i + 1}`, value]));
    return statement.all(params);
  }

  return {
    query,
    books: () => catalog,
    hasBook: (id) => catalog.some(book => book.id === id),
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
