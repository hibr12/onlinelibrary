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

test("saved books are private", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", checkout);
  const other = await reader();
  assert.deepEqual((await other.request("reading/favorites")).favorites, []);
});

test("removing favorites cannot affect another reader", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", checkout);
  const other = await reader();
  await other.request("reading/unsave", checkout);
  assert.equal((await request("reading/favorites")).favorites.length, 1);
});

test("unsaving removes the item from the shelf", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", checkout);
  await request("reading/unsave", checkout);
  assert.deepEqual((await request("reading/favorites")).favorites, []);
});

test("recommendations exclude favorites", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", checkout);
  assert.ok(!(await request("reading/picks")).picks.some(row => row.bookId === checkout.book));
});

test("recommendations exclude previously borrowed titles", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("loans", checkout);
  assert.ok(!(await request("reading/picks")).picks.some(row => row.bookId === checkout.book));
});

test("recommendations prioritize saved categories", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("reading/save", { book: "academic-general-physics" });
  assert.equal((await request("reading/picks")).picks[0].category, "Academic");
});

test("active loans stay out of return history", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("loans", checkout);
  assert.deepEqual((await request("reading/history")).history, []);
});

test("returned titles appear only in the borrower history", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("loans", checkout);
  const [loan] = (await request("loans")).loans;
  await request("loans/" + loan.id + "/return", {});
  assert.equal((await request("reading/history")).history[0].bookId, checkout.book);
  assert.deepEqual((await (await reader()).request("reading/history")).history, []);
});

test("journal entries retain notes and progress", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const entry = { ...checkout, progress: 75, note: "Private" };
  await request("reading/record", entry);
  const [row] = (await request("reading/journal")).journal;
  assert.equal(row.note, entry.note);
  assert.equal(row.progress, entry.progress);
});

test("journal updates replace previous progress", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const entry = { ...checkout, progress: 75, note: "Private" };
  await request("reading/record", entry);
  await request("reading/record", { ...entry, progress: 100 });
  assert.deepEqual((await request("reading/journal")).journal.map(r => r.progress), [100]);
});

test("private notes cannot be read by other members", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const entry = { ...checkout, progress: 75, note: "Private" };
  await request("reading/record", entry);
  const other = await reader();
  assert.deepEqual((await other.request("reading/journal")).journal, []);
});

test("private notes cannot be erased by other members", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const entry = { ...checkout, progress: 75, note: "Private" };
  await request("reading/record", entry);
  const other = await reader();
  await other.request("reading/erase", checkout);
  assert.equal((await request("reading/journal")).journal.length, 1);
});

test("erasing a journal removes the saved note", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const entry = { ...checkout, progress: 75, note: "Private" };
  await request("reading/record", entry);
  await request("reading/erase", checkout);
  assert.deepEqual((await request("reading/journal")).journal, []);
});
