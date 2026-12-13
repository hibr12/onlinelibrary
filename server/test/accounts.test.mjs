import test from "node:test";
import assert from "node:assert/strict";
import { library } from "./helpers.mjs";

test("registration establishes a session without disclosing hashes", async t => {
  const { reader } = await library(t);
  const { request, credentials: { name, email } } = await reader();
  assert.deepEqual(await request("session"), { account: { name, email } });
});

test("logout revokes access and permits a fresh login", async t => {
  const { reader } = await library(t);
  const { request, credentials } = await reader();
  await request("logout", {});
  assert.equal((await request("session")).account, null);
  assert.equal((await request("login", credentials)).account.email, credentials.email);
});
