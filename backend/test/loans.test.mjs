import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

test("checkout preserves the due date and supports borrowing after return", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("loans", checkout);
  const [loan] = (await request("loans")).loans;
  assert.equal(loan.dueDate, checkout["return date"]);
  await request("loans/" + loan.id + "/return", {});
  assert.deepEqual((await request("loans")).loans, []);
  await request("loans", checkout);
});

test("two readers cannot inspect or return each others loans", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  const other = await reader();
  await request("loans", checkout);
  const [loan] = (await request("loans")).loans;
  assert.deepEqual((await other.request("loans")).loans, []);
  await other.request("loans/" + loan.id + "/return", {}, 404);
  assert.deepEqual((await request("loans")).loans, [loan]);
});

test("an active loan blocks duplicate checkout", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  await request("loans", checkout);
  await request("loans", checkout, 409);
  assert.equal((await request("loans")).loans.length, 1);
});

test("invalid or past dates never create loans", async t => {
  const { reader } = await library(t);
  const { request } = await reader();
  for (const date of ["2000-01-01", "2099-02-29", "next week"]) {
    await request("loans", { ...checkout, "return date": date }, 400);
  }
  assert.deepEqual((await request("loans")).loans, []);
});
