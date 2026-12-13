import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

test("favorite writes are idempotent", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", checkout);
  await request("reading/save", checkout);
  assert.equal((await request("reading/favorites")).favorites.length, 1);
});
