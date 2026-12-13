import test from "node:test";
import { library } from "./helpers.mjs";

// Each route has its own access policy. Exercise it through the actual HTTP server.
const cases = [];
function check(method, route, actor, status) {
  cases.push({ method, route, actor, status });
}

test("access policies", async t => {
  const { browser, reader, librarian, db } = await library(t);
  const suspended = await reader();
  await db.query("INSERT INTO membership SELECT id, 'suspended' FROM accounts WHERE email = $1", [suspended.credentials.email]);
  const clients = {
    guest: browser(),
    reader: (await reader()).request,
    suspended: suspended.request,
    librarian: await librarian(),
  };
  for (const { method, route, actor, status } of cases) {
    await t.test(`${actor} ${method} ${route} → ${status}`, async () => {
      await clients[actor](route, method === "GET" ? undefined : {}, status);
    });
  }
});
check("GET", "staff/summary", "guest", 401);
check("GET", "staff/summary", "reader", 403);
check("GET", "staff/summary", "suspended", 403);
check("GET", "staff/summary", "librarian", 200);
check("GET", "staff/members", "guest", 401);
check("GET", "staff/members", "reader", 403);
check("GET", "staff/members", "suspended", 403);
check("GET", "staff/members", "librarian", 200);
check("GET", "staff/loans", "guest", 401);
check("GET", "staff/loans", "reader", 403);
check("GET", "staff/loans", "suspended", 403);
check("GET", "staff/loans", "librarian", 200);
check("POST", "staff/create", "guest", 401);
check("POST", "staff/create", "reader", 403);
check("POST", "staff/create", "suspended", 403);
check("POST", "staff/edit", "guest", 401);
check("POST", "staff/edit", "reader", 403);
check("POST", "staff/edit", "suspended", 403);
check("POST", "staff/suspend", "guest", 401);
check("POST", "staff/suspend", "reader", 403);
check("POST", "staff/suspend", "suspended", 403);
check("POST", "staff/restore", "guest", 401);
check("POST", "staff/restore", "reader", 403);
check("POST", "staff/restore", "suspended", 403);
check("POST", "staff/return", "guest", 401);
check("POST", "staff/return", "reader", 403);
check("POST", "staff/return", "suspended", 403);
check("GET", "loans", "guest", 401);
check("GET", "loans", "suspended", 200);
check("POST", "loans", "guest", 401);
check("POST", "loans", "suspended", 403);
check("POST", "loans/1/return", "guest", 401);
check("POST", "staff/stock", "guest", 401);
check("POST", "staff/stock", "reader", 403);
check("POST", "staff/stock", "suspended", 403);
check("GET", "staff/queue", "guest", 401);
check("GET", "staff/queue", "reader", 403);
check("GET", "staff/queue", "suspended", 403);
check("GET", "staff/queue", "librarian", 200);
check("GET", "reservations", "guest", 401);
check("GET", "reservations", "reader", 200);
check("GET", "reservations", "suspended", 200);
check("POST", "reservations", "guest", 401);
check("POST", "reservations", "suspended", 403);
check("POST", "reservations/cancel", "guest", 401);
check("GET", "reading/favorites", "guest", 401);
check("GET", "reading/favorites", "suspended", 200);
check("GET", "reading/favorites", "reader", 200);
check("GET", "reading/history", "guest", 401);
check("GET", "reading/history", "suspended", 200);
check("GET", "reading/history", "reader", 200);
check("GET", "reading/picks", "guest", 401);
check("GET", "reading/picks", "suspended", 200);
check("GET", "reading/picks", "reader", 200);
check("GET", "reading/journal", "guest", 401);
check("GET", "reading/journal", "suspended", 200);
check("GET", "reading/journal", "reader", 200);
check("POST", "reading/save", "guest", 401);
check("POST", "reading/unsave", "guest", 401);
check("POST", "reading/record", "guest", 401);
check("POST", "reading/erase", "guest", 401);
check("GET", "reviews/mine", "guest", 401);
check("GET", "reviews/mine", "reader", 200);
check("GET", "reviews/mine", "suspended", 200);
check("GET", "reviews/book/fiction-dertogada", "guest", 200);
check("GET", "reviews/book/fiction-dertogada", "reader", 200);
check("POST", "reviews/publish", "guest", 401);
check("POST", "reviews/publish", "suspended", 403);
check("POST", "reviews/remove", "guest", 401);
check("POST", "reviews/report", "guest", 401);
check("GET", "staff/reports", "guest", 401);
check("GET", "staff/reports", "reader", 403);
check("GET", "staff/reports", "suspended", 403);
check("GET", "staff/reports", "librarian", 200);
check("POST", "staff/moderate", "guest", 401);
check("POST", "staff/moderate", "reader", 403);
check("POST", "staff/moderate", "suspended", 403);
check("POST", "staff/dismiss", "guest", 401);
check("POST", "staff/dismiss", "reader", 403);
check("POST", "staff/dismiss", "suspended", 403);
