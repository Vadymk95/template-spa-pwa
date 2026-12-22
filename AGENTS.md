# react-spa-pwa-foundation - agent guide

An installable React 19 + Vite 8 + TypeScript 6 single-page app: vite-plugin-pwa (Workbox), routing, Zustand, TanStack Query, i18next, Tailwind v4, Vitest and Playwright. Exact versions live in `package.json`.

This file is the only rule file. `CLAUDE.md` points here. Code is ground truth: a line here that disagrees with the code is stale, so follow the code and fix the line in the same change. Name a path or a symbol, never a line number.

## Commands

The scripts of `package.json`. `npm run verify` is the one check: the pre-push hook and CI both run it.

```bash
npm run dev            # Vite dev server, port 3000
npm run build          # production build into dist/
npm run preview        # serve dist/ on 4173
npm run typecheck      # tsc -b
npm run lint           # ESLint, zero warnings
npm run format:check   # Prettier, check only
npm run fix            # eslint --fix, then prettier --write
npm test               # vitest run
npm run test:watch     # vitest in watch mode
npm run test:coverage  # vitest run --coverage
npm run test:e2e       # Playwright, Chromium, 2 workers, against `vite preview` of the last build
npm run size           # size-limit budgets, needs a build first
npm run audit          # npm audit, production dependencies, high and critical
npm run hooks:check    # fails when git would skip the hooks
npm run prepare        # install the git hooks, once after cloning
npm run verify         # hooks:check, typecheck, lint, format:check, test, build, size, Chromium, test:e2e, audit
```

Lint one path with `npx --no-install eslint <path>`. Run a script from another folder with `npm --prefix <dir> run <script>`.

Hooks: `pre-commit` runs lint-staged (autofix of staged files), `commit-msg` runs commitlint, `pre-push` runs `verify` and then gitleaks over the pushed commits when it is installed. CI (`.github/workflows/ci.yml`) has two jobs, `verify` and `secrets`, both required by `.github/ruleset.json`.

## Tree and import rules

```
src/main.tsx  src/index.css  src/vite-env.d.ts
src/app/          the shell and the router (every route, lazy pages, the sign-in guard); app-level components such as the update prompt
src/pages/        one file per page; a page with a second product file gets a folder
src/shared/       what pages and the shell both use: paths, the session
src/shared/api/   the request client, one file per resource
src/shared/i18n/  i18next setup, languages and namespaces
src/shared/lib/   helpers and hooks: env, logger, query client, zod, theme, route focus
src/shared/ui/    button, input and the shared components, one flat file each
src/test/         test setup, the MSW server and handlers, render helper
e2e/              Playwright specs; support/ holds the shared fixtures
public/           icons/, locales/{lng}/{ns}.json loaded on demand, the dev-only MSW worker
vite-plugins/     security-headers.ts, the one source of the response headers
```

- A page or component is one file and its test sits beside it. A folder appears when a page gets a second product file. No `index.ts` that only re-exports.
- `@/` alias only, never `../../`.
- `shared` imports neither `pages` nor `app`. `pages` does not import `app`. A page does not import another page, neither as `@/pages/X` nor as `./XPage`. ESLint fails each of these.
- Every user-visible string goes through `t()`. Colours come from the tokens in `src/index.css`, never a hex value. No magic strings or numbers: name them.
- Reuse first: search for an existing function, component or constant before making one, and match the file beside it.
- Components have explicit props and an explicit return type; callback props use property style. ESLint enforces both.

## Product before scaffolding

- Order: one user path deployed, path tests (typed, saved, same figure after a reload), unit tests of rules (money, dates, access, statuses), polish. No test of wording, look or markup.
- A gate, script, CI job or command needs two real failures of its class and no ready-made tool.
- Danger zones (the recorded failures below) and a new architecture first get a `PLAN.md` (2-7 slices under about 400 changed lines) in `.cursor/<feature-slug>/`, approved by review of the pull request that adds it. Other work opens its pull request with its acceptance criteria.

## What gets a test first

Write the failing test before the code for a rule that moves money, dates, access or a status, for a save or submit path, and for a parser of a server answer (on a recorded real answer). Nothing else needs a test by default: not wording, look, markup or width. One home per rule: the lowest level that can see it fail.

- One test, then its implementation, then repeat; never all tests and then all code. Test behaviour through the public interface, so tests survive refactors.
- A fix whose only residual is a lint finding has no behaviour to assert: the red is the lint run on the unfixed copy (the rule name in the output). For any other fix the regression test is written first and must fail without the fix.
- Edge cases: the one or two this change can break, out of error, empty, boundary, async transition, entity switch (A to B) and network failure; never the whole list.
- A page gets a path test (typed, saved, the same figure after a reload), not a test per component, hook or state.
- A flake is fixed by waiting for the state it means (`findBy*`, `waitFor`), never by a sleep, a retry, a raised timeout or a quarantine.

## When a new file is made

Pure computation that decides money, dates, access or a status is a utility with its own test. Everything else stays in the file that uses it until a second user appears. Logic leaves a component for a second user or for a rule that earns its own test, never for a line count. A file over 500 lines is a stop; so are `complexity` over 10, nesting over 3 and more than 4 parameters (ESLint).

## When documents change

- This file changes when a folder or a command changes, and when a failure repeats (see Recorded failures).
- `.cursor/brain/DECISIONS.md` gets an entry only when the next reader would otherwise undo the choice: at most 30 lines, with a link to the evidence. A superseded entry is deleted, not archived.
- The usual case is no document change.
- Add a rule here when an agent or a person makes the same mistake twice: one line tied to the failure. Keep this file at 200 lines or fewer.

## Samples to copy

- A form: `src/pages/ProfilePage.tsx` (load, edit, save, server refusal; a refetch never overwrites what the user typed, a refusal keeps it and shows the server's message). The login form is the smaller case. The zod messages in the samples are English: map them to `t()` keys with the second language.
- A request with a schema and an unknown status: `src/shared/api/profile.ts`, on `request(path, schema, init)` in `src/shared/api/client.ts`. Types come from the schema with `z.infer`, never written twice. A status the app does not know becomes `unknown` instead of failing the whole answer. With a finished server contract the types come from its OpenAPI file.
- A guarded route: `src/app/router.tsx`.
- Sign-out also clears the query cache, or the next user sees the previous profile.
- `VITE_API_URL`: development falls back to `http://localhost:3001/api`, a production build to `/api`. The CSP in `vite-plugins/security-headers.ts` follows the same rule.

## PWA rules

- **The worker precaches only.** `vite.config.ts` has no `runtimeCaching`, so the service worker never stores an API answer. A `runtimeCaching` route for an authenticated response hands one user's data to the next: review it as a security change.
- **`registerType: 'prompt'` is decided once.** Switching to `'autoUpdate'` or back after a deploy is destructive for installed clients, and auto-update reloads tabs without asking. `injectRegister: 'inline'` stays too: the app imports `virtual:pwa-register/react`, which makes `'auto'` skip the injection, and registration would then wait for React and i18n to mount.
- **The update prompt sits outside the error boundary** (`src/app/PwaUpdateToast.tsx`, mounted in `App.tsx`). Inside it, one render error hides the only way to apply an update.
- **The browser shows its own install prompt.** A button of your own must capture `beforeinstallprompt` in a side-effect import of `main.tsx`, because Chrome fires it once, early. Calling `preventDefault()` on it without such a button hides the browser's banner on some platforms ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event)).
- **The MSW worker must not reach the precache.** `public/mockServiceWorker.js` is dev-only. In `vite.config.ts` `removeMswPlugin` stays before `VitePWA` and `workbox.globIgnores` names the worker; reordering ships a dead precache entry and a 404 on every install. `e2e/sw-lifecycle.spec.ts` fails on it. Keep `devOptions.enabled` false: a second worker in dev breaks MSW.
- **iOS needs both** `apple-mobile-web-app-capable` and `mobile-web-app-capable` in `index.html`. MDN calls the first deprecated, but Safari still drops the home-screen splash without it.
- **The CSP hashes the built inline registration script**, so a new inline script in `index.html` changes the policy and `e2e/security-headers.spec.ts` expects exactly one hash. Never add `'unsafe-inline'`. Host recipes: `SECURITY_REQUIREMENTS.md`.

## Recorded failures of this stack

- **Tailwind v4 has no `tailwind.config.ts`.** The theme is in `src/index.css`, dark mode is `@custom-variant dark`. Class detection is an allowlist: `@source` lines name what is scanned, so a class in a folder nobody listed ships no CSS, silently. A new top-level folder with class names needs its own `@source` line; `scripts/tailwind-sources.test.mjs` pins them. Use `tw-animate-css`, never `tailwindcss-animate`.
- **The CSP has no `unsafe-eval`, so zod runs jitless.** Zod 4 checks for JIT support with `new Function`, which the CSP reports as a violation while unit tests stay green. `src/shared/lib/zod.ts` calls `z.config({ jitless: true })`; every module takes `z` from there, and ESLint fails a direct `zod` import. The build drops a side-effect-free module, so `vite.config.ts` exempts that file and `scripts/zod-config-bundle.test.mjs` fails when the call is gone. Never add `'unsafe-eval'` or `'unsafe-inline'`.
- **i18n init race.** `main.tsx` renders nothing until i18next resolves, and shows an English-only fallback if it fails. The fallback keeps inline styles, so it stays readable when `index.css` did not load. No `t()` outside the provider, and no async provider between it and the router without updating that gate.
- **A lazy page outside the one `Suspense` in `App.tsx`** is an uncaught boundary and a blank screen.
- **Route focus.** After navigation `useRouteFocus` moves focus to the `main` element, which has `tabIndex={-1}`. Keep the pair.
- **`outline-hidden`, never `outline-none`.** Only `outline-hidden` still draws an outline under `forced-colors: active`.
- **Vite 8 builds with Rolldown.** Use `build.rolldownOptions` and `output.codeSplitting.groups`, not `rollupOptions` or `manualChunks`. Try a new plugin with `npm run build`.
- **ESLint flat config only.** No `.eslintrc.*`. `settings.react.version` is a literal that matches the React major.minor, never `'detect'` (it throws under ESLint 10).
- **A browser spec imports `test` from `e2e/support/test.ts`**, not from `@playwright/test`: only that one fails on a CSP violation. ESLint bans the other import.
- **Install scripts are off** (`.npmrc` `ignore-scripts=true`), so husky does not install itself: `npm run prepare` once after cloning, or a push runs no gate. `hooks:check` fails loudly when they are missing. `min-release-age=3` blocks a package younger than three days.
- **Advisories close with capped override floors** in `package.json` `overrides`: `">=fixed <next-major"`. An uncapped floor ages into the next vulnerable range. When a later advisory lands on a floored package, raise that floor in place. `serialize-javascript` comes in through Workbox: keep its floor.

## Held packages

Each `ignore` in `.github/dependabot.yml` is a hold. Lift it, and delete the ignore, in the same commit that its reason goes away; a stale hold withholds security patches.

- `msw` stays 2.x: the `@vitest/mocker` browser entry imports `msw/core/http`, which msw 3 removed. Add no override.
- `typescript` stays `~6.0.x`: `typescript-eslint` peers `<6.1`, and a newer one fails `npm install` with ERESOLVE.
- `eslint` and `@eslint/js` stay 10.x: `eslint-plugin-react` and `eslint-plugin-jsx-a11y` peer older ESLint. Keep their `$eslint` overrides, never `--legacy-peer-deps`.
- `@types/node` stays 24.x, matching `engines.node`.
- `vitest` with `@vitest/*`, and `size-limit` with `@size-limit/*`, peer each other exactly: update each pair together.

## Bans for agents

- **What an agent may not do:** read .env files but the example, force push (a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`, `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first. A deny rule is no security boundary (`sh -c`, a full binary path, `grep -r` walk past it), the required check on the default branch is.
- Gate files: the `package.json` scripts and `overrides`, `.husky/`, `.github/workflows/`, `.github/ruleset.json`, `.npmrc`, and the ESLint, Vitest, Playwright, TypeScript, size-limit and commitlint configs.
- An agent never runs the `--min-release-age=0` install; the operator does.
- Fix the cause; never downgrade a rule or sprinkle `eslint-disable`. A suppression that stays says why on the same comment, and a rule wrong for a class of files gets a documented file-scoped override in `eslint.config.js`.
- Ask before touching: weakening the verify gate, a lint severity or a coverage threshold to get green; a Node engine bump (`engines.node`); the PWA update flow (`registerType`, update toast semantics).

## Changes reach the default branch through a pull request

Branch, push the branch (the push runs `verify`), open a pull request, merge when CI is green. **A fork inherits files, not settings:** rulesets, Actions and secret scanning are switched on in the repository's own settings (`README.md`). Commit format: `type(scope): description`, at most 96 characters. Types: `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` `build` `ci`.
