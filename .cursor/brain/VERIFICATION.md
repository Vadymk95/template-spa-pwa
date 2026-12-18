# Verification — when to run what (agents & humans)

**Goal:** match checks to the MOMENT. The tier law itself lives in `AGENTS.md` § Commands / the gate —
one place, everything else points. This file holds the mechanics, the phase table, and the tracer. The stages
each gate script runs: `scripts/gate-tiers.json` (`checks.<name>.chain`), not repeated here.

## Phases — what a push proves, and when it adds more

`scripts/gate-tiers.json` `"phase"` decides, unless the repo carries `.template-origin.json` (a fork, which runs the whole gate from its first push); `scripts/verify-push.mjs` dispatches; the skip is printed
on every phase-0 push. `GATE_PHASE=full` overrides per run (how gate machinery itself is pushed): it runs every stage, but Prettier still reads `.prettiercache`, so it is not
a clean run (`rm -f .prettiercache && GATE_PHASE=full git push` is; CI starts without the cache). From phase 1, and in any fork, the push runs the whole gate (`verify:full`, every engine); remote CI runs only `build` on a pull request, and the full `verify:ci` chain only for a Dependabot pull request, so in the template repository `build` is the only production build check.

The harness's own tests live in gatelaw, not here: `.gatelaw.json` lists the scripts `gatelaw sync` copied in and the tests it removed.
The three that scan every file under `scripts/` (`output-limits`, `self-test-capture`, `is-entry-point`) are synced copies, so they still run here.
`scripts/gate-tiers.json` has no `selfTests` list, so no push leaves a harness test out: `scripts/verify-push.mjs` and `scripts/check-coverage.mjs` run everything.
The tests that read this repository stay here and run in `npm test`, `npm run verify` and CI like any other: the `*.repo.test.mjs` halves of the
tests that split, and the guards over this repository's configs.

| Check | Runs at phase 0 (this template repository) | Added when |
| --- | --- | --- |
| the phase-0 push gate (`verify:scaffold:push`) | yes — every push, seconds | day one |
| production build in the gate | no | a fork's first push (`.template-origin.json`), or phase 1 |
| the checks that read the built artefact | no | same — they all measure a built artefact |
| prod-mode e2e (`vite preview`) | no | same — a fork carries routes and browser specs from its first commit |
| dev-server smoke (content variance) | no | same — the push runs it inside `verify:full` |
| mutation score | weekly CI / outside the gate | unchanged by phases |
| Lighthouse | weekly `lighthouse.yml`; not required | unchanged by phases |

Measured here (`.gate-trace.log`, 2026-08-30 to 2026-09-11): a phase-0 push 15-20 s; the full chain
(`GATE_PHASE=full`, phase 1 or a fork) 32-47 s over six passing runs, p90 47 s — plus ~20 % headroom that is the
60 s `push` budget in `gate-tiers.json` (the one 131 s row is a failed run, not a measurement);
`verify:measure` 5.6-6.0 s; the mutation run 2m54s (`mutation.yml`).

`verify:iter` before the ESLint leg and the mutation-scope test: 3.9-11.5 s (`.gate-trace.log`, same dates). The two
legs were measured separately on 2026-10-29, in a git worktree of this repository on 12 cores shared with other work
(load average 9 when the session started, 36 when it ended; three runs per case, so ranges, not medians). ESLint alone,
with the flags of `lint-changed`: one file 4.5-32.8 s cold (a fresh cache) and 1.1-8.6 s warm; ten files 5.6-19.7 s cold
and 1.2-3.1 s warm. The leg over the 42 changed files of that worktree: 7.0 s cold, 1.4 s warm. The mutation-scope test
by name: 1.5-2.6 s. With `package.json` or the vitest config dirty the whole suite runs: 40 s and 52 s through the chain
without its hooks check (90 test files; the 52 s run had one timeout of a test this change does not touch, which the
second run did not repeat). The iterate budget stays 15 s (`scripts/gate-tiers.json`): a cold first run or a dirty
config can pass it on a loaded machine, and `trace:report` lists that as a finding.

The coverage step prints the four totals (the `text-summary` reporter), not a row per file; a missed threshold is still
named. The per-file table, on demand: `npx --no-install vitest run --coverage --coverage.reporter=text <test file>`.

## The tracer — how it works (the RULES it enforces are the tier law)

Every `verify*` and `test:e2e` run appends one TSV row to `.gate-trace.log` (gitignored);
`npm run trace:report` turns rows into findings — a forbidden stage run standalone, a run over its
moment's budget, a code check against a docs-only change, a push from a linked worktree. Moments,
budgets and classes are DATA in `scripts/gate-tiers.json`; the analyser names no stage, so the
discipline changes by editing that JSON.

The push runs its steps through the runner in `scripts/bench-verify.mjs`: wrappers and `npm run` hops are followed, so
a push writes one row, `verify:push`. It prints one line per step and a verdict naming the step that failed.
`npm run bench:verify -- --run <script>` runs any script's steps the same way.

A row holds eleven tab-separated fields: time, label, duration in ms, exit code, branch, toplevel, worktree kind, change
class, phase, then `head` (the full sha of HEAD when the run started) and `failedStep` (the step the runner named when
the run went red; empty on a pass).
`trace:report` ends with the push ledger, the last 20 pushes with time, verdict, failed step, duration and head; a row
from before a column shows `-` there. Every traced label belongs to a moment in `scripts/gate-tiers.json`: `docs:check`
fails on one that does not.

## Ports — the mechanics

`e2e:one` and `verify:measure` route through `scripts/run-on-free-port.mjs`, which probes up from the
base port and exports `PORT` + `PLAYWRIGHT_BASE_URL`; the Playwright config passes that port into its
webServer command, because Vite reads neither variable. Playwright tears down the server it started.
The push gate's preflight takes `--kill-port` (SIGTERM, re-probe, refuse if it will not die). It calls a port busy
only when two looks 150 ms apart both find it busy (`isPortBusy` in `scripts/check-gate-env.mjs`): one look cannot tell
a server from a socket another process holds for a millisecond, and `scripts/run-on-free-port.mjs` binds every port it
walks.

Tests that bind sockets take their ports from `scripts/quiet-ports.mjs`: 10000-19999, below both ephemeral ranges,
one window per checkout and one lane per test file, never `listen(0)` or a fixed number.

`npm run probe` starts its own server the same way: the first free port from `PORT` (3000 for `--dev`, 4273 for the
build) with `--strictPort`, in a process group of its own, and it stops that whole group on every way out, signals
included. A probe killed outright (SIGKILL, a power cut) leaves the group behind: the record in `.probe/server.json`
lets the next run stop it, but only when the recorded start time and command prove it is the same server
(`scripts/server-group.mjs`). A busy port still means MOVE: the probe never signals a server it did not start.

## What each chain contains (mechanics — WHEN to run them is the tier law)

- **`npm run verify:iter`** — the hooks check first (a clone without git hooks fails here, not at a push that runs no gate), the cheap
  static checks (the type check is incremental; the push tiers run it forced), then ESLint, type-aware, on the files the working tree changed
  (tracked changes against HEAD and untracked files, deleted ones left out; `scripts/lint-changed.mjs`), then what the
  commit hook would refuse, on those same changed files: a `src` logic file with no test beside it
  (`scripts/check-test-siblings.mjs --changed`; a test on disk counts here, the hook wants it staged), a file that is
  not formatted (`scripts/format-changed.mjs`) and the docs drift when a docs-class file changed
  (`scripts/docs-trigger.mjs`, the one place that condition lives; the hook runs it with `--staged`), then only the
  tests reachable from the uncommitted diff, then the mutation-scope test by name (stages: `scripts/gate-tiers.json`).
  Deliberate properties:
    - while `package.json` or a vite/vitest config is dirty, `--changed` runs the FULL suite. The force-rerun triggers
      are literal paths anchored at the repository root (`forceRerunTriggersFor` in `vitest.config.ts`): the runner's
      defaults never match a config file, and a `**` stops at a dot-directory such as `.worktrees/`, where not even
      `package.json` fired. That edit alone costs the whole suite, over the 15 s iterate budget by design;
    - `--changed` follows the import graph only, so cross-cutting suites surface at the push chain. The one exception
      is `scripts/mutation-scope.test.mjs`: it reads `stryker.config.json` as text, nothing imports that file, so the
      chain runs it by name;
    - the ESLint cache follows the Tailwind stylesheet. Both Tailwind rule families open `src/index.css` themselves and
      the cache keys on the file and the resolved config only, so `eslint.config.js` puts a fingerprint of that
      stylesheet, the local files it `@import`s and the installed version of each package it imports (`tailwindcss`,
      `tw-animate-css`) into `settings` for `**/*.tsx` (`scripts/css-fingerprint.mjs`). A stylesheet edit or a package
      upgrade re-lints those files and nothing else, so there is no `.eslintcache` to delete by hand. The package's
      files are not hashed: a patched copy with the same version is not seen;
    - `.cursor/` is ignored by both linters: it is tracked for the brain, rules, commands and templates, and an agent's
      scratch script there would otherwise red the chain.
- **`npm run verify`** — every **offline** check. Stage order: `scripts/gate-tiers.json`; the superset
  rule and the push/CI split: `AGENTS.md` § the gate; why: `DECISIONS.md` § "The gate is `verify`; `verify` is a superset of CI".
- **`npm run verify:ci`** — what a Dependabot pull request runs in CI, and the heart of the whole gate. Its network-bound checks need the network, which is why they
  sit outside `verify`. **`npm run verify:full`** — what the push runs from phase 1: `verify:ci` plus the dev smoke. By hand it covers Chromium only; the push (`scripts/verify-push.mjs`) adds Firefox and WebKit and caps the workers, so the run that matches a push is `GATE_PHASE=full git push`. `smoke:dev`
  measures the content-variance fixture (mounted only under `import.meta.env.DEV`, so it is
  unreachable from the `vite preview` run and needs its own server). **`npm run ci:local`** — a local dry run of CI, Lighthouse included; Lighthouse runs weekly in `lighthouse.yml`.

---

## Minimal check by task type

- **Docs only** (`*.md` in repo root / `README`, brain markdown) — `npm run format:check`
- **Docs, rules, commands, brain, tier data** (`*.md`, `*.mdc`, `scripts/gate-tiers.json`) — `npm run docs:check` (the pre-commit hook runs it when such files are staged; `--weekly`, the scheduled Docs workflow's flag, runs the same checks so a quarantine that expires while nobody pushes still turns it red; it also refuses a focused test, an unconditional way to switch a test off (`.skip`, `.fixme`, an expected failure such as `.fails` or `.failing`, a constant `.skipIf(true)`) without `quarantine until YYYY-MM-DD` + reason, a quarantine date more than 30 days out, a quarantine whose date has arrived (red ON the date, UTC, not the day after), a gate chain view in `scripts/gate-tiers.json` that differs from `package.json`, a gate command that lost a strict flag (the linters' `--max-warnings 0` and `--deny-warnings`, a test run that does not run once) or carries `--passWithNoTests` outside the iterate chain, a path that names an emptied folder, an ignored file or a line number (cite the symbol), a `DECISIONS.md` entry without an index row, a row without an entry, or an entry over 30 lines, a hand-written retelling or composition of the chain (a line naming three or more of its stages, or two parts of one script), and an agent-memory import: an `@` pointer in `CLAUDE.md` or `AGENTS.md` that names a file, which Claude Code would load into every session; write it as a backticked path instead). The same check runs inside `verify` and `verify:scaffold`, so doc drift fails a push, not only a commit
- **Proposing a new browser spec** — the suite is counted in invariants, not screens (`AGENTS.md` § the gate), by the `test(` and `it(` calls in the spec files, so a second subject of an invariant that already has a case becomes a `test.step` or an extra assertion in that case, never a new `test(`; the ceiling is raised only with a measurement and a `DECISIONS.md` line. `npm run docs:check` prints the suite's measurement and reports it against the ceiling in `scripts/gate-tiers.json` § suites
- **Styling only** (`*.css`, `*.scss`, `*.styled.*`) — `npm run format:check`; `npm run lint` too if CSS is in ESLint scope
- **i18n copy only** (value edits in `public/locales/**/*.json`) — `npm run format:check`; wrapping for
  new copy lengths is the content-variance tier's job, not a per-edit run
- **TS/TSX / tests** (logic, components, hooks, stores) — `npm run verify:iter`
- **A type error the editor does not show, or a `tsconfig*.json` edit** — `npm run typecheck`. It is incremental: each of the three projects (app, node and the browser specs) keeps its state in a file under `.tsbuild/` (git-ignored, outside `node_modules`), so an unchanged run takes about 0.1 s and a one-file change 0.7 to 2.0 s (measured here: 0.07 s unchanged, 0.7 s after one browser-spec file, 0.9 to 2.0 s after one `src` file; the plain run took 2.6 to 3.5 s every time before). A plain `tsc -b` follows the project's own files only and does not see a dependency that changed in `node_modules` (measured in a sibling template: a changed dependency type file left it at exit 0, `tsc -b --force` at exit 2),
  so the push tiers run it forced (`npm run typecheck:force`), and an iterate run after `npm ci` or a lockfile change wants `npx tsc -b --force` once
- **A new hook or util** (`src/hooks/**`, `src/lib/**`) — after `npm run verify:iter`, a file-scoped mutation run: `npx stryker run --mutate <file>` (`npx stryker run --help`: `--mutate` selects one file or a subset, `--testFiles` limits the test files that run). Measured in a fork: one minute over a new hook found three tests that looked complete and were not, which a green unit run hides. It stays outside `verify:iter`, `verify` and the push gate (`DECISIONS.md` § Mutation testing)
- **E2E / Playwright** (`e2e/**`, `playwright.config.ts`, routing/flows) — `npm run e2e:one -- <spec>` (free port, traced); the whole suite runs at the push, never by hand. Both Playwright configs block service workers, because `page.route` cannot see a request a worker answers (MSW's on the dev server, Workbox's on the preview); `e2e/sw-lifecycle.spec.ts` opts back in with `test.use`. A plain local `npm run test:e2e` (no `PLAYWRIGHT_USE_PREVIEW`) attaches to a dev server already listening on its port (`reuseExistingServer: true` in `playwright.config.ts`), so a server left running from another branch is what gets measured _(inference from the config and from the comment in `playwright.dev.config.ts`)_; the preview run and the dev-smoke config always start their own
- **Touches `src/env.ts`, `vite.config.ts`, `src/lib/vitals.ts`, `src/lib/webVitals/`** — Above + `node scripts/check-web-vitals-chunks.mjs` on a fresh `dist/`
- **PWA** (`vite.config.ts → VitePWA`, `app.config.ts`, `index.html` PWA meta, `public/icons/**`, `src/components/common/PwaUpdateToast/**`, `src/hooks/pwa/**`, `src/lib/pwa/**`) — `npm run verify:iter`, then `npm run verify:pwa` on a fresh `dist/`
- **Perf budget** (any change that could move LCP/CLS/TBT — vendor chunks, fonts, route-loaded code, third-party deps) — `npm run perf:ci` on a fresh `dist/` (Lighthouse vs `vite preview`; `lighthouserc.json`)
- **A11y** (`src/components/common/**`, `src/components/ui/**`, `src/pages/**` UI, `index.html` semantics) — Above + `npm run verify:measure -- e2e/a11y.spec.ts` (axe scan, preview mode)
- **Feature flag wiring** (`src/lib/features/**`, `src/hooks/features/**`, provider swap in `main.tsx`) — `npm run verify:iter`
- **MSW** (`src/mocks/**`, `test/handlers.ts`, MSW wiring in `main.tsx`) — `npm run verify:iter` (smoke dev manually if handlers changed)
- **Suspected bundle size / duplicate deps** — `npm run build:analyze` → open `dist/bundle-analysis.html` (do not commit HTML)
- **Regressions in standard vs attribution web-vitals chunks** — `npm run verify:web-vitals-chunks:full` (two full builds — use sparingly); bare `verify:web-vitals-chunks` = single-build assert on existing `dist/`
- **Vendor chunk byte budget** (touched `vite.config.ts` `codeSplitting.groups`, added a vendor dep, or heavier `build` output) — `npm run size:check` on a fresh `dist/`
- **PWA Service Worker lifecycle** (`vite.config.ts → VitePWA`, `removeMswPlugin`, `workbox`, icons) — `npm run verify:measure -- e2e/sw-lifecycle.spec.ts` (preview-mode only — dev disables PWA SW)
- **Security headers / CSP** (`vite-plugins/security-headers.ts`, an inline `<script>` in `index.html`, a new third-party origin, `API_DEFAULT_URL`) — `npm run test:one -- vite-plugins/security-headers.test.ts` + `npm run verify:measure -- e2e/smoke.spec.ts e2e/security-headers.spec.ts` (preview serves the policy; any preview-mode spec fails on a CSP violation (a console message or a `securitypolicyviolation` event))

---

## Deterministic enforcement layers (added 2026-06-05; pre-push updated 2026-07)

Quality is enforced by **code, not advisory rules** — so a cheap model (Cursor Auto/Composer) can't skip it. Layers, earliest → latest:

1. **Pre-commit** (`.husky/pre-commit`) — `lint-staged` (the tools it runs: `package.json`) on the **staged** set; then `scripts/check-test-siblings.mjs` (TDD-gate) **blocks** committing a `src` logic file with no co-located `*.test.*` that is tracked or staged (it reads the git index, not the disk, so an untracked or unstaged test does not count; the first commit of a repository, with no HEAD yet, is not judged); the push repeats the check over everything the branch changed (`--range`), so a `--no-verify` commit is caught there; then the docs check when docs are staged. The repo-wide checks are the push's: `DECISIONS.md` [2026-12] § "The push is the whole gate; CI is one build job". Remedy on refusal: `npm run fix && git add -u`.
2. **Pre-push** — **`npm run verify:push`**, phase-aware (see the phase table above): the phase-0 push gate in the template repository, `verify:full` (the whole gate, every engine) from phase 1 and in every fork; every push runs the whole chain (the harness's own tests live in gatelaw, see § Phases).
3. **CI** (`.github/workflows/ci.yml`) — on a pull request into the default branch, one job (clean install, production build, bundle budget, gitleaks over the history). For a Dependabot pull request a second job runs a single `npm run verify:ci` step instead, plus the browser cache and artifact uploads. Nothing runs on a push to the default branch. The required checks are in `.github/ruleset.json`. **`.github/workflows/security.yml`** runs gitleaks over full history and CodeQL `security-extended` weekly, and zizmor (workflow files, fails on medium and above; config in `.github/zizmor.yml`, local command `uvx zizmor@1.30.1 .github/workflows`) weekly and on a pull request that changes `.github/**`; the CodeQL exclusions live in `.github/codeql/codeql-config.yml` with the reason written down.

Rules added 2026-10-08: `@eslint-community/eslint-comments/require-description` + `no-unlimited-disable` (a suppression carries `-- reason` and names its rule); `no-restricted-imports` on `e2e/*.spec.ts` (import `test` from `./support/fixtures`, whose automatic fixture fails a test on a CSP violation (a console message or a `securitypolicyviolation` event)).

Rules added 2026-06-05: `@typescript-eslint/no-magic-numbers` (error; named consts in `src/lib/constants.ts`), `import-x/no-restricted-paths` (layer boundaries: `components/hocs/hooks/lib/store` ⇏ `pages`), `i18next/no-literal-string` (warn; hardcoded JSX strings → `t()`).

---

## Local gates: the offline gate and `ci:local`

- **`npm run verify`** — the gate. Everything offline; the stages, in order: `scripts/gate-tiers.json`.
- **`npm run verify:ci`** — the CI gate. CI runs it for a Dependabot pull request; the push runs it inside the whole gate from phase 1.
- **`npm run ci:local`** — a local dry run of CI, Lighthouse included. Lighthouse is the only check outside the gate; `lighthouse.yml` runs it weekly (one run, warn-only budgets except accessibility, not a required check).
- **`npm run bench:verify`** — the same steps with per-step timings, to attribute a slow gate.
- **`npm run fix`** — the one remedy: the autofix of every linter and the formatter (the `fix` script in `package.json`), repo-wide. Re-run the checks that flagged the file to see the residual autofix could not handle; that residual needs a decision, not another `--fix`.

**Do not** run `ci:local` as default for one-line fixes or copy-only brain edits.

### A flaky pass fails CI

CI retries a failing Playwright test twice, so the first failure leaves a trace and a video to read, and
both configs set `failOnFlakyTests` on CI: a test that fails and then passes on a retry is reported as
flaky and **fails the run**. Without the flag a retry turns the flake into a green line and it merges
unseen. The desk run and the push gate never retry (`retries: 0`), so there is nothing for the flag to act
on there. Both settings are pinned in `scripts/check-playwright-gate-config.test.mjs`.

A flaky test is fixed at its cause, or quarantined with `quarantine until YYYY-MM-DD` and the reason in
the line above it; it is never retried into green. The date is the first RED day, so the check fails ON
the date (UTC), not the day after, and it may be at most 30 days from today: a quarantine is a short loan,
so `until 2099-12-31` is red as well. A fix that is not due yet is re-dated with the reason, never
extended by a far date. `docs:check` runs in the gate and in the weekly Docs workflow, so an expired
quarantine turns the next push red even when nobody touches the docs.

A focused test (`it.only`, `describe.only`) is refused twice: `docs:check` reads the source, and
`vitest.config.ts` sets `allowOnly: false`, because Vitest's default permits `.only` outside CI and a
focused suite exits 0 having run one test. To iterate on one test use `npm run test:one -- <file>` or `-t <name>`.

### After a red push: re-run only what failed

Both Playwright configs cap failures (`maxFailures`) on the gate run and in CI, and each writes
`.last-run.json` to its own `outputDir` — see `AGENTS.md` § the gate and `DECISIONS.md` § "Playwright `maxFailures: 10` on the gate run and in CI".
The re-run after a fix, production-mode suite (`npm run build` first in both cases):

- **The red stopped at the cap**: `PLAYWRIGHT_USE_PREVIEW=1 npx playwright test <failed spec files from the red output>`
- **The red finished under the cap**: `PLAYWRIGHT_USE_PREVIEW=1 npx playwright test --last-failed`

Name the files rather than reaching for `--last-failed` by default: after a capped stop,
`.last-run.json` also lists every test the run never reached, so `--last-failed` re-runs most of
the suite instead of only what failed.

- **Dev smoke**: `npx playwright test --config playwright.dev.config.ts --last-failed`

---

## Capturing results honestly

The checklist (exit code without a pipe, prove the gate can go red, mutation-check the tests, name the
condition under which a green would have been red): `.cursor/rules/agent-pipeline.mdc` § 4.1a — one home.

---

## What the shared process rules leave to this repository

`agent-pipeline.mdc`, `workflow.mdc`, `test-driven-development.mdc` and `global.mdc` come from gatelaw and name no stack,
path or library. The facts of this repository that they point at:

- **Brain scan and routing:** PWA tasks also read `.cursor/brain/PWA.md`; the task-area routing list is `.cursor/brain/READING_INDEX.md` § Rule routing.
- **Brain sync:** besides `MAP.md`, `DECISIONS.md` (one entry of at most 30 lines with an index row; a superseded entry is deleted), `SKELETONS.md`, `PROJECT_CONTEXT.md` and this file, the change may invalidate `PWA.md`, `TEMPLATE_SEEDS.md` or `EXTENSIONS.md`.
- **Critique:** layers are `@/` imports with `import-x/no-restricted-paths`; Zustand holds global client state, TanStack Query server state; stores use `createSelectors` and are imported directly, with no `index.ts` re-export. Indentation is 4 spaces.
- **Commands the pipeline names by role:** `npm run verify:iter` (iterate), `npm run e2e:one -- e2e/<file>.spec.ts` (the one spec the change affects), `npm run verify:measure` (look at a built result).
- **Proving a new gate gates:** break it on purpose once: an expired entry in `scripts/audit-allowlist.json`, a raw hex colour in a component, a staged `src` logic file with no `*.test.*` sibling, a held package bumped past `scripts/version-holds.json`.
- **A green that could not have been red:** a layout measurement taken while i18next still hides the document sees no element and passes every invariant; a Playwright `testMatch` that matches nothing collects zero tests and exits 0; `vitest --coverage` prints `Excluding it from coverage` for a file it could not parse, then exits 0 over a smaller set.
- **The cases that "cannot happen":** the shortest and longest copy, one unbroken token, zero / one / many items, at every width where it renders: `npm run verify:measure -- <spec>`, and `npm run smoke:dev` for the dev-only fixture; `npm test` cannot see it, because jsdom has no layout. `CROSS_BROWSER=1` adds Firefox and WebKit to the geometry specs (`DECISIONS.md` § "Cross-engine coverage is opt-in and scoped").
- **Tests (Vitest + Testing Library):** test-first for stores (`src/store/*/`), hooks with more than 10 lines of logic (`src/hooks/*/`), utilities (`src/lib/`) and Zod schemas; UI components get an integration test with `renderWithProviders` from `src/test/test-utils.tsx`. Mock external modules with `vi.mock()`. Mocks reset before every test (`mockReset` in `vitest.config.ts`): a mock keeps only the implementation it was created with, so set a return value or a spy inside the test or a `beforeEach`, never once at module level. Tests sit beside the file (`userStore.ts` → `userStore.test.ts`). `npm test` runs `vitest run` (the gate runs `test:coverage`), `npm run test:watch` watches.
- **The sibling gate:** `scripts/check-test-siblings.mjs` blocks a `src` logic file with no tracked or staged co-located test, in the pre-commit hook and over the whole branch in `verify`; its exempt list, with the reason for each entry, is `siblings.exempt` in `scripts/gate-tiers.json`. Type-only files, static constants, simple presentational components with no logic and dev-only utilities (HMR hooks) are exempt.
- **Commits:** types `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` (`commitlint.config.mjs`); run `npm run verify:iter` before committing.
- **Held packages:** a held package bumped past `scripts/version-holds.json` turns `verify` red.
- **Tailwind v4:** see `.cursor/brain/SKELETONS.md` "Tailwind v4 — NO tailwind.config.ts"; library documentation lookups go through `context7`.

---

## Do not run by default

- **`npm run verify:web-vitals-chunks:full`** — two production builds; only for vitals/env/chunk work
- **`npm run icons:placeholders`** — regenerates placeholder PWA icons; only after editing the generator (PNGs are committed)
- **`ANALYZE=true` / `build:analyze`** — heavy; only for bundle investigation
- **`npm ci`** — reinstalls deps; CI uses it on clean runners — locally when lockfile changes

---

## Brain / MAP sync

If you add or change a script, a hook or a CI step: the `AGENTS.md` command table (the home) and, for mechanics or timings, this file. If entry points, routes, or `src/lib` layout change, align `.cursor/brain/MAP.md` (and `.cursor/brain/SKELETONS.md` if new hazard).

---

## Content variance

The rule: `AGENTS.md` § Critical rules › Content variance. Why and what it found: `DECISIONS.md`
§ "Content variance is measured in a browser, not asserted in jsdom"; the cross-engine measurement:
`DECISIONS.md` § "Cross-engine coverage is opt-in and scoped". The "under which condition would this green have been red" shapes: `agent-pipeline.mdc` § 4.1a.
