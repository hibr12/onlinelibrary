import { openPostgres } from "./postgres.mjs";
import { openSQLite } from "./sqlite.mjs";

const [email, role] = process.argv.slice(2);
if (!email || !["reader", "librarian"].includes(role)) {
  throw new Error("Usage: npm run member:role -- EMAIL reader|librarian");
}
const db = process.env.DATABASE_URL ? openPostgres(process.env.DATABASE_URL) : openSQLite();
try {
  const [user] = await db.query("SELECT id FROM accounts WHERE email = $1", [email.trim().toLowerCase()]);
  if (!user) throw new Error("Register the member first.");
  if (role === "reader") {
    await db.query("DELETE FROM membership WHERE account_id = $1", [user.id]);
  } else {
    await db.query(`INSERT INTO membership VALUES ($1, 'librarian')
      ON CONFLICT (account_id) DO UPDATE SET role = 'librarian'`, [user.id]);
  }
  console.log("Role updated. Reload the library to see the change.");
} finally {
  await db.close();
}
