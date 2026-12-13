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
