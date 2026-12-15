# Hibr Library

React/Vite frontend code lives in `frontend/`; Express and database code lives in
`backend/`. The project uses PostgreSQL on Node.js 24. Run `npm ci` from the
project root.

## PostgreSQL setup

Create a dedicated empty PostgreSQL database. Copy `.env.example` to `.env` and
set DATABASE_URL to the connection URL for that database. Its format is
`postgresql://<database-user>:<password>@<host>:<port>/<database>`; use values
from your PostgreSQL setup, not the placeholders literally. For a local
installation, create a PostgreSQL login role and database (for example,
`hibr_app` owning `hibr`), then set the role's password in `.env`. The sample
URL has no credentials; change the host or port to match your PostgreSQL
server. URL-encode any reserved characters in the password. For hosted
databases, use the provider's verified TLS connection URL. Never put
credentials in a VITE_ variable, commit `.env`, or paste credentials into chat.

On Windows, run `Copy-Item .env.example .env` from the project root and edit
`.env` locally. `npm start` and the Vite config load this project-root file.
`DATABASE_URL` is required for PostgreSQL; `HOST` and `PORT` are optional and
default to `127.0.0.1` and `3000`.

Run these commands against the selected database before starting the app.

```sh
npm run db:migrate
npm run db:seed
npm run dev
```

Migrations are ordered and transactional. Seeding adds missing books without
overwriting existing records. The backend, Vite dev server, and preview share
the same API. Without DATABASE_URL they use local SQLite at
.library-data/library.sqlite (or HIBR_DATABASE). Switching databases does not
transfer accounts or loans. A configured but unreachable PostgreSQL database
does not silently fall back to SQLite.
The PostgreSQL migration set currently contains 11 ordered files covering
accounts/sessions, books, loans, membership, inventory, reservations,
availability, favorites, journal, reviews, and reports. The standalone server
checks that the complete schema is present before it listens.

## Standalone server

Run `npm run build` followed by `npm start`. The server serves dist and /api
together, using PostgreSQL when DATABASE_URL is configured and SQLite
otherwise. HOST defaults to 127.0.0.1 and PORT to 3000. Use a trusted TLS
reverse proxy for public deployments and forward X-Forwarded-Proto.
GET /api/health checks database connectivity.

## Checks

Run `npm run lint`, `npm run build` and `npm test`. The HTTP integration
suite uses in-memory SQLite by default. To run against PostgreSQL, migrate
and seed a disposable database and export TEST_DATABASE_URL pointing to it.
Tests create records. Never use a live database for tests.

Browse the catalog as a guest. Register to borrow or return books, and store
the recovery code securely. Loans are free demos and sources open externally.

## Librarian access

Register a normal account, then run
`npm run member:role -- member@example.org librarian` against the same database.
Verify ownership of the registered address before granting access. Reload to
see Library desk. Use `reader` in place of `librarian` to revoke privileges.
Staff can add and edit titles, find members, suspend or restore borrowing,
view overdue loans and check in books. Suspensions do not prevent returns.

### Stock and reservations

Books start with unlimited borrowing. Set a copy count under Library desk →
Inventory. Zero copies opens a waiting list. A returned copy is held for the
next reader until checkout or cancellation. Readers can review positions
under My loans → My reservations. Suspending a reader cancels pending holds.
Setting stock back to unlimited removes that title’s queue. Staff can check
pending requests under Queue.

## Reader features

My shelf includes favorites, returned loans, reviews, a private reading
journal, and six suggestions based on categories saved or borrowed. Only
available titles outside your saved and borrowed history are suggested.
Book pages accept one rating per reader. Review text is public without the
account name or email. Report reasons are visible to staff. Staff can dismiss
reports or remove the flagged review. Suspended accounts cannot post reviews.

## Deployment notes

The standalone server limits login, registration and password recovery to 30
requests per client IP in 15 minutes per process. Behind a reverse proxy the
proxy address is counted unless you configure a trusted proxy boundary. Use
a shared limiter at the edge for multiple instances. Vite is for local use.
Set HOST explicitly when binding inside containers. Apply migrations before
each release and check /api/health before directing traffic to a new server.
