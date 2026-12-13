import test from "node:test";
import { library, checkout } from "./helpers.mjs";

const book = {
  book: checkout.book, title: "New title", category: "Fiction",
  url: "https://example.org/read", cover: "/cover.jpg", author: "Writer",
};
const registration = { name: "Reader", email: "reader@example.invalid", password: "valid-password" };
const cases = [];
function reject(route, reason, data, status = 400, headers) {
  cases.push({ route, reason, data, status, headers });
}

test("invalid submissions", async t => {
  const { librarian, reader } = await library(t);
  const staff = await librarian();
  const member = (await reader()).request;
  for (const { route, reason, data, status, headers } of cases) {
    await t.test(route + " rejects " + reason, async () => {
      const send = route.startsWith("staff/") ? staff : member;
      await send(route, data, status, headers);
    });
  }
});
reject("staff/create", "blank titles", { ...book, title: "  " });
reject("staff/create", "titles over 200 characters", { ...book, title: "a".repeat(201) });
reject("staff/create", "unsupported collections", { ...book, category: "Other" });
reject("staff/create", "a non-text author", { ...book, author: 7 });
reject("staff/create", "oversized author names", { ...book, author: "a".repeat(151) });
reject("staff/create", "script source links", { ...book, url: "javascript:alert(1)" });
reject("staff/create", "malformed HTTPS links", { ...book, url: "https://" });
reject("staff/create", "plaintext remote covers", { ...book, cover: "http://example.org/a.jpg" });
reject("staff/create", "parent directory covers", { ...book, cover: "/../private.png" });
reject("staff/create", "inline cover markup", { ...book, cover: "data:image/svg+xml,test" });
reject("staff/create", "missing source", { ...book, url: undefined });
reject("staff/edit", "blank titles", { ...book, title: "  " });
reject("staff/edit", "titles over 200 characters", { ...book, title: "a".repeat(201) });
reject("staff/edit", "unsupported collections", { ...book, category: "Other" });
reject("staff/edit", "a non-text author", { ...book, author: 7 });
reject("staff/edit", "oversized author names", { ...book, author: "a".repeat(151) });
reject("staff/edit", "script source links", { ...book, url: "javascript:alert(1)" });
reject("staff/edit", "malformed HTTPS links", { ...book, url: "https://" });
reject("staff/edit", "plaintext remote covers", { ...book, cover: "http://example.org/a.jpg" });
reject("staff/edit", "parent directory covers", { ...book, cover: "/../private.png" });
reject("staff/edit", "inline cover markup", { ...book, cover: "data:image/svg+xml,test" });
reject("staff/edit", "missing source", { ...book, url: undefined });
reject("staff/edit", "missing book identifier", { ...book, book: undefined });
reject("staff/edit", "unknown book identifier", { ...book, book: "unknown-book" }, 404);
reject("staff/suspend", "zero member id", { member: 0 });
reject("staff/suspend", "fractional member id", { member: 1.5 });
reject("staff/suspend", "overflowing member id", { member: 2147483648 });
reject("staff/restore", "zero member id", { member: 0 });
reject("staff/restore", "fractional member id", { member: 1.5 });
reject("staff/restore", "overflowing member id", { member: 2147483648 });
reject("staff/return", "zero loan id", { loan: 0 });
reject("staff/return", "fractional loan id", { loan: 1.5 });
reject("staff/return", "overflowing loan id", { loan: 2147483648 });
reject("register", "blank names", { ...registration, name: " " });
reject("register", "oversized names", { ...registration, name: "x".repeat(121) });
reject("register", "missing email domain", { ...registration, email: "me@" });
reject("register", "email whitespace", { ...registration, email: "my name@example.org" });
reject("register", "empty password", { ...registration, password: "" });
reject("register", "short passwords", { ...registration, password: "short" });
reject("register", "oversized passwords", { ...registration, password: "a".repeat(129) });
reject("register", "database null bytes", { ...registration, name: "null\0byte" });
reject("loans", "unknown books", { ...checkout, book: "missing" });
reject("loans", "missing due date", { book: checkout.book });
reject("loans", "missing book", { "return date": checkout["return date"] });
reject("login", "malformed JSON", "{");
reject("login", "an array body", []);
reject("login", "null JSON", null);
reject("login", "oversized UTF-8 payloads", { name: "ሀ".repeat(1500) }, 413);
reject("login", "non JSON media", {}, 415, { "Content-Type": "text/plain" });
reject("login", "cross-site requests", {}, 403, { "sec-fetch-site": "cross-site" });
reject("staff/stock", "missing book", { copies: 1 });
reject("staff/stock", "unknown title", { book: "missing", copies: 1 }, 404);
reject("staff/stock", "missing copy count", checkout);
reject("staff/stock", "negative inventory", { ...checkout, copies: -1 });
reject("staff/stock", "fractional inventory", { ...checkout, copies: 0.5 });
reject("staff/stock", "excessive inventory", { ...checkout, copies: 100001 });
reject("staff/stock", "boolean copy count", { ...checkout, copies: true });
reject("staff/stock", "numeric strings", { ...checkout, copies: "5" });
reject("reservations", "missing book", {});
reject("reservations", "blank book", { book: " " });
reject("reservations", "overlong identifier", { book: "x".repeat(101) });
reject("reservations", "non-text book identifier", { book: 42 });
reject("reservations", "unknown book", { book: "absent" }, 404);
reject("reservations/cancel", "missing book", {});
reject("reservations/cancel", "blank book", { book: " " });
reject("reservations/cancel", "overlong identifier", { book: "x".repeat(101) });
reject("reservations/cancel", "non-text book identifier", { book: 42 });
reject("reservations/cancel", "unknown book", { book: "absent" }, 404);
reject("reading/save", "missing book", {});
reject("reading/save", "blank book", { book: " " });
reject("reading/save", "overlong identifier", { book: "x".repeat(101) });
reject("reading/save", "non-text book identifier", { book: 42 });
reject("reading/save", "unknown book", { book: "absent" }, 404);
reject("reading/unsave", "missing book", {});
reject("reading/unsave", "blank book", { book: " " });
reject("reading/unsave", "overlong identifier", { book: "x".repeat(101) });
reject("reading/unsave", "non-text book identifier", { book: 42 });
reject("reading/unsave", "unknown book", { book: "absent" }, 404);
reject("reading/record", "missing book", {});
reject("reading/record", "blank book", { book: " " });
reject("reading/record", "overlong identifier", { book: "x".repeat(101) });
reject("reading/record", "non-text book identifier", { book: 42 });
reject("reading/record", "unknown book", { book: "absent" }, 404);
reject("reading/record", "negative percentages", { ...checkout, progress: -1, note: "" });
reject("reading/record", "over 100 percent", { ...checkout, progress: 101, note: "" });
reject("reading/record", "fractional progress", { ...checkout, progress: 1.5, note: "" });
reject("reading/record", "missing progress", { ...checkout, progress: undefined, note: "" });
reject("reading/record", "boolean progress", { ...checkout, progress: true, note: "" });
reject("reading/record", "text progress", { ...checkout, progress: "52", note: "" });
reject("reading/record", "missing note", { ...checkout, progress: 50 });
reject("reading/record", "long notes", { ...checkout, progress: 50, note: "x".repeat(1001) });
reject("reading/record", "null bytes in notes", { ...checkout, progress: 50, note: "\0" });
reject("reading/erase", "missing book", {});
reject("reading/erase", "blank book", { book: " " });
reject("reading/erase", "overlong identifier", { book: "x".repeat(101) });
