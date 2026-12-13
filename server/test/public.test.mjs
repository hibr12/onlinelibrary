import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

test("catalog is available to guests", async t => {
  const { browser } = await library(t);
  const { books } = await browser()("books");
  assert.ok(books.some(book => book.id === checkout.book && book.title === "DertoGada"));
});

test("readiness probes the migrated schema", async t => {
  const { browser } = await library(t);
  assert.deepEqual(await browser()("health"), { status: "ok" });
});

test("unknown API paths return JSON errors", async t => {
  const { browser } = await library(t);
  await browser()("unknown", undefined, 404);
});
