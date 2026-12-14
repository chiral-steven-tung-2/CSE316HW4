# Playlister HW4

Use Node.js 22.12+ (22.x) or Node.js 24+. Run `npm ci` separately in
`Playlister_HW4/client` and `Playlister_HW4/server`.
Run `npm audit` in both directories to check all locked dependencies.

## Client

`npm start` serves http://localhost:3000. `npm run build` writes production
files to `build/`. Vite replaces Create React App; `index.html` is now in the
client root, static assets stay in `public/`, and JSX in `.js` files still
works. Build configuration is in `vite.config.mjs`; `eject` no longer applies.
For non-root deployments, pass `-- --base=/your-path/` to the build command
and configure the host's SPA fallback.

`npm test` runs the client smoke test with Vitest.
`npm run test:watch` enables watch mode. Axios has been upgraded to its
patched 1.x release.

## Server

Set `DB_CONNECT` and a strong `JWT_SECRET` in the environment or a local
`.env` file. Keep these values out of Git. `PORT` defaults to 4000.
Run `npm start` for the API, or `npm test` for database-independent controller
migration tests.

Mongoose 9 and its MongoDB driver 7 require MongoDB 4.2 or newer. Database
calls now use promises instead of removed callbacks. JWT signing and
verification use the patched jsonwebtoken 9 release.
