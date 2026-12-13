import test from "node:test";
import assert from "node:assert/strict";
import { library } from "./helpers.mjs";

test("registration establishes a session without disclosing hashes", async t => {
  const { reader } = await library(t);
  const { request, credentials: { name, email } } = await reader();
  assert.deepEqual(await request("session"), { account: { name, email, role: "reader" } });
});

test("logout revokes access and permits a fresh login", async t => {
  const { reader } = await library(t);
  const { request, credentials } = await reader();
  await request("logout", {});
  assert.equal((await request("session")).account, null);
  assert.equal((await request("login", credentials)).account.email, credentials.email);
});

test("email uniqueness ignores case", async t => {
  const { reader, browser } = await library(t);
  const { credentials } = await reader();
  const guest = browser();
  await guest("register", { ...credentials, email: credentials.email.toUpperCase() }, 409);
  assert.equal((await guest("session")).account, null);
});

test("invalid passwords cannot start sessions", async t => {
  const { reader, browser } = await library(t);
  const { credentials } = await reader();
  const guest = browser();
  await guest("login", { ...credentials, password: "wrong" }, 401);
  assert.equal((await guest("session")).account, null);
});

test("reset rotates the recovery code and revokes all sessions", async t => {
  const { reader, browser } = await library(t);
  const { credentials, recoveryCode, request } = await reader();
  const second = browser();
  await second("login", credentials);
  const reset = { ...credentials, password: "changed-password", "recovery code": recoveryCode };
  assert.notEqual((await request("reset", reset)).recoveryCode, recoveryCode);
  assert.equal((await second("session")).account, null);
  await request("reset", reset, 400);
  await request("login", credentials, 401);
  await request("login", reset);
});

test("expired tokens stop authenticating even before cleanup", async t => {
  const { reader, db } = await library(t);
  const { credentials, request } = await reader();
  await db.query("UPDATE sessions SET expires = 0 WHERE account_id IN (SELECT id FROM accounts WHERE email = $1)", [credentials.email]);
  assert.equal((await request("session")).account, null);
});

test("failed registration does not revoke a valid login", async t => {
  const { reader } = await library(t);
  const { request, credentials } = await reader();
  await request("register", credentials, 409);
  assert.equal((await request("session")).account.email, credentials.email);
});

test("profile fields cannot assign librarian privileges", async t => {
  const { browser } = await library(t);
  const request = browser();
  const values = { email: crypto.randomUUID() + "@example.invalid", name: "Reader", password: crypto.randomUUID(), role: "librarian" };
  await request("register", values);
  assert.equal((await request("session")).account.role, "reader");
  await request("staff/summary", undefined, 403);
});
