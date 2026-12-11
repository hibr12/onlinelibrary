# Hibr Library

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Vite serves the React application and its same-origin library API. For a local check of the production bundle, run `npm run build` followed by `npm run preview`. Run `npm run lint` to check the frontend source.

The SQLite database is created at `.library-data/library.sqlite`. Set `HIBR_DATABASE` to use a different database file. Keep the database on persistent storage if account and loan records need to survive a move or redeploy.

Browse or search the catalog without signing in. Register to borrow and return books, and keep the recovery code shown at registration to reset your password. Checkout records a free demo loan and the requested return date. Book sources open on external sites.
