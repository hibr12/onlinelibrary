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

test("suspension applies to an existing session", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  const { members } = await staff("staff/members");
  const id = members.find(m => m.email === member.credentials.email).id;
  await staff("staff/suspend", { member: id });
  await member.request("loans", checkout, 403);
});

test("restoration resumes checkout immediately", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  const { members } = await staff("staff/members");
  const id = members.find(m => m.email === member.credentials.email).id;
  await staff("staff/suspend", { member: id });
  await staff("staff/restore", { member: id });
  await member.request("loans", checkout);
});

test("suspension permits existing loans to be returned", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  const { members } = await staff("staff/members");
  const id = members.find(m => m.email === member.credentials.email).id;
  await member.request("loans", checkout);
  await staff("staff/suspend", { member: id });
  const [loan] = (await member.request("loans")).loans;
  await member.request("loans/" + loan.id + "/return", {});
});

test("member controls cannot suspend librarians", async t => {
  const { librarian } = await library(t);
  const staff = await librarian();
  const { members } = await staff("staff/members");
  await staff("staff/suspend", { member: members.find(m => m.role === "librarian").id }, 409);
});

test("librarian check-in is reflected on the reader account", async t => {
  const { reader, librarian } = await library(t);
  const staff = await librarian();
  const member = await reader();
  await member.request("loans", checkout);
  const { loans } = await staff("staff/loans");
  const loan = loans.find(l => l.email === member.credentials.email);
  await staff("staff/return", { loan: loan.id });
  assert.deepEqual((await member.request("loans")).loans, []);
  await staff("staff/return", { loan: loan.id }, 404);
});

test("staff publication appears in the public collection", async t => {
  const { librarian, browser } = await library(t);
  const staff = await librarian();
  const values = { title: "Staff test", category: "Fiction", url: "https://example.org/read", cover: "/book.png" };
  const { id } = await staff("staff/create", values);
  const { books } = await browser()("books");
  assert.equal(books.find(b => b.id === id).title, values.title);
});

test("edits keep the same catalog reference", async t => {
  const { librarian, browser } = await library(t);
  const staff = await librarian();
  const values = { title: "Staff test", category: "Fiction", url: "https://example.org/read", cover: "/book.png" };
  const { id } = await staff("staff/create", values);
  await staff("staff/edit", { ...values, title: "Revised", book: id });
  const { books } = await browser()("books");
  assert.equal(books.find(b => b.id === id).title, "Revised");
});
