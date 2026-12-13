import test from "node:test";
import assert from "node:assert/strict";
import { library, checkout } from "./helpers.mjs";

test("staff directory identifies ordinary members", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  const { members } = await staff("staff/members");
  const id = members.find(m => m.email === member.credentials.email).id;
  assert.equal(members.find(m => m.id === id).role, "reader");
});

test("directory omits authentication material", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  const { members } = await staff("staff/members");
  const id = members.find(m => m.email === member.credentials.email).id;
  assert.deepEqual(Object.keys(members.find(m => m.id === id)).sort(), ["active", "email", "id", "name", "role"]);
});
