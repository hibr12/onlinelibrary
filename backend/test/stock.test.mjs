import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

async function fixture(t, copies = 1) {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const { id } = await staff("staff/create", {
    title: "Limited", category: "Academic", url: "https://example.org", cover: "/cover.jpg",
  });
  const item = { ...checkout, book: id };
  const stock = (copies, status) => staff("staff/stock", { book: id, copies }, status);
  await stock(copies);
  const a = (await reader()).request;
  const b = (await reader()).request;
  async function checkIn() {
    const [loan] = (await a("loans")).loans;
    await a("loans/" + loan.id + "/return", {});
  }
  return { a, b, item, stock, checkIn, staff };
}

test("zero copies blocks checkout", async t => {
  const { a, item } = await fixture(t, 0);
  await a("loans", item, 409);
});

test("the last copy cannot be checked out twice", async t => {
  const { a, b, item } = await fixture(t, 1);
  await a("loans", item);
  await b("loans", item, 409);
});

test("concurrent checkout cannot oversubscribe a single copy", async t => {
  const { a, b, item } = await fixture(t, 1);
  const attempts = await Promise.allSettled([a("loans", item), b("loans", item)]);
  assert.equal(attempts.filter(r => r.status === "fulfilled").length, 1);
  assert.equal((await a("loans")).loans.length + (await b("loans")).loans.length, 1);
});

test("stock reduction respects active loans", async t => {
  const { a, item, stock } = await fixture(t, 1);
  await a("loans", item);
  await stock(0, 409);
});

test("available titles do not accept reservations", async t => {
  const { a, item } = await fixture(t, 1);
  await a("reservations", item, 409);
});

test("current borrowers cannot join the queue", async t => {
  const { a, item } = await fixture(t, 1);
  await a("loans", item);
  await a("reservations", item, 409);
});

test("duplicate holds are rejected", async t => {
  const { a, item } = await fixture(t, 0);
  await a("reservations", item);
  await a("reservations", item, 409);
});

test("rank follows reservation order", async t => {
  const { a, b, item } = await fixture(t, 0);
  await b("reservations", item);
  await a("reservations", item);
  assert.equal((await a("reservations")).reservations[0].rank, 2);
});

test("cancellation moves the next reader forward", async t => {
  const { a, b, item } = await fixture(t, 0);
  await a("reservations", item);
  await b("reservations", item);
  await a("reservations/cancel", item);
  assert.equal((await b("reservations")).reservations[0].rank, 1);
});

test("other accounts cannot cancel a hold", async t => {
  const { a, b, item } = await fixture(t, 0);
  await a("reservations", item);
  await b("reservations/cancel", item, 404);
  assert.equal((await a("reservations")).reservations.length, 1);
});

test("returns release a copy to the first waiting reader", async t => {
  const { a, b, item, checkIn } = await fixture(t, 1);
  await a("loans", item);
  await b("reservations", item);
  await checkIn();
  await a("loans", item, 409);
  await b("loans", item);
  assert.deepEqual((await b("reservations")).reservations, []);
});

test("new stock honors priority before walk-ins", async t => {
  const { a, b, item, stock } = await fixture(t, 0);
  await a("reservations", item);
  await b("reservations", item);
  await stock(1);
  await b("loans", item, 409);
  await a("loans", item);
});

test("unlimited stock clears obsolete holds", async t => {
  const { a, item, stock } = await fixture(t, 0);
  await a("reservations", item);
  await stock(null);
  assert.deepEqual((await a("reservations")).reservations, []);
  await a("loans", item);
});

test("staff queue contains the requesting reader", async t => {
  const { a, item, staff } = await fixture(t, 0);
  await a("reservations", item);
  const { account } = await a("session");
  assert.ok((await staff("staff/queue")).reservations.some(r => r.email === account.email));
});

test("two newly available copies serve both waiting readers", async t => {
  const { a, b, item, stock } = await fixture(t, 0);
  await a("reservations", item);
  await b("reservations", item);
  await stock(2);
  await b("loans", item);
  await a("loans", item);
});

test("suspension releases pending reservations", async t => {
  const { a, item, staff } = await fixture(t, 0);
  await a("reservations", item);
  const { account } = await a("session");
  const member = (await staff("staff/members")).members.find(m => m.email === account.email);
  await staff("staff/suspend", { member: member.id });
  assert.deepEqual((await a("reservations")).reservations, []);
});
