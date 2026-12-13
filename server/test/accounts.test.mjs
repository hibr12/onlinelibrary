import test from "node:test";
import assert from "node:assert/strict";
import { library } from "./helpers.mjs";

test("registration establishes a session without disclosing hashes", async t => {
  const { reader } = await library(t);
  const { request, credentials: { name, email } } = await reader();
  assert.deepEqual(await request("session"), { account: { name, email } });
});
