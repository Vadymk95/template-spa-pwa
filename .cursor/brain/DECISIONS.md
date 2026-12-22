# Decisions

Only decisions that are true today, and only where the next reader would otherwise undo the choice. The rule for each is in `AGENTS.md`; this file holds the reason and the way back. An entry that stops being true is edited or deleted. History is in `git log -p -- .cursor/brain/DECISIONS.md`, and everything older is under the tag `before-diet`.

## One request client, with a schema

`request(path, schema, init)` in `src/shared/api/client.ts` sends the token, reads and sends JSON, turns a non-2xx answer into `ApiError` (status and server message), checks the body against the schema, accepts an empty 204 and passes an abort through. Before, one client checked the answer and sent no token, and the other sent the token and checked nothing.

- A wrong shape fails at receive time, not as `undefined` or `NaN` in a render. `z.infer` gives the types, so they are written once.
- A 4xx carries its status, so the query client's retry rule can skip it: before, a 404 was retried like a 500. An abort is re-thrown unchanged, so TanStack Query treats it as a cancellation.
- Schemas duplicate the backend's types. That is fine for one team; with a finished contract take the types from OpenAPI instead.
- Not worth it for tRPC or GraphQL with codegen, a throwaway prototype, or high-frequency polling.

## The demo sign-in is not for production

`src/shared/session.ts` keeps a mock bearer token in `localStorage` and `client.ts` sends it as `Authorization`. It exists so the guarded route and the profile sample work with no backend. Replace it before shipping: the token is an `HttpOnly; Secure; SameSite=Lax` cookie set by the server, the app never reads or stores it, and identity comes from an endpoint (`GET /me` shaped). Anything in `localStorage` is readable by every script on the page. Moving to a cookie means `credentials: 'include'` in the client and a CSRF token from the server.

## The worker precaches and prompts; it never caches API answers

`vite.config.ts` uses vite-plugin-pwa in `generateSW` mode with `registerType: 'prompt'`, no `runtimeCaching` and `injectRegister: 'inline'`. A hashed build needs no time-based cache, and a cached API answer after login would reach the next user of the device. `autoUpdate` reloads open tabs and loses form input; the prompt lets the person choose. Switching between the two after launch breaks installed clients (vite-plugin-pwa issues 228 and 438), so it is decided once. Registration is inlined into `index.html` so it runs before React and i18n; `'auto'` would skip injection because the app imports `virtual:pwa-register/react`. Add `runtimeCaching` only for third-party or cross-origin assets, never for an authenticated response.

## The CSP hashes the built inline script, and zod runs jitless

The CSP is deny-by-default and has neither `unsafe-eval` nor `unsafe-inline`. `script-src` allows the one inline script, the worker registration, by the `sha256` of the final `dist/index.html`: computed at build and again per request under `vite preview`, so no nonce or server route is needed. A second inline script changes the hash set, and `e2e/security-headers.spec.ts` expects exactly one. Zod 4 checks for JIT support with `new Function`; under that policy the call is a violation, so zod runs with `jitless: true`, at no cost these small schemas can feel. The way back, allowing `unsafe-eval`, widens the policy for every script on the page, so it was rejected. The failure and the files that hold the rule: `AGENTS.md`, Recorded failures.

## Tailwind scans an allowlist

Automatic class detection is off (`source(none)`), `@source` lines name `src`, and `@source not` lines keep test files and `src/test` out. Detection by default scans every file under the project root, Markdown and hidden folders included, and shipped a utility class from a script, a unit test and a rules file in a measured build. The price: a new top-level folder that holds class names, or `index.html` the day it carries a utility class, needs its own `@source` line, or its utilities silently do not ship. `scripts/tailwind-sources.test.mjs` builds the real stylesheet and pins both directions.

## Inter is self-hosted

`webFontUrls` in `app.config.ts` holds the Inter stylesheet, so the build downloads and bundles the font: no runtime request to the font host, and the CSP keeps `font-src 'self'`. The worker precaches the woff2 files, so the font works offline. With the list empty, every machine falls back to its own sans-serif and page geometry differs between a laptop and a CI image (3557 px against 3282 px high at 390 px wide, measured). The build needs the network for the font host.

## Held versions

Each hold is an `ignore` in `.github/dependabot.yml`. Lift it, and delete the ignore, in the same commit.

- **`msw` 2.x.** `@vitest/mocker` peers `msw ^2.4.9` and its browser entry imports `msw/core/http`, which msw 3 removed. An override of the peer would hide a real break.
- **`typescript` `~6.0.x`.** `typescript-eslint` 8 peers `typescript <6.1.0`, so 6.1 or 7 fails `npm install` and `npm ci` with ERESOLVE.
- **`eslint` and `@eslint/js` 10.x.** `eslint-plugin-react` and `eslint-plugin-jsx-a11y` peer older ESLint, so each has an `overrides` entry mapping its `eslint` peer to `$eslint`. A blanket `--legacy-peer-deps` is no posture for a repository with a hardened `.npmrc`.
- **`@types/node` 24.x** follows `engines.node`.

## The first-load budget, and no "total JS"

`.size-limit.js` has one row for everything `dist/index.html` loads at first open (its script and modulepreload tags) and one row per other chunk, all with the same limit. A "total JS" row grows with every page and runs out by the second or third, so it was dropped. The worker downloads every chunk at install, so a first-load budget does not bound the precache: that is accepted, and the per-chunk limit is what catches a heavy lazy import. An empty first-load list is red, so the budget cannot pass by measuring nothing. A budget moves once, with the cause named, never to fit drift.

## Browser tests: Chromium, against the built app

`npm run test:e2e` always runs `vite preview` and Chromium, with 2 workers. The CSP guard and the axe scan only see a real browser, and the service worker only exists in a build. Specs block service workers by default (`page.route` cannot see a request a worker answers); the service-worker spec opts back in. Firefox and WebKit are dropped; a rendering difference is something to measure by hand when a project cares. The dev server runs no CSP and no worker, so the specs never use it.

## CI: two jobs, no condition

`verify` runs the same `npm run verify` the pre-push hook runs, plus a full `npm audit`; `secrets` runs gitleaks over the whole history. Neither has an `if`: a skipped job reports success, so a condition on a required check is a hole. Nothing runs on a push to the default branch. A ruleset needs a public repository or a paid plan; on a free private repository the checks are a habit, not a rule.
