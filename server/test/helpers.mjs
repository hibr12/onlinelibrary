import { createServer } from "node:http";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { createLibraryMiddleware } from "../library.mjs";
import { openSQLite } from "../sqlite.mjs";
import { openPostgres } from "../postgres.mjs";

export const checkout = { book: "fiction-dertogada", "return date": "2099-01-01" };

export async function library(t) {
  const db = process.env.TEST_DATABASE_URL
    ? openPostgres(process.env.TEST_DATABASE_URL) : openSQLite(":memory:");
  const api = createLibraryMiddleware(db);
  const server = createServer(api).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await api.close();
  });

  function browser() {
    let cookie = "";
    return async function request(path, data, status = 200, headers = {}) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/${path}`, {
        method: data === undefined ? "GET" : "POST",
        headers: { cookie, "Content-Type": "application/json", ...headers },
        body: typeof data === "string" ? data : JSON.stringify(data),
      });
      cookie = response.headers.get("set-cookie")?.split(";")[0] ?? cookie;
      const result = await response.json();
      assert.equal(response.status, status, path + ": " + (result.error ?? response.status));
      if (status >= 400) assert.ok(result.error);
      return result;
    };
  }

  async function reader() {
    const request = browser();
    const credentials = { name: "Reader", email: randomUUID() + "@example.invalid", password: randomUUID() };
    const { recoveryCode } = await request("register", credentials);
    return { request, credentials, recoveryCode };
  }
  async function librarian() {
    const staff = await reader();
    await db.query("INSERT INTO membership SELECT id, 'librarian' FROM accounts WHERE email = $1", [staff.credentials.email]);
    return staff.request;
  }

  return { browser, reader, librarian, db };
}
