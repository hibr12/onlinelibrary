import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

async function setup(t) {
  const { reader, browser, librarian } = await library(t);
  const { request: author } = await reader();
  const values = { book: checkout.book, rating: 5, body: "A good read." };
  const { id } = await author("reviews/publish", values);
  const path = "reviews/book/" + values.book;
  const guest = browser();
  const find = async (send = guest) => (await send(path)).reviews.find(row => row.id === id);
  const report = { review: id, reason: "Test report" };
  return { author, reader, librarian, values, id, find, report, guest };
}

test("guest review payloads omit account identifiers", async t => {
  const { find } = await setup(t);
  assert.deepEqual(Object.keys(await find()).sort(), ["body", "id", "mine", "rating", "updated"]);
});

test("authors can identify their own reviews", async t => {
  const { author, find } = await setup(t);
  assert.equal((await find(author)).mine, 1);
});

test("other readers see no ownership controls", async t => {
  const { reader, find } = await setup(t);
  assert.equal((await find((await reader()).request)).mine, 0);
});

test("revising a rating retains its identifier", async t => {
  const { author, values, id, find } = await setup(t);
  assert.equal((await author("reviews/publish", { ...values, rating: 2 })).id, id);
  assert.equal((await find()).rating, 2);
});

test("star-only contributions are allowed", async t => {
  const { author, values, find } = await setup(t);
  await author("reviews/publish", { ...values, body: "" });
  assert.equal((await find()).body, "");
});

test("personal review history excludes other authors", async t => {
  const { reader } = await setup(t);
  assert.deepEqual((await (await reader()).request("reviews/mine")).reviews, []);
});

test("author history includes the correct title", async t => {
  const { author } = await setup(t);
  assert.equal((await author("reviews/mine")).reviews[0].bookId, checkout.book);
});

test("deleting a review removes it from public listings", async t => {
  const { author, id, find } = await setup(t);
  await author("reviews/remove", { review: id });
  assert.equal(await find(), undefined);
});

test("other members cannot delete a rating", async t => {
  const { reader, id, find } = await setup(t);
  await (await reader()).request("reviews/remove", { review: id }, 404);
  assert.ok(await find());
});

test("self-reporting is rejected", async t => {
  const { author, report } = await setup(t);
  await author("reviews/report", report, 409);
});

test("duplicate reports are refused", async t => {
  const { reader, report } = await setup(t);
  const { request } = await reader();
  await request("reviews/report", report);
  await request("reviews/report", report, 409);
});

test("reporting preserves public access until moderation", async t => {
  const { reader, report, find } = await setup(t);
  await (await reader()).request("reviews/report", report);
  assert.ok(await find());
});

test("staff cannot moderate unreported content", async t => {
  const { librarian, report, find } = await setup(t);
  await (await librarian())("staff/moderate", report, 404);
  assert.ok(await find());
});

test("staff can see report reasons", async t => {
  const { reader, librarian, report } = await setup(t);
  await (await reader()).request("reviews/report", report);
  const { reports } = await (await librarian())("staff/reports");
  assert.ok(reports.some(row => row.id === report.review && row.reason === report.reason));
});

test("dismissing flags retains the original review", async t => {
  const { reader, librarian, report, find } = await setup(t);
  await (await reader()).request("reviews/report", report);
  const staff = await librarian();
  await staff("staff/dismiss", report);
  await staff("staff/moderate", report, 404);
  assert.ok(await find());
});

test("moderation removes flagged reviews", async t => {
  const { reader, librarian, report, find } = await setup(t);
  await (await reader()).request("reviews/report", report);
  await (await librarian())("staff/moderate", report);
  assert.equal(await find(), undefined);
});

test("author removal clears pending reports", async t => {
  const { author, reader, librarian, report } = await setup(t);
  await (await reader()).request("reviews/report", report);
  await author("reviews/remove", report);
  await (await librarian())("staff/dismiss", report, 404);
});

test("nonexistent book review feeds return 404", async t => {
  const { guest } = await setup(t);
  await guest("reviews/book/unknown-title", undefined, 404);
});
