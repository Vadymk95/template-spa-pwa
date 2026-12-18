# Architectural Decisions

Only decisions that are true and in force today. History lives in `git log -p -- .cursor/brain/DECISIONS.md` and the
linked PRs (Vadymk95/template-spa-pwa). Each entry has one row in the index below and holds at most 30 lines after its
heading (`docs:check` holds both): context, decision, consequences, status, evidence.
A superseded or dead decision is deleted, not archived. Dependency holds live in `scripts/version-holds.json`.

| Entry                                                                                    | Date    | Status   |
| ---------------------------------------------------------------------------------------- | ------- | -------- |
| Unit tests pick jsdom or node by folder | 2026-12 | in force |
| The push is the whole gate; CI is one build job | 2026-12 | in force |
| The harness and its tests live in gatelaw, and a sync copies them | 2026-11 | in force |
| The report lists the last pushes and a guard keeps the moments map whole | 2026-11 | in force |
| A trace row names its commit and the red step | 2026-11 | in force |
| The push runs its steps through one runner that names the red one | 2026-11 | in force |
| A log keeps four coverage totals and a command's first and last lines | 2026-11 | in force |
| A script reads a child's whole output and a full phase says its caches | 2026-11 | in force |
| Stryker runs the suite in the `forks` pool, as `vitest run` does                         | 2026-11 | in force |
| Inter is self-hosted by default                                                          | 2026-11 | in force |
| A browser subscription started in an effect is released                                  | 2026-11 | in force |
| The commit hook formats every file the push gate checks for format                       | 2026-11 | in force |
| Gate checks refuse a value they cannot judge                                             | 2026-11 | in force |
| The probe stops its server, and the group a killed probe left                            | 2026-10 | in force |
| docs:check reads the tree as a clean checkout does                                       | 2026-10 | in force |
| The gate's strict flags are read from the commands                                       | 2026-10 | in force |
| Gate tests pin the git defaults their flags override                                     | 2026-10 | in force |
| The app sits at the git root                                                             | 2026-10 | in force |
| The type check is incremental per project                                                | 2026-10 | in force |
| Block-axis spill is measured with a font-size allowance                                  | 2026-10 | in force |
| WebKit's report of a native select is not a CSP finding                                  | 2026-10 | in force |
| Exported hooks live in folders that hold hooks                                           | 2026-10 | in force |
| Mocks reset before every test                                                            | 2026-10 | in force |
| The iterate chain: a config edit reruns all, ESLint sees the diff                        | 2026-10 | in force |
| Tailwind scans an allowlist: `@source` names the folders                                 | 2026-10 | in force |
| Gate scripts cannot pass silently or race on ports                                       | 2026-10 | in force |
| Default CSP and security headers ship with the template                                  | 2026-10 | in force |
| Lighthouse CI runs in CI as its own job                                                  | 2026-10 | in force |
| Dependency holds are a checked file                                                      | 2026-10 | in force |
| `safeFetch` throws `ApiError`, so a 404 is no longer retried                             | 2026-10 | in force |
| A flaky pass fails CI, and the Firefox navigation flake is fixed at its cause            | 2026-10 | in force |
| zizmor audits the workflow files in CI                                                   | 2026-10 | in force |
| Every GitHub Action is SHA-pinned                                                        | 2026-10 | in force |
| Guard and coverage audit fixes                                                           | 2026-10 | in force |
| Override floors carry a major cap                                                        | 2026-10 | in force |
| Playwright `maxFailures: 10` on the gate run and in CI                                   | 2026-10 | in force |
| Agent limits in a committed `.claude/settings.json`; one Dependabot group                | 2026-09 | in force |
| Test toolchain: Stryker 10 and jsdom 30, vitest held                                     | 2026-09 | in force |
| `size-limit` per-chunk brotli budget                                                     | 2026-09 | in force |
| The gate is `verify`; `verify` is a superset of CI                                       | 2026-07 | in force |
| The gate chain has one readable home                                                     | 2026-10 | in force |
| ESLint 10; `settings.react.version` must be a literal                                    | 2026-07 | in force |
| Tailwind class hygiene and the raw-hex ban                                               | 2026-07 | in force |
| Content variance is measured in a browser, not asserted in jsdom                         | 2026-08 | in force |
| The 44px touch floor is a ratchet                                                        | 2026-08 | in force |
| `outline-hidden`, never `outline-none`                                                   | 2026-08 | in force |
| Gate hygiene: fail-open shapes closed                                                    | 2026-08 | in force |
| Cross-engine coverage is opt-in and scoped                                               | 2026-08 | in force |
| Complexity ratchet                                                                       | 2026-08 | in force |
| Mutation testing                                                                         | 2026-08 | in force |
| Magic strings → constants                                                                | 2026-05 | in force |
| Boundary validation via Zod safeFetch wrapper (PWA-aware)                                | 2026-05 | in force |
| Playwright SW lifecycle E2E (minimal subset)                                             | 2026-05 | in force |
| REJECT list: explicit non-adoption                                                       | 2026-05 | in force |
| Security workflow separate from build CI                                                 | 2026-04 | in force |
| MSW browser worker with a dev opt-out                                                    | 2026-04 | in force |
| i18n init failure: English-only fallback                                                 | 2026-04 | in force |
| Web Vitals chunk split: automated check                                                  | 2026-04 | in force |
| eslint-import-resolver-typescript: single solution `tsconfig`                            | 2026-04 | in force |
| TypeScript 6                                                                             | 2026-04 | in force |
| Component pattern: arrow function + FunctionComponent                                    | 2026-04 | in force |
| Tailwind v4                                                                              | 2026-03 | in force |
| Vite 8 with Rolldown, plugin-react 6 and vendor chunks                                   | 2026-03 | in force |
| No FSD architecture in this template                                                     | 2026-03 | in force |
| Zustand for client state, TanStack Query for server state                                | 2026-03 | in force |

## [2026-12] Unit tests pick jsdom or node by folder

**Context**: `environment: 'jsdom'` applied to every test file, so the build-tooling tests under `scripts/` (about half
the suite) paid the jsdom setup and the DOM setup file (jest-dom, Testing Library, the MSW server) for nothing.

**Decision**: `vitest.config.ts` has two inline projects: `dom` (jsdom, the setup file) runs `src/**` tests, `node` runs
`scripts/**`, `vite-plugins/**` and `e2e/support/**`. A new tooling test lands in node with no pragma; one that needs a
DOM starts with `// @vitest-environment jsdom` (two files in `e2e/support/`). No root `include`: a project that extends
the root merges arrays with it, so a root list ran every file in both.

**Measured** (full suite, `--maxWorkers=2`, load 11 to 12, two runs each): environment 27.5 s and 29.9 s before, 18.3 s
and 15.8 s after; setup 10.9 s and 12.2 s before, 6.5 s and 5.3 s after.

**Consequences**: the setup file is a `forceRerunTriggers` entry of its own (a project's setup file is not a root one),
and `scripts/mutation-scope.test.mjs` reads the `include` lists from the projects. Coverage stays a root option over
`src/**`.

**Status**: in force. **Evidence**: `vitest.config.ts`, `scripts/vitest-config.test.mjs`,
`scripts/vitest-force-rerun.test.mjs`.

## [2026-12] The push is the whole gate; CI is one build job

**Context**: one person with agents on a metered plan. A pull request ran five jobs, 8 to 13 billed minutes (11 on
average over the last five green runs, 2026-11-29 to 2026-12-17), plus three security jobs, for work the push had just
done on the author's machine.

**Decision**: from phase 1 the push runs `verify:full` on three engines with a worker cap per Playwright stage
(`scripts/verify-push.mjs`). A pull request into the default branch runs one job (clean install, production build,
bundle budget, gitleaks over the history); a Dependabot pull request runs the CI gate chain in a second job instead,
because it never passes a push. Nothing runs on a push to the default branch, `lighthouse.yml` is weekly, Dependabot
is monthly with at most two npm pull requests, and there is no release automation. The required checks are in
`.github/ruleset.json`. The tier law's CI bullet in `AGENTS.md` is the one place that says it in prose.

**Consequences**:

- At phase 0 (the template repository itself) the pull request job is the only production build check; a fork's push runs it.
- The commit hook no longer runs the repo-wide checks: the push runs them, so a drift that `lint-staged` leaves in a
  partly staged file surfaces there, one step later.
- The sibling rule asks for a test beside logic in `.ts` files; a `.tsx` page or component is exempt, and the tests that
  exist stay.
- A private repository on GitHub Free takes no ruleset: a Dependabot pull request is merged by hand there.
- A defect the old CI would have caught that reaches the default branch twice in a month returns the browser suite to
  remote CI.
- The Dependabot job's browser cache is keyed on the installed `@playwright/test` manifest, not on the lock file, which
  every such pull request changes. A cache made by a pull request run is read only by re-runs of that pull request, and
  no run on the default branch writes it now, so the first run of a pull request still downloads the browsers.

**Status**: in force. **Evidence**: `.github/workflows/ci.yml`, `scripts/ci-workflow.test.mjs`.

## [2026-11] The harness and its tests live in gatelaw, and a sync copies them

**Decision**: gatelaw, a repository that is not a published package, holds the one copy of the gate scripts, their
tests, the `.cursor/` templates and commands, the four process rules (`agent-pipeline`, `global`, `workflow`,
`test-driven-development`) and the shared block of `AGENTS.md`. `gatelaw sync --to <repo>` writes the listed files at
the same paths, fills the block between the `shared-harness` markers, removes the test files that moved out and records
each copy (sha256 and mode), the block and the removed tests in `.gatelaw.json`. `scripts/gate-tiers.json` names the
profile (`pwa`, the web scripts too) and carries what differs here as data: `siblings.exempt` (the sibling gate's
exempt list), `probe.userSeed` (the persisted user state, no token) and `fontPreload: false` (this template emits the
Inter stylesheet and has no font-preload plugin). A test file moves whole when it reads nothing of this repository,
stays when it reads only this repository, and splits when it does both: gatelaw keeps the half that reads its own files
under the same name, this repository keeps the other as a `*.repo.test.mjs` file that sync never writes or deletes.

**How a hand edit is caught**: `docs:check` compares each listed file and the block with the manifest and is red on a
changed file or exec bit, a missing file, a `dirty` manifest and a missing manifest; the remedy is to edit the file in
gatelaw and run `gatelaw sync`. A fork (`.template-origin.json`) detaches by deleting `.gatelaw.json`.

**Consequences**: no push leaves a harness test out, so `scripts/gate-tiers.json` has no `selfTests` and the earlier
decision to leave tests out of a push is gone. The three tests that scan every file under `scripts/` stay as synced
copies. `AGENTS.md` tags each command line of its table with a role of the tier law (`# [<role>]`), and
`docs.roleColumn` is `required`. The rule routing list of the old `global.mdc` is `READING_INDEX.md` § Rule routing;
what the merged process rules leave to this repository is in `VERIFICATION.md`.

**Status**: in force. **Evidence**: `.gatelaw.json`, `scripts/docs-check.mjs` (`checkGatelaw`), the `*.repo.test.mjs` files.

## [2026-11] The report lists the last pushes and a guard keeps the moments map whole

**Decision**: `trace:report` ends with the push ledger: the last 20 rows under the push moment's `expected` label,
each with its time, verdict, failed step, duration and head; a row from before a column shows `-` there. `docs:check`
fails when a label traced in `package.json` or a hook is on no moment's `expected` or `forbidden` list, and skips that
check when `gate-tiers.json` has no `moments`.

**Context**: the map from traced label to moment is kept by hand, and a label that no moment names is never judged,
whatever it costs. A push row had to be found among the rows by eye.

**Status**: in force. **Evidence**: `scripts/trace-report.mjs`, `scripts/docs-check.mjs` and their tests.

## [2026-11] A trace row names its commit and the red step

**Decision**: a row has two more columns, `head` (the full sha of HEAD when the run started, empty when git cannot
say) and `failedStep` (the label the runner writes to the file named by `GATE_TRACE_STEP_FILE`). `gate-trace.mjs`
gives each traced command a fresh temp folder for that file, reads it after the command exits and removes it; the
column is empty on a pass or when nothing was written, and the exit code is the command's own either way.
`trace:report` and `docs:check` read 8, 9 and 11 fields, so an old log still parses.

**Context**: a red push left a row with an exit code and nothing else: the step that failed and the commit that was
pushed had to be dug out of the terminal.

**Status**: in force. **Evidence**: `scripts/gate-trace.mjs`, `scripts/trace-report.mjs`, `scripts/docs-check.mjs` and their tests.

## [2026-11] The push runs its steps through one runner that names the red one

**Decision**: `verify-push.mjs` expands its target into leaf steps (`expandSteps`) and runs them in order (`runSteps`),
output inherited. `npm run` hops and the tracer wrapper are followed, every argument is kept, a segment npm hands to
its shell (an env prefix, quotes) runs through `sh -c`, and a cycle, a missing script or a `pre`/`post` script throws,
so no step is dropped. One line names each step before it starts; the run ends with `✖ <target>: step <label> failed
(exit <code>) after <s> s; <k> later steps not run` or `✓ <target>: <n> steps passed in <s> s`. The exit code is the
failed step's own, 1 for a signal. `npm_*` variables are not set (no gate script reads one); `node_modules/.bin` leads
PATH. A push writes one trace row, `verify:push`: the rows of the wrapped scripts it used to nest are gone, and nothing
read them (`trace:report` skipped a nested row, the budget reads `verify:push`). A line that needs a person starts with
`ACT` (a budget drift, a stale audit allowance), so a push log names the action.

**Context**: the push ran `npm run <target>`, an `&&` chain: it stops at the first red but never says which step that
was. A step list of its own (`bench:verify` had one) loses arguments such as `--range` and drifts from the gate.

**Status**: in force. **Evidence**: `scripts/bench-verify.mjs`, `scripts/bench-verify.test.mjs`, `scripts/verify-push.mjs`, `scripts/audit-gate.test.mjs`.

## [2026-11] A log keeps four coverage totals and a command's first and last lines

**Decision**: the terminal reporter is `text-summary`: the four totals, and a missed threshold is still named
(`ERROR: Coverage for lines (<n>%) does not meet global threshold (<n>%)`, exit 1). The per-file table is one flag away (`--coverage.reporter=text`). A lane prints the exit code, the log's first line
and its last 40 lines.

**Context**: the `text` coverage reporter printed a row per file into every coverage log and nothing read it
(`scripts/check-coverage.mjs` reads only the dropout lines). A lane that printed the tail of a log lost the line that
says what the run selected, and a command piped into `tail` hid its exit code.

**Status**: in force. **Evidence**: `vitest.config.ts`, `scripts/vitest-config.test.mjs`, `.cursor/templates/LANE.md`.

## [2026-11] A script reads a child's whole output and a full phase says its caches

**Decision**: every capture in `scripts/*.mjs` passes `maxBuffer: OUTPUT_LIMIT_BYTES` (256 MiB, `scripts/child-output.mjs`);
`check-coverage` and `audit-gate` print one line naming the limit when `ENOBUFS` stops a child, and fail. A script that
echoes a child's output sets `process.exitCode` and returns. `scripts/output-limits.test.mjs` fails both a capture with
no limit and an echo followed by `process.exit(`. A full `GATE_PHASE` (`full` or `1`) prints one line: every stage runs, the Prettier cache still applies, and `rm -f .prettiercache && GATE_PHASE=full git push` skips nothing. The push's `lint` also runs ESLint uncached (no `--cache` in `package.json`): a cached run replays an
old verdict of a type-aware rule (typescript-eslint FAQ, "Can I use ESLint's `--cache` with typescript-eslint?": "it
will only work reliably for untyped rules -- and even then, not always",
https://typescript-eslint.io/troubleshooting/faqs/eslint/). Measured 2026-11-19, median of 3 runs per mode on the
maintainer's Mac, one file changed: 4.0 s cached, 11.6 s uncached. `fix`, the staged pass and `lint-changed` keep
their cache.

**Context**: a sync child call (`spawnSync`, `execSync`, `execFileSync`) keeps stdout and stderr together up to
`maxBuffer`, 1 MiB by default; past it the child is killed (`ENOBUFS`, status null) and a check that reads only
`status` fails with no reason. Measured (Node 24.10.0, macOS): 600 KiB on stdout plus 600 KiB on stderr ends in
`ENOBUFS`, and with 64 MiB the same call ends in status 0. A script that echoes a captured output and then calls
`process.exit()` loses its tail on a pipe: 65,536 of 1,048,576 bytes arrive, while `process.exitCode` and a return
deliver all of them. `GATE_PHASE=full` was documented as "the full chain"; it runs every stage, but Prettier still reads `.prettiercache` (no workflow restores it, so CI starts without).

**Status**: in force. **Evidence**: `scripts/child-output.mjs`, `scripts/child-output.test.mjs`, `scripts/output-limits.test.mjs`, `scripts/verify-push.test.mjs`.

## [2026-11] Stryker runs the suite in the `forks` pool, as `vitest run` does

**Decision**: `stryker.config.json` sets `vitest.pool` to `forks` (an option new in Stryker 10.1.0), so the weekly job and
`vitest run` load a file's imports the same way. `scripts/mutation-scope.test.mjs` fails when the pool Stryker names
differs from the one `vitest.config.ts` names (the vitest default, `forks`, when it names none).

**Context**: no failure here; this is parity. Stryker's vitest runner defaults to the `threads` pool, a worker thread per
test file; `vitest run` defaults to `forks`, a process per file, and `vitest.config.ts` names no pool. An import that
cannot load in a second worker thread therefore passes the gate and fails the weekly job. template-next-seo went red that
way on 2026-11-09: a native addon, loaded through `next-intl/plugin`, loaded in the first worker thread and failed in the
next with "Module did not self-register", before Stryker mutated anything. Stryker 10.0.0 hid such a failure (a test
file that fails to load counted as no tests); 10.1.x, which runs here, reports it. This repo imports no native addon
today, so it is green; the same default would turn it red the day one arrives.

**Consequences**: a failed Stryker run leaves `.stryker-tmp`, a full copy of the repository. In template-next-seo
`vitest run` collected that copy because its `include` is a wildcard; here every `include` pattern starts at the repo
root, and probe files under a stale sandbox were not collected, so no `exclude` was added. A second case in the same
test file fails when an `include` pattern starts with `**`, the form that would reach the copy.

**Status**: in force. **Evidence**: `scripts/mutation-scope.test.mjs`, `stryker.config.json`.

## [2026-11] Inter is self-hosted by default

**Decision**: `webFontUrls` in `app.config.ts` holds the Google Fonts stylesheet URL for Inter
(`family=Inter:wght@100..900`), so the font plugin downloads and bundles Inter at build time. A fork that wants no web
font empties the list.

**Context**: with the list empty, `--font-sans` named Inter first but no machine without Inter installed had it, so
the page took the machine's own sans-serif: DejaVu Sans on the GitHub runner, WenQuanYi Zen Hei in the Playwright image
(Chromium over CDP). Measured in CI, the document height
moved between a runner and a Playwright image: 3557 px against 3282 px at a 390 px viewport, 1971 px against 1856 px at 1440 px. The geometry
specs then measured a font nobody ships.

**Consequences**:

- The build downloads the font stylesheet and the font files once and the site serves them: no runtime request to
  Google, and the CSP keeps `font-src 'self'`.
- The service worker precaches the woff2 files (`workbox.globPatterns` in `vite.config.ts` include `woff2`), so the
  font works offline.
- Every machine renders Inter, so the geometry specs measure the shipped font; only glyphs Inter lacks, and text drawn
  before it loads, use the machine's fallback.
- A fork that empties the list accepts machine-dependent page geometry.
- The build needs the network for the font host; `scripts/app-identity.test.mjs` pins that the default list holds an
  Inter URL.

**Status**: in force. **Evidence**: `app.config.ts`, `scripts/app-identity.test.mjs`.

## [2026-11] A browser subscription started in an effect is released

**Decision**: every `no-leaked-*` rule of `eslint-plugin-react-web-api` (pinned exactly at 5.28.8; listener, fetch,
IntersectionObserver, interval, ResizeObserver, timeout) is an error over the files the React rules cover. Named rules,
never a preset, so a new rule in a release cannot change the gate. The guard tests lint a leaking and a released form
for each rule and fail when one is dropped. A state value rebuilt from other values in an effect is already reported by
`react-hooks/set-state-in-effect` (a guard case pins it), so no second effect plugin was added.

**Context**: types, unit tests and the other lint rules all pass on an effect that adds a listener, starts a timer, an
observer or a request and returns no cleanup. The leak shows only as work that keeps running after unmount. The whole
tree linted clean with the rules on, so nothing needed fixing at adoption.

**Limits**: a state copy of a prop with no effect (`useState(props.value)`) is reported by no rule; the guard file
records it as a known gap.

**Status**: in force. **Evidence**: `scripts/lint-guards.test.mjs`, `eslint.config.js`.

## [2026-11] The commit hook formats every file the push gate checks for format

**Decision**: `scripts/lint-staged-coverage.test.mjs` takes every tracked file that prettier would check (not ignored,
has a parser) and asserts that it matches a `lint-staged` glob, matched the way lint-staged matches (picomatch, `dot`,
`matchBase` for a pattern without a slash). `.mjs` and `.cjs` joined the code glob, because ESLint and oxlint both lint
them; `.css` and `.html` joined the prettier-only glob.
The same file runs the configured oxlint and ESLint commands on tracked files they ignore: oxlint exits 1 with "No
files found to lint" unless `--no-error-on-unmatched-pattern` is set, so a commit of only ignored files (the Vite type
declarations, the generated service worker) failed the hook; ESLint warns on each such file unless `--no-warn-ignored`.

**Context**: `format:check` runs `prettier --check .`, which reads `.mjs`, `.css` and `.html` files that the hook never
formatted, so a misformatted one passed the commit and failed the push.

**Status**: in force. **Evidence**: `scripts/lint-staged-coverage.test.mjs`, `package.json` `lint-staged`.

## [2026-11] Gate checks refuse a value they cannot judge

**Decision**:

- `audit-gate` judges an advisory by its own rating; the package it was reached through stands in only when npm
  printed none, and an advisory reached through two packages is listed once, at its highest rating. A low advisory
  behind a high package is no longer red; a critical one behind a low package is.
- `docs:check` refuses a suite in `gate-tiers.json` whose `max` is not a positive integer or that lacks `dir`, `match`
  or `count`, reads `docs/` as a doc folder, and judges `file.ext:12:5` like `:12`.
- `check-version-holds` takes a URL or the path of an existing file as evidence, never a path with a line number.
- `gate:integrity` finds its base itself (`origin/master`, else `origin/main`) and exits 2 when neither exists; an
  explicit `--base` is used as given.
- A test pins `--no-renames` in the suppression read, and where a template has `.size-limit.json`, every entry must
  carry a byte `limit` and `brotli: true`.

**Context**: each gap let a gate pass, or fail, for the wrong reason. A comparison with an absent, NaN or string
ceiling is false both ways, so the suite was never judged. size-limit enforces an entry only when it has a limit. A
renamed file's added lines drop out of the `AM` diff filter unless rename detection is off. A hard-coded
`origin/master` fails where the default branch is `main`. An advisory took the rating of whatever package it came
through.

**Status**: in force. **Evidence**: `scripts/audit-gate.test.mjs`, `scripts/docs-check.test.mjs`, `scripts/check-version-holds.test.mjs`, `scripts/check-gate-integrity.suppressions-3.test.mjs`, `scripts/size-limit-budgets.test.mjs`.

## [2026-10] The probe stops its server, and the group a killed probe left

**Context**: the probe started `npm run dev|preview` with a bare `spawn` and `server.kill()` in a `finally`. It took its
port whether or not something already answered there (another checkout's server was measured); a signal or a failed
browser launch skipped the cleanup; `kill()` reached the npm wrapper only; and a probe killed with SIGKILL or a power cut
runs no cleanup, so its server kept the port.

**Decision**: `withServer` in `scripts/probe.mjs` spawns the server `detached` on the first free port with `--strictPort`
and stops the whole group (negative pid) on every way out: the body returning or failing, SIGINT, SIGTERM, SIGHUP,
process exit. `scripts/server-group.mjs` (framework-neutral) stops a group with SIGTERM, a bounded wait, then SIGKILL, and
records it in `.probe/server.json` (pid, port, spawn arguments, owner pid, `ps` start time). The next run stops a recorded
group only when the recorder is gone, the group exists, the process at that pid started when recorded (1 s tolerance) and
its command line carries every recorded argument as a whole word; otherwise it leaves the group alone, with one line.
Never by port or name. The wait is asynchronous: a leader that is this process's child stays a zombie, which still
answers signal 0, until the loop reaps it.

**Consequences**: one record per checkout, and a run that is ending removes it only when it holds its own group, so the
last probe to start owns it; a kill in the ~20 ms (measured in a sibling template) between the spawn and the record (two
`ps` calls) leaves a group nobody knows; a group that cannot be signalled keeps its record; the exit of the process cannot
wait, so it sends SIGTERM only and leaves the record while the group is alive, for the next run to settle; without `ps` a
record is never acted on.
Measured in a sibling template, not re-run here: `ps -ww -o command=` of the npm wrapper reads
`node <path>/npm run dev -- --port N`, then `npm`, then `npm run dev --port N`, so arguments are compared, not text
recorded at spawn.

**Status**: in force. **Evidence**: `scripts/server-group.test.mjs`, `scripts/probe.test.mjs`.

## [2026-10] docs:check reads the tree as a clean checkout does

**Decision**: a path in a doc resolves only to a file git lists (tracked, or new and not ignored) that is on disk, or to a
folder holding one; this file is judged the same way, so an evidence link that points nowhere is red. A path that ends in
a line number is red: cite the symbol. This file also keeps its shape: one index row per entry heading, at most 30 lines
after a heading. A browser suite's measurement is printed on every run, and no suite carries a hand-written count. Where
git cannot list the files, the run says the path and line-pointer checks were skipped instead of claiming them.

**Consequences**: the disk alone answers differently on a machine that kept an emptied folder or an ignored file than on
a clean checkout, so the same docs were green here and red in CI. A line number moves with every edit and nothing can
check it; a symbol can be searched. A cap and an index that only prose states are exceeded one entry at a time, and a
typed `_measured` count was already three behind here (13 against 16 tests).

**Status**: in force. **Evidence**: `scripts/docs-check.test.mjs`, `scripts/docs-check.mjs`.

## [2026-10] The gate's strict flags are read from the commands

**Decision**: `docs:check` expands every gate script through its `npm run` steps and requires the flags that make a tool
strict. For the linters that is `--max-warnings 0` and `--deny-warnings`; a test runner runs once (`vitest run`) and never
watches. `--passWithNoTests` may appear only in the iterate chain, the check `moments.iterate` names in
`scripts/gate-tiers.json`. The arguments after a hop's `--` count as part of the target script's last command, a command
ends at `&&`, `||`, `;` or a newline outside quotes, `NAME=value`, `cross-env`, `env` and `npx` are looked through, `npm test`
counts as `npm run test`, and the last `--max-warnings` value is the one judged.

**Consequences**: the chain view is derived from `package.json` and then compared with it, so a flag dropped from a script
is dropped from the view the same way and both equality checks stay green. A lint that tolerates warnings, a test run that
watches, or a "no tests found" pass is a gate that approves what it did not run.

**Status**: in force. **Evidence**: `scripts/docs-check.test.mjs`, `scripts/docs-check.mjs`.

## [2026-10] Gate tests pin the git defaults their flags override

**Decision**: a fixture repository sets repository-local git config that is the opposite of what each git flag of the
gate overrides (`diff.renames`, `diff.noprefix`, `core.quotepath`, `color.diff`). That config beats the developer's global
one, and the gate's own git reads it too.

**Consequences**: a flag's test is red on removal only while git would otherwise do the other thing. Measured in sibling
templates on a scratch copy of the checker, one flag deleted at a time, under a global config that agrees with the flags
(`diff.renames=false`, `diff.noprefix=true`, `core.quotepath=false`): deleting `--no-renames`, `--no-prefix` or the
quotepath override left the suite green; with the fixture defaults those deletions fail 2, 81 and 2 tests, and deleting
`--no-color` fails 85 under the fixtures' `color.diff=always`. The same fixtures change is made here.

**Status**: in force. **Evidence**: `scripts/check-gate-integrity.fixtures.mjs`.

## [2026-10] The app sits at the git root

**Decision**: `scripts/check-hooks.mjs`, the first step of `verify:iter`, `verify` and `verify:scaffold` (the other chains
run those), refuses an app whose folder is not the git root, CI included, and says so in three lines.

**Consequences**: the gate scripts read git paths relative to the repository root (staged names, the hooks path,
`ref:path`). From a subfolder they match nothing and say nothing, and the hooks check itself resolved the hooks folder
against the folder it ran in, so an installed app there passed while git ran no hook. A refusal costs a sentence in the
fork checklist (`README.md`); support costs every script a rewrite and a test of its own.

**Status**: in force. **Evidence**: `scripts/check-hooks.test.mjs`.

## [2026-10] The type check is incremental per project

**Decision**: the type check covers three projects: the app (its `include` holds `src/`, the unit tests with it), the
Node scripts (`vite.config.ts`, `vitest.config.ts`, the Vite plugins) and the browser specs (`tsconfig.e2e.json`: those
specs, their support code and both Playwright configs, which no project checked before). Each sets `incremental` and its
own `tsBuildInfoFile` in `.tsbuild/` (git-ignored; not under `node_modules`, which a clean install empties). The app and
Node projects also set `noUncheckedIndexedAccess` and `noImplicitOverride`; the browser project inherits them. A fourth
project for the unit tests extended the app one and listed all of `src/` again, so `tsc -b` checked every source file
twice; it is gone (`typecheck:force` 4.0-4.7 s to 3.3-3.7 s here). Tests import `describe` and `it` from `vitest`, so
they need no global types, and a vitest global in a production file is still `TS2593`. The test pins one state file per
project, none under `node_modules`, every `tsconfig.*.json` of the root referenced, every `e2e/` file, unit test and the
vitest config inside some project, and no file in two.

**Measured** (TypeScript 6.0.3, one machine, a scratch copy of the branch, the ratios matter): a plain `tsc -b` took 2.6 to
3.5 s on every run, unchanged tree included (four runs). Now 3.0 s cold, 0.07 s unchanged, 0.7 s after touching one e2e
file, 0.9 to 2.0 s after touching one file under `src/` (measured when the unit tests had a project of their own).

**Consequences**: a plain `tsc -b` does not see a dependency changed in `node_modules`: in a sibling template a changed
type file in a dependency left it at exit 0 while `tsc -b --force` exited 2 with the real error (not re-run here). The
push tiers run the forced check (`typecheck:force`, 3.0 to 3.4 s here); the iterate chain, the pre-commit hook and `build`
keep the plain one, so after `npm ci` or a lockfile change an iterate run wants `npx tsc -b --force` once. The locale
JSON joined the `include` of the app project: removing the used key `appName` from
`public/locales/en/common.json` now fails a plain `tsc -b` (TS2345 in the footer, measured here); a sibling template saw
exit 0 from the plain run before the listing and TS2345 only from `--force`. Other inputs outside an include are seen
only at the push. The first run after a clone, or after removing `.tsbuild/`, costs the cold time.

**Status**: in force. **Evidence**: `e2e/support/tsconfig-graph.test.ts`.

## [2026-10] Block-axis spill is measured with a font-size allowance

**Decision**: `hasBlockOverflow` (`e2e/support/geometry.ts`) is the vertical twin of `hasContentOverflow`: an element
whose `scrollHeight` exceeds its `clientHeight`, with the same exemptions (`overflow-y: auto | scroll`, a box that is
exactly `inline`). Both geometry specs call it and report a `block-spill` line. `hidden` is not exempt, because clipped
content is lost content. Fields are skipped on both axes.

**Why not a flat pixel**: a first run at one pixel flagged tight-line-height headings in a sibling template (a 36px heading
in a 40px line box read `block-spill=42-40`): the font's content area is taller than the line box and Chromium counts the
overhang in `scrollHeight`. On a bare page (measured in a sibling template, not re-run here), 36px text in a 36px line
box reads 2px over in Chromium, 1px in Firefox, 0 in WebKit; a wrapped label in a one-line box reads 264px over in all
three. The tolerance is 1px plus a quarter of the element's font size (`LINE_BOX_OVERHANG_EM`): it clears every heading in
a tight line height and still flags a spill of a line or more.

**Consequences**: a spill of a few pixels on large text is invisible to this check; that is the price of not flagging
every tight heading in every engine.

**Status**: in force. **Evidence**: `e2e/support/geometry.test.ts`, `e2e/support/measure.test.ts`.

## [2026-10] WebKit's report of a native select is not a CSP finding

**Decision**: under the shipped policy WebKit reports every native `<select>` as one `style-src-attr` violation (blocked
inline, no source position, target the `<select>`) plus one generic console line, "Refused to apply a stylesheet because
its hash, its nonce, or 'unsafe-inline' ...". Chromium and Firefox report nothing for a select (measured on a bare page
in all three, in a sibling template). The header's language switcher is a native select, so under `CROSS_BROWSER=1`
every route would fail the CSP guard in WebKit for a violation no template code causes. `e2e/support/csp-guard.ts` decides
per engine: in WebKit only, a `style-src-attr` event whose target is a `select`, that blocks inline and names no source
file, and that console line, are not findings. Every other violation fails in every engine: the unit test pins another
element, another directive, a blocked source and a source file.

**Consequences**: `e2e/csp-select.spec.ts` (a bare page with only a select, served with `buildContentSecurityPolicy`) is in
the cross-browser geometry set, so WebKit collects it; it fails without the exclusion. Known blind spot: a `style`
attribute written on a `<select>` itself reports identically in WebKit and is hidden with it; Chromium and Firefox are
unaffected because the exclusion is WebKit-only. The spec is one `test(` against the suite ceiling (18): the next browser
test folds into an existing case as a `test.step`, or the ceiling moves with a measurement.

**Status**: in force. **Evidence**: `e2e/csp-select.spec.ts`, `e2e/support/csp-guard.test.ts`.

## [2026-10] Exported hooks live in folders that hold hooks

**Context**: a hook exported from `src/lib/` or the router reads as a utility, so the next author does not look there and
writes the same logic a second time.

**Decision**: the local rule `local/hook-location` reports an exported name that starts with `use` and an uppercase
letter or a digit (React's own test for a hook name) outside `src/hooks/`, a page folder, `src/components/` and a store
folder. It reads exports in every form (a declaration, a destructured binding, `export { a as useA }`, a re-export, a
default export) and never the file name. The homes are one list, `HOOK_HOMES` in `eslint.config.js`, used as the
`ignores` of the config block that switches the rule on, so ESLint resolves them from the config's folder whatever
directory lint starts in. Tests and `src/test/` are exempt.

**Consequences**: an explicit `--config` that points at the config file from another folder makes that folder ESLint's
base path, and every `src/**` block then goes quiet, the zod import guard and the complexity ratchet included; no flow
of this repository does that. A hook in a new top-level folder is reported until the folder joins the list.

**Status**: in force. **Evidence**: `scripts/lint-guards.test.mjs`, `scripts/eslint-hook-location.mjs`.

## [2026-10] Mocks reset before every test

**Decision**: `mockReset: true` in `vitest.config.ts`. Vitest keeps a mock's calls and implementation from one test to the
next by default; resetting before each test returns a mock to the implementation it was created with, so the order of the
tests in a file cannot decide a verdict. A mock therefore keeps only the implementation it was created with: a return
value or a spy is set inside the test or in a `beforeEach`, never once at module level.

**Consequences**: when the option went on, the whole unit suite stayed green (2,110 tests in 89 files; the one red was a
gate test that objects to the scratch config file the run used), so no test relied on leaked mock state. The hand-rolled
resets already in some tests stay; removing them is a separate cleanup. A leak test runs one dirtying case twice and fails
whenever the reset is missing, whichever order the runner uses; the config test pins the value.

**Status**: in force. **Evidence**: `src/test/mock-reset.test.ts`, `scripts/vitest-config.test.mjs`.

## [2026-10] The iterate chain: a config edit reruns all, ESLint sees the diff

**Context**: `verify:iter` answered about something other than the change in five ways. (1) The runner's own
triggers (`**/package.json/**`, `**/{vitest,vite}.config.*/**`) never match a config file, and a `**` never crosses
a dot-directory: under `.worktrees/` not even `package.json` fired, and a dirty `vitest.config.ts` ran only the test
files that import it. (2) The Tailwind lint rules read the stylesheet themselves and ESLint's cache keys on the
linted file and the resolved config only, so after a stylesheet change a cached run replays the old verdicts
(`scripts/lint-config.test.mjs` shows it against ESLint with a stand-in rule). (3) oxlint has no types, so
type-aware findings appeared first at the commit hook. (4) A scratch script under tracked `.cursor/` was linted by
both linters. (5) `scripts/mutation-scope.test.mjs` reads `stryker.config.json` as text, so `--changed` never
selects it for an edit of that file alone.

**Decision**: (1) `forceRerunTriggers` are literal paths anchored at the repository root, glob syntax escaped
(`forceRerunTriggersFor` in `vitest.config.ts`); the vite config counts too, this one merges it. (2) `eslint.config.js`
puts a fingerprint of the stylesheet, the local files it imports and the installed version of each package it
imports (`scripts/css-fingerprint.mjs`) into `settings` for `**/*.tsx`; ESLint hashes `settings` into every cache
entry, so `fix` and the staged pass follow it with no second cache. (3) `scripts/lint-changed.mjs` lints what
differs from HEAD plus untracked files, with the `lint` flags and the cache of `fix`. (4) Both linters ignore `.cursor/`.
(5) The chain runs the scope test by name.

**Consequences**: a dirty `package.json` or vitest config costs the whole suite on purpose, over the 15 s iterate
budget by design (`VERIFICATION.md` § Phases has the measured runs). Rejected: the stylesheet hash in the cache path,
which a sibling template measured as silently skipped when `.eslintcache` already exists as a file. Not covered: a
patched copy of a package with an unchanged version (the package's files are not hashed).

**Status**: in force. **Evidence**: `scripts/vitest-force-rerun.test.mjs`, `scripts/css-fingerprint.test.mjs`,
`scripts/lint-config.test.mjs`, `scripts/lint-changed.test.mjs`, `scripts/iterate-chain.test.mjs`.

## [2026-10] Tailwind scans an allowlist: `@source` names the folders

**Context**: Tailwind 4 emits a rule for every class-shaped string in every file it scans, so with automatic
detection a class quoted in a test, a spec, a script, a root config file or a doc page can become CSS that no page
uses.

**Decision**: `src/index.css` imports Tailwind with automatic detection off (`source(none)`) and names what is
scanned in `@source` lines: `src/` minus tests and test helpers, paths resolved from the stylesheet.
`src/pages/DevPlayground` is dev-only but stays scanned, because the dev server needs its utilities.

**Consequences**: a new top-level folder that holds class names needs its own `@source` line, or its utilities
silently do not ship; so does `index.html` the day it carries a utility class (today it carries none, only plain class
names). The shipped CSS size before and after is not measured here. The stylesheet is also the
input of the ESLint cache fingerprint, so editing it re-lints every `.tsx` file once (see the iterate-chain entry).

**Status**: in force. **Evidence**: `src/index.css`; `scripts/tailwind-sources.test.mjs` builds it with the plugin
`vite.config.ts` declares and fails when a test, a script, a doc page or an unlisted folder ships a rule.

## [2026-10] Gate scripts cannot pass silently or race on ports

**Context**: (1) The entry check `import.meta.url === new URL('file://' + process.argv[1]).href`, in 15 scripts (two
more spelled it with `pathToFileURL`, which a symlink also defeats), is false through a symlink or for a path with
`#`, `%` or `?`: the script skips its check and exits 0, a pass that checked nothing. (2) `gate-trace` trimmed the
front of `git status --porcelain`, so the first line of an unstaged edit (` M path`) lost its space and the path
parse shifted by one character: a `.cursor/` file counted as code. (3) `docs:check` reported a helper named `fit` or
`xit` that the file declares itself as a focused or skipped test. (4) The preflight called a port busy on one look.
(5) Tests bound `listen(0)` ports from the OS's ephemeral range, where parallel tests meet each other's sockets.

**Decision**: (1) `scripts/is-entry-point.mjs` (real path, encoded) in every script that runs only when started;
`is-entry-point.test.mjs` fails a hand-written guard, and `check-gate-env.mjs` became importable (a `main()` behind
the guard) so its port check can be tested. (2) `gate-trace` trims only the end of the status text. (3) A Jest name
the file declares itself is its own helper; an imported or destructured one is still read, it may be the Jest
global. (4) A port is busy only when two looks 150 ms apart both find it busy (`isPortBusy`). (5) Tests that bind
sockets take ports from `scripts/quiet-ports.mjs`: 10000-19999, below both ephemeral ranges, one window per
checkout, one lane per test file.

**Consequences**: the preflight waits 150 ms longer on a port that really is busy. How often one look alone read a free
port as busy is not measured in this repository. A new test file that binds sockets adds a lane to
`quiet-ports.mjs`; its test refuses an overlap.

**Status**: in force. **Evidence**: `scripts/is-entry-point.test.mjs`, `scripts/gate-trace.test.mjs`,
`scripts/docs-check.test.mjs`, `scripts/check-gate-env.test.mjs`, `scripts/quiet-ports.test.mjs`.

## [2026-10] Default CSP and security headers ship with the template

**Context**: the template told a fork to set CSP on its host. A browser blocks a CSP violation with one console line
and fails no test, so a new inline script or third-party origin passes every functional spec and breaks in production.

**Decision**: `vite-plugins/security-headers.ts` is the one definition of the response headers. `closeBundle` writes
`dist/_headers` from the final `dist/index.html`; `configurePreviewServer` sends the same set on `vite preview`.
`script-src 'self'` plus a `sha256` per inline script of the built page; no `unsafe-*` source; `connect-src` is `'self'`
plus the origin of `VITE_API_URL`; `object-src` and `frame-ancestors` are `'none'`. HSTS has no `preload` (hard to undo,
the domain owner's call). COOP is `same-origin`. The dev server sends no policy: HMR needs inline scripts.

**Consequences**:

- `connect-src` allows the localhost API origin unless `VITE_API_URL` is set for the production build.
- zod 4 probes JIT with `new Function('')`, which the policy reports. `z.config({ jitless: true })` in
  `src/lib/zod.ts` switches the probe off, and a lint rule keeps every module importing `z` from there, so the
  import order cannot bring the probe back; never add `'unsafe-eval'`.
- Playwright 1.63.0's Firefox (build 1543) intermittently never finishes `page.goto` on a COOP page: 2 timeouts in
  3 rounds of 40 by default, 0 with `browser.tabs.remote.useCrossOriginOpenerPolicy` off, which the `firefox` project
  in `playwright.config.ts` sets. The header stays sent. Lift condition: SKELETONS.md.

**Guards**: `API_DEFAULT_URL` in `src/lib/constants.ts` feeds both API call sites and the plugin;
`vite-plugins/security-headers.test.ts` pins the header set; `e2e/support/fixtures.ts` fails a preview spec on a CSP
violation (ESLint bans importing `test` from `@playwright/test` in `e2e/*.spec.ts`); `e2e/security-headers.spec.ts`
compares `vite preview` with `dist/_headers`.

**Status**: in force. **Evidence**: PR #75; `vite-plugins/security-headers.ts`.

## [2026-10] Lighthouse CI runs in CI as its own job

**Context**: `perf:ci` existed and ran in no pipeline, so the Lighthouse budgets gated nothing (the shape of the
`verify:pwa` hole in "The gate is `verify`").

**Decision**: `lighthouse.yml` runs weekly and on demand: build, then `npm run perf:ci` against `vite preview` with the
budgets in `lighthouserc.json`. It is NOT a required check, runs on no pull request, and stays out of `verify` and
`verify:ci`, so the push gate pays nothing. `--no-sandbox` is a CLI argument in CI only. `startServerReadyPattern` is
`Local`, not `Local:`: vite colours the label, so `Local:` never matched under CI colours and every run waited out the
30 s ready timeout.

**Consequences**: one run on a shared runner has variance, so every budget except accessibility is `warn`. A red
accessibility score is a finding; a yellow performance number is a signal (artifact `lighthouse-reports`, 7 days). If
accessibility fails with no change that explains it, raise `numberOfRuns` to 3 on one URL before relaxing the budget.
Three runs over several URLs and form factors stays rejected (REJECT list).

**Status**: in force. **Evidence**: PR #75; `.github/workflows/lighthouse.yml`, `lighthouserc.json`.

## [2026-10] Dependency holds are a checked file

**Context**: holds (a package kept below a major) lived as prose in three places, and nothing stopped an agent from
bumping a held package by hand: a Dependabot `ignore` stops only the bot.

**Decision**: `scripts/version-holds.json` is the one list (package, held range, reason, lift condition, evidence,
optional `reviewBy`). An entry's evidence is a URL (a commit or pull request of this repository, or the upstream file
that states the constraint); a `file:line` drifts with every edit. `scripts/check-version-holds.mjs`, inside `verify` and
`verify:scaffold`, fails when a manifest range or the lockfile version leaves the range, when `.github/dependabot.yml`
lacks the matching npm `ignore`, or when an entry's package is absent. Held today: `typescript`, `eslint`, `@eslint/js`,
`@types/node`, `vitest`, `@vitest/coverage-v8`, `msw`. A lift is one commit: the hold entry, the Dependabot ignore and
the bump together.

**Consequences**: three pins are not holds and stay outside the file.

- `oxlint` is tilde-pinned and moves in lockstep with `eslint-plugin-oxlint`.
- `proxy-agent` is a root devDependency only to satisfy the optional peer that the `@puppeteer/browsers` security floor
  brings (`@lhci/cli` pins its own nested 6.x); nothing imports it. Remove it when `@lhci/cli` moves to `proxy-agent` 8
  or `@puppeteer/browsers` widens the peer.
- `eslint.config.js` turns `no-unsafe-enum-assignment` off for `src/store/utils/createSelectors.ts` only, because
  typescript-eslint 8.71 false-fires on a computed `keyof` key (typescript-eslint #12966). Delete the block when the
  issue is closed and `npm run lint` passes without it.

The release-age cooldown is `min-release-age=3` (days) in `.npmrc`. A deliberate younger install passes
`--min-release-age=0` on that one command; `.npmrc` is never edited for it.

**Status**: in force. **Evidence**: PR #74; `scripts/check-version-holds.mjs`.

## [2026-10] `safeFetch` throws `ApiError`, so a 404 is no longer retried

**Context**: a non-2xx response in `src/lib/api/safeFetch.ts` threw a plain `Error` with no status, while `shouldRetry`
in `src/lib/queryClient.ts` skips 4xx only when the error carries a numeric `status`. Every HTTP error through
`safeFetchQueryFn` was retried `QUERY_MAX_RETRIES` times, a 404 included.

**Decision**: `safeFetch` throws the existing `ApiError` from `src/lib/api/client.ts` (same message, plus `.status`).
No second error type: the retry policy and `useLoginForm` already read `ApiError.status`.

**Consequences**: a 404 reaches the endpoint once; a 500 still reaches it `QUERY_MAX_RETRIES + 1` times.

**Guards**: `src/lib/queryClient.test.ts` and `src/lib/api/safeFetch.test.ts` (reverting `safeFetch.ts` turns them red).

**Status**: in force. **Evidence**: PR #73.

## [2026-10] A flaky pass fails CI, and the Firefox navigation flake is fixed at its cause

**Context**: a test that failed and then passed on a retry was reported "flaky" and counted as a green run, so the
flake merged unnoticed. `e2e/layout-geometry.spec.ts` in Firefox hit `page.goto: NS_BINDING_ABORTED` on the second
route in two of 23 CI runs, each green only because the retry passed.

**Decision**: both Playwright configs set `failOnFlakyTests` on real `CI`, next to `retries: 2`; on the desk run
`retries` is 0 and the flag is off. The spec opens one fresh page per route and closes it once measured, instead of
navigating one page through three routes. Cause (probe, 50 iterations each): after `load` the app is still fetching
locale files and lazy chunks and registering the service worker, and a navigation issued then cancels that work. A
fixed pause or a network-idle wait also cured it but costs time; a fresh page costs about 0.2 s per test.

**Consequences**: the link between the probe and the two CI failures is inference (the real spec never aborted locally
in 540 Firefox runs). If the flake returns, `failOnFlakyTests` turns it red; the next step is then a dated quarantine,
not another guess.

**Guard**: `scripts/check-playwright-gate-config.test.mjs` pins both values for both configs.

**Status**: in force. **Evidence**: PR #69.

## [2026-10] zizmor audits the workflow files in CI

**Context**: the SHA pins ("Every GitHub Action is SHA-pinned") are only as good as the check that notices the next
unpinned `uses:`; nothing did, and `persist-credentials` appeared 0 times against 7 checkouts.

**Decision**: `security.yml` has a third job, `Workflow audit (zizmor)`, on a pull request that changes `.github/**` and on the weekly
schedule. It runs
`zizmorcore/zizmor-action` (SHA-pinned, zizmor `version: 1.30.1`), audits `.github/workflows` online, reads
`.github/zizmor.yml`, writes annotations, and fails on `min-severity: medium`. It is not a required check (a
path-filtered job reports nothing on other pull requests). Every `actions/checkout` carries `persist-credentials: false`.

**Consequences**:

- Online zizmor grades `artipacked` Low and offline grades it Medium, so `.github/zizmor.yml` remaps it to medium: one
  config, one verdict, for the job and for the local `uvx zizmor@1.30.1 .github/workflows`.
- `adhoc-packages` is ignored for the whole of `ci.yml` (the deliberate `npm install -g npm@^11.14.0` steps); no other
  ignore entry.
- Dependabot moves the action's SHA, not its `version:` input. A newer zizmor is a deliberate edit of `version`.

**Status**: in force. **Evidence**: PR #69; `.github/zizmor.yml`.

## [2026-10] Every GitHub Action is SHA-pinned

**Context**: a floating `@vN` tag stays movable; GitHub's immutable releases protect only releases whose publisher
opted in (of the six pinned releases on 2026-10-04, four were not immutable).

**Decision**: every `uses:` in `.github/workflows/*.yml` is pinned to a full 40-hex commit SHA with the released version
as a trailing comment (`uses: actions/checkout@<sha> # v7.0.1`). Dependabot's `github-actions` ecosystem rewrites the
SHA and the comment together. `ci.yml` and `security.yml` default to `permissions: contents: read`; only the job
that needs write grants it.

**Consequences**: `SECURITY.md` carries the disclosure policy. zizmor (above) enforces the pin on every PR.

**Status**: in force. **Evidence**: PR #68.

## [2026-10] Guard and coverage audit fixes

**Context**: two audit rounds sabotaged the guards and found holes that a green suite hid. Each fix has a test that is
red without it.

**Decision** (one line per fix; the guard is the source of truth):

- `docs:check` ciSteps: every `run:` step in a PR-triggered workflow, including each line of a block scalar, is in
  `gate-tiers.json` § `ci.allowedRunSteps` or the check names the file:line.
- `docs:check` rulesetContexts: every required check in `.github/ruleset.json` resolves to a workflow job, or is in
  `ci.rulesetContextAllowlist`; a context GitHub renders only at runtime prints one non-failing line.
- `.size-limit.json` has a total-JS entry (187 KB brotli), so a dynamically imported chunk under a new name cannot ship
  unseen.
- `e2e/layout-geometry.spec.ts` asserts `scrollbar-gutter: stable` on `<html>`.
- `src/App.test.tsx` covers the error-boundary wiring and the PWA update toast staying outside `ErrorBoundary`.
- `src/lib/api/client.test.ts` covers every branch of `isSafeForAuth` (the cross-origin token-leak guard);
  `ProtectedRoute`'s hydration gate and the `partialize` token exclusion in `userStore` have tests.
- `e2e/a11y.spec.ts` scans `/dashboard` with an explicit fourth `test()`; the suite ceiling is `suites.e2e.max` in
  `gate-tiers.json`, so a route list loop is not used (it collapses to one call site).
- The dead `cross-fetch` shim is gone; `scripts/mutation-scope.test.mjs` flags a Stryker or coverage entry for a missing
  file.

**Status**: in force. **Evidence**: PR #66, PR #67.

## [2026-10] Override floors carry a major cap

**Context**: an `overrides` floor is the fix for a fresh advisory, and an uncapped one (`>=5.0.8`) ages into the next
advisory's range and turns the audit gate red itself. Two of ours did (`brace-expansion`, `fast-uri`).

**Decision**: every floor in `package.json` `overrides` is `>=fixed <next-major`, raised when a new advisory lands.
Two-major consumers get one floor per major (`js-yaml@^3`, `js-yaml@^4`), keyed by package, not by parent. A floor is
never removed to quiet npm. `basic-ftp` is closed by a root floor `>=6.2.1 <7`, a major past `get-uri`'s own range.

**Consequences**: no guard checks the cap; it is a review rule. `audit:gate` fails closed on any high or critical
advisory, so a stale floor shows up there. An audit allowance is the last resort (see "The gate is `verify`").

**Status**: in force. **Evidence**: 7bdf539, 348e8b5; `package.json` `overrides`.

## [2026-10] Playwright `maxFailures: 10` on the gate run and in CI

**Context**: in a sibling product forked from this template, 22 of 60 pushes in 30 days went red, and a red push ran up
to 21 minutes against about 5 for a green one, because every failing test waited out its own timeout.

**Decision**: `playwright.config.ts` caps `maxFailures` at 10 when `usePreview` is true (CI or
`PLAYWRIGHT_USE_PREVIEW=1`); `playwright.dev.config.ts` caps at 10 when `CI` is set; the desk run against the dev
server stays uncapped in both configs. Each config writes to its own `outputDir` (`test-results/e2e`,
`test-results/dev`) so `--last-failed` never reads the other suite's record.

**Consequences**: measured on one broken shared invariant (630 tests, six workers): uncapped, 7.5 min and 55 failures;
capped at 10, 21 s; capped at 5, 15 s with half the failing neighbours reported. 10 is the value that settled.

**Status**: in force. **Evidence**: a12c2db; `maxFailures` in `playwright.config.ts`.

## [2026-09] Agent limits in a committed `.claude/settings.json`; one Dependabot group

**Decision**: `.claude/settings.json` is tracked. In every permission mode it denies reading `.env` files other than the
example, editing itself, force pushes, `--no-verify`, `git reset --hard` and `git clean -f`; it asks before edits of the
gate files. The rule text lives in `AGENTS.md` § Lanes. It is not a security boundary: a Bash rule matches the command
as written, so `sh -c`, a full binary path or a `git -C` prefix walks past it. The boundary stays the required CI check.
Cursor and Codex do not read the file.

**Dependabot**: one `minor-and-patch` group carries every non-major update (two groups rewrote `package-lock.json` and
the second PR conflicted), except the `size-limit` pair, which is excluded from it and lives in its own `size-limit`
group; a major still opens its own PR.

**Consequences**: `-uf` and a trailing `-n` still get past the git rules; more wildcards would catch commit messages,
so they stay documented, not chased.

**Status**: in force. **Evidence**: 2bb9b58.

## [2026-09] Test toolchain: Stryker 10 and jsdom 30, vitest held

**Decision**: Stryker 10 and jsdom 30 are taken; vitest stays on 4.x (`scripts/version-holds.json` has the reason and
the lift). A mutation floor is raised after a good run, never moved to fit a tool: `thresholds.break` stays 40.

**Consequences**:

- vitest 5 makes `document` a getter-only global in jsdom, so `scripts/probe.test.mjs` uses `vi.stubGlobal`.
- jsdom 30 needs Node `^24.15.0`, so `engines.node` and `.nvmrc` carry 24.15.0: a machine on an older 24.x fails
  `engine-strict` at install, the intended signal. `scripts/check-engines-floor.mjs` (in `verify` and
  `verify:scaffold`) fails when a lockfile bump raises a package's Node floor past `engines.node` or
  `.nvmrc`, and when the lockfile's root `engines` differs from `package.json` (the next `npm install`
  rewrites it and leaves a dirty lockfile that `npm ci` never shows).
- A mutation score measured with Stryker's incremental report present never represents CI's fresh checkout: delete
  `reports/stryker-incremental.json` before any measurement that decides something.

**Status**: in force. **Evidence**: 15751e9, PR #74.

## [2026-09] `size-limit` per-chunk brotli budget

**Context**: `check-web-vitals-chunks.mjs` asserts chunk composition, Lighthouse asserts total page weight, and Vite's
`chunkSizeWarningLimit` only warns. Nothing gated per-chunk bytes.

**Decision**: `size-limit` with `@size-limit/file` only (the time plugin cost 15 to 19 s per CI run and measured nothing
a budget used) and budgets in `.size-limit.json`, brotli: react-vendor 90 KB, i18n-vendor 22 KB, state-vendor 15 KB,
ui-vendor 12 KB, schema-vendor 22 KB, index entry 10 KB, total JS 187 KB. `npm run size:check` is part of the local gate. The service worker and
the workbox runtime are not budgeted: `vite-plugin-pwa` owns their size.

**Consequences**: a budget moves once, with the cause named (the entry chunk went 25 to 26 to 28 KB on dependency
minors, `zod` 4.6 alone +1.5 kB); the next unexplained growth is a hunt, not another bump. Zod then moved into its own `schema-vendor` chunk and the `index`
budget dropped from 28 to 10 KB, app code alone, so a zod bump moves the `schema-vendor` budget and an app change moves the
`index` one; `scripts/size-limit-budgets.test.mjs` fails a chunk group that has no budget (the sizes behind 22 and 10 KB,
from a recon build, brotli, not re-measured here: schema-vendor 19.56 kB, index 7.86 kB; the index measured 27.19 kB with
zod inside). Recalibrate per fork.

**Status**: in force. **Evidence**: 60b0ccd, 488a89a, 739e556; `.size-limit.json`.

## [2026-07] The gate is `verify`; `verify` is a superset of CI

**Context**: CI listed its own steps, and the PWA check, the bundle-size check and the chunk check each sat in only one
pipeline or none, so a green local gate did not predict a green CI.

**Decision**: every check lives in `package.json`, never only in a workflow file. `verify` holds all offline checks,
e2e included (preview-mode e2e catches SW and CSP regressions before CI). `verify:ci` is
what the CI `verify` job runs for a Dependabot pull request, and `.husky/pre-push` runs the phase-aware `verify:push` (`scripts/gate-tiers.json`;
tier law in `AGENTS.md` § Commands). The network-bound checks need the network, so they are in `verify:ci` only; `audit:gate` fails closed (high
or critical advisory, expired or stale allowance, its own failure) and `scripts/audit-gate.test.mjs` covers those paths.

**Consequences**:

- An audit allowance is the last resort: read the advisory's fixed range before trusting `fixAvailable`. Removing an
  allowance and adding the override that closes it are ONE commit, or the stale check fails the gate by design.
- The one allowance, `GHSA-fc5q-39xc-vjpf` (picomatch, high, taken 2026-11-18), was removed on 2026-11-19: GitHub
  withdrew the advisory on 2026-11-18 (`withdrawn_at` 15:38:56Z), npm stopped reporting it, and the stale check failed
  every push until the entry went.
- The commit hook runs `lint-staged`, the TDD sibling gate (against the index; `verify` repeats it over the branch with
  `--range`) and the docs check when docs are staged. A hook that commits for you is not adopted: it would sweep other
  dirty files into the commit.
- `scripts/ensure-playwright.mjs` parses `Install location:` from `playwright install --dry-run`, because a name check
  fails open across a Playwright bump; `scripts/ensure-playwright.test.mjs` pins the stale-cache case.

**Status**: in force. **Evidence**: bbe22b6 (PR #25), bb485c6; `package.json` `verify` scripts.

## [2026-10] The gate chain has one readable home

**Context**: the stage order was retold by hand in 32 places, unchecked: a comment dropped a stage.

**Decision**: `checks.<name>.chain` is derived from the script and `docs:check` fails on any difference
(deleting the view left pointers without a page). Elsewhere a file names a script and its purpose and points
at the view. A line outside it also fails when it names 3 or more distinct stages, or composes a script
whatever the count (a count of 3 never saw a pair): two of its parts (`a then b`, `x = a && b`) at most 2
words apart, or the script and one part (`x runs a`) at most 4, in one sentence. Names come from the repo
(multi-step scripts, their steps, `docs.stageWords`). The script is read by its own name, never by a word
filed under it, and must be strong; of two parts, one must be, unless `&&` or an arrow joins them. Strong: in
code or after `npm run`; spelled with a separator; a stage word no script or step spells (`eslint`, also a
step, stays ordinary until it is in code); adjacent names are one unit, strong when any is. Read: docs
(fences, tables, this file), workflow names and comments, `.husky/*` comments, `gate-tiers.json` prose.

**Consequences**: a false positive costs a reword, never an allowance; the windows and `RETELLING_MIN_STAGES`
move only on a measurement (places of the old tree caught, lines flagged on the rewritten tree):

| rule                                                 | caught of 32 | flagged |
| ---------------------------------------------------- | ------------ | ------- |
| 3+ stages (before)                                   | 25           | 0       |
| 2+ stages                                            | 31           | 40      |
| two stages and a connector (`&&`, `->`, `+`, `then`) | 17           | 0       |
| shipped                                              | 32           | 39      |

Of the 39, 21 state what a script is made of; 18 are ordinary (lists, prohibitions, history). Not caught: a
spread beyond the windows in words, lines or sentences, two bare words with no mark, script comments, code,
issue templates, app copy, a one-name statement in a `gate-tiers.json` description (read without its key), a
one-name alias statement in prose (a line saying one script is an alias of another).

**Status**: in force. **Evidence**: `scripts/docs-check.mjs` and its test, `scripts/gate-tiers.json`.

## [2026-07] ESLint 10; `settings.react.version` must be a literal

**Context**: `eslint-plugin-react` caps its `eslint` peer at `^9.7` and `eslint-plugin-jsx-a11y` at `^9`; ESLint 9 ends
life 2026-08-06.

**Decision**: ESLint 10. Each capped plugin gets an `overrides` entry mapping its peer to `$eslint`, so `npm install`
and `npm ci` succeed with no `--legacy-peer-deps` (rejected as a permanent posture in a repo with a hardened `.npmrc`).
`settings.react.version` is a literal, never `'detect'`: `eslint-plugin-react` resolves `'detect'` through
`context.getFilename()`, which ESLint 10 removed, so every rule needing the version throws at load. A trailing config
object with no `files` key repeats the pin so no shared config reintroduces `'detect'`.

**Consequences**: a green lint run can be a silent no-op, so it was checked for fail-open (1252 rules declared, 237
active, 10 plugins on a real file). The hold on `eslint` and `@eslint/js` is in `scripts/version-holds.json`.

**Status**: in force. **Evidence**: bb485c6; `eslint.config.js` (`settings.react.version`).

## [2026-07] Tailwind class hygiene and the raw-hex ban

**Decision**: the `tailwindcss` plugin blocks four rules in the gate: `no-contradicting-classname`, `classnames-order`,
`enforces-shorthand`, `no-unnecessary-arbitrary-value`. `better-tailwindcss` adds `no-deprecated-classes` and
`enforce-canonical-classes`; its `no-unknown-classes` stays off because it would false-positive on the first
hand-written CSS class a fork adds. A raw-hex ban (`no-restricted-syntax`) covers `src/components/**` and
`src/pages/**`.

**Consequences**:

- Rejected, do not re-propose: `no-custom-classname` (crashes on `cva` callees and `tw-animate-css`) and
  `no-arbitrary-value` (bans the Radix `data-[state=…]` selectors the design system requires).
- One carve-out: `I18nInitErrorFallback` keeps raw hex in inline styles, because it renders when `index.css` may not
  have loaded. `src/pages/DevPlayground/` is exempt from the TDD sibling gate. Coverage already excludes it.

**Status**: in force. **Evidence**: bb485c6; `eslint.config.js`.

## [2026-08] Content variance is measured in a browser, not asserted in jsdom

**Context**: jsdom has no layout, so a unit test can pin a class string and nothing more. The first browser run found
172 px of overflow from a 40-character unbroken token at 390, a button row 1161 px wide in a 798 px container at 1440,
and 28 px of horizontal document scroll from the header on every route at 390.

**Decision**: every content-bearing primitive renders once per content state on the dev-only route
`/dev/ui/content-stress` and is MEASURED by Playwright at 390 / 640 / 768 / 1024 / 1440. The invariants are pure
predicates in `e2e/support/geometry.ts`, shared with `e2e/layout-geometry.spec.ts` (which measures the assembled
pages): two consumers, one definition. States are `minimal` / `typical` / `long` / `unbroken` for text and
`none` / `one` / `many` for collections; `unbroken` is the load-bearing one. No RTL state: no RTL locale ships here.

**Consequences**:

- The fixture is dev-only, so `vite preview` cannot reach it: it runs under `verify:full`, which the push runs from phase 1.
  `playwright.config.ts` MUST keep `dev/**` in `testIgnore`, or the production project collects the dev spec and the
  coverage becomes an illusion that reports a pass.
- Counts are derived, never literal: the fixture publishes `data-stress-total` and the spec compares what it found.

**Status**: in force. **Evidence**: 6d70127; `e2e/dev/content-stress.spec.ts`.

## [2026-08] The 44px touch floor is a ratchet

**Context**: across every route and content state exactly two rendered sizes sit below 44: 40 (`Button`, `h-10`) and 36
(`Input`, `h-9`). Both are shadcn's default scale. Raising the kit to 44 would change the visual scale of every app
scaffolded from here, which is the consuming app's design decision.

**Decision**: `e2e/support/control-targets.ts` accepts those two EXACT sizes with a reason and an exit condition; any
other size below the floor fails the gate. Keying on the exact size keeps it a ratchet: a 38 px control matches nothing.

**Consequences**: an acceptance list fails by wrongly accepting, which sabotage never shows, so
`e2e/support/control-targets.test.ts` is all near-misses (37, 38, 39, 41, 42 refused; an icon-only control refused at an
accepted height but a narrow width).

**Status**: in force. **Evidence**: 6d70127; `e2e/support/control-targets.ts`.

## [2026-08] `outline-hidden`, never `outline-none`

**Context**: Tailwind's `.outline-hidden` emits `outline-style: none` plus a forced-colors fallback
(`outline: 2px solid transparent`); `.outline-none` emits only the first. Every focusable control pairs the reset with
a `ring-*`, which is a `box-shadow`, and forced-colors suppresses box-shadows, so `outline-none` left a Windows
high-contrast user with no focus indicator (WCAG 2.4.7).

**Decision**: `outline-hidden` everywhere (`button.tsx`, `input.tsx`, `SkipLink`).

**Consequences**: on every Tailwind minor bump, read the release notes for renamed utilities: the build emits no
warning and only the lint rule catches a rename that is already known.

**Guards**: `better-tailwindcss/no-deprecated-classes`; `focus-indicator.test.tsx` and `SkipLink.test.tsx` pin the class
strings; `e2e/forced-colors.spec.ts` emulates the mode.

**Status**: in force. **Evidence**: 6d70127.

## [2026-08] Gate hygiene: fail-open shapes closed

**Decision**: a gate must fail closed. Five shapes were closed, each by a guard:

- **Coverage dropout**: with an unparseable file in scope vitest prints `Failed to parse <file>. Excluding it from
  coverage.` and exits 0. `scripts/check-coverage.mjs` wraps the run and refuses on that marker (a marker, not a
  file-count baseline: a baseline in a template would record the count of an empty scaffold).
- **A second list of the gate's steps always drifts narrower**: `scripts/bench-verify.mjs` derives its steps from the
  `verify` script and throws on a segment it cannot parse.
- **`npx` without `--no-install`** in `ensure-playwright.mjs` would fetch the newest Playwright on an incomplete
  `node_modules`.
- **A tool's temp directory belongs in every ignore list the gate reads**: `.stryker-tmp` is in `.gitignore`,
  `.prettierignore` and ESLint's global ignores, or a crashed Stryker run reddens the gate for an unrelated change.
- **A test budget is set by what the test does**: the `verify-push` CLI cases boot node, npm, node and carry a 20 s
  budget; a `skip` was rejected because a silent pass is what they prevent.

**Status**: in force. **Evidence**: 3e0a3b0, 2a6df41; `scripts/check-coverage.mjs`.

## [2026-08] Cross-engine coverage is opt-in and scoped

**Context**: three engines on every spec triple the local e2e wall-clock, and a WebKit font-metric difference in an
unrelated spec would fail a push for a reason unconnected to the change.

**Decision**: `CROSS_BROWSER=1` adds Firefox and WebKit projects, `testMatch`-scoped to the geometry specs. Not in the
default run. It earned its place at once: Firefox reports `clientWidth: 0` for an inline `<label>` (CSSOM gives
non-replaced inline elements a zero client box) while Chromium reports a box; the overflow rule now exempts exactly
`display: inline` and is tested in both directions.

**Consequences**: a `testMatch` that matches nothing collects zero tests and reports success, so
`scripts/check-cross-browser-selection.mjs` asks Playwright whether every configured project has work and fails closed
on a report it cannot read. WebKit also refuses a `Secure` cookie over plain `http://localhost`, which Chromium and Firefox
accept (measured in a fork, not re-verified here). The template sets no cookie (the token lives in memory), but a fork
whose backend sets `Secure` in development either serves the preview over https for the WebKit runs or strips `Secure`
for WebKit on plain http only.

**Status**: in force. **Evidence**: 6d70127; `scripts/check-cross-browser-selection.mjs`.

## [2026-08] Complexity ratchet

**Context**: an ESLint API probe with every rule at warn-zero measured the ceiling of `src/**` on 2026-08-09:
complexity 10 (`lib/api/client.ts`), depth 2, params 3, 89 lines per function, 142 per file.

**Decision**: five core rules gate `src/**` excluding tests and mocks: `complexity` 12, `max-depth` 3, `max-params` 4,
`max-lines-per-function` 120, `max-lines` 200. Thresholds sit above the measured ceiling, so the gate is clean on day
one and fires on drift; complexity is 12 not 10 because a threshold equal to the ceiling fires on the next legitimate
branch (a tripwire, not a ratchet). Tests and mocks are exempt on purpose: a `describe` block is one function to these
rules, and indexing the ratchet on test style killed this rule set in a sibling repo's review.

**Consequences**: when a threshold fires, split the function. Raising a number needs a fresh measurement recorded in
this entry.

**Status**: in force. **Evidence**: 7bdf539; the "Complexity ratchet" block comment in `eslint.config.js`.

## [2026-08] Mutation testing

**Context**: coverage says what ran, not whether the tests would catch a wrong implementation. Baseline on 2026-08-09:
45.20 % (325 of 719 mutants killed) against a green coverage floor.

**Decision**: `npm run test:mutation` (StrykerJS and the vitest runner) is a weekly strength gate (`mutation.yml`, cron
plus dispatch), deliberately outside `verify` and pre-push: a full run costs about 3 minutes locally. `thresholds.break`
is 40, a floor-of-record: raise it after a good run, never lower it to go green. Scope mirrors the coverage excludes
(`scripts/mutation-scope.test.mjs` checks the drift). `.stryker-tmp` and `reports` are gitignored and `ignorePatterns`
keeps `.env*` out of Stryker's sandbox copy. If the runner's tree ever carries a high advisory, the remedy is an
override floor with a major cap, not an allowlist entry.

**Consequences**: two known limits. The vitest runner sees only what unit and RTL tests see, so a defect only Playwright
or the service worker would catch is invisible. And mutation measures the KILL side only: an over-strict test that
rejects a legitimate implementation stays with review.

**Status**: in force. **Evidence**: 7bdf539, ff01af0; `stryker.config.json`.

## [2026-05] Magic strings → constants

**Decision**: extract a magic string used in 2+ places OR carrying an external contract to a named constant, as an
`as const` object (not `enum`), typed `typeof OBJ[keyof typeof OBJ]`. Sites: `src/store/keys.ts` (persist keys,
devtools names, action constants), `src/lib/queryKeys.ts` (the TanStack Query key factory), `src/lib/pwa/keys.ts` (PWA
session keys: the service worker and cache survive deploys, so renaming a key without a migration is a silent
regression for existing users).

**Consequences**: not blanket. Do not extract single-use logger tags, test selectors, i18n keys or prototype scope. A
fork that adds more than 3 stores or 5 query keys without factories should drop the seed pattern.

**Status**: in force. **Evidence**: 7e279d8; `src/store/keys.ts`.

## [2026-05] Boundary validation via Zod safeFetch wrapper (PWA-aware)

**Context**: Workbox precache and runtime cache survive deploys. After a backend schema change an old cached response
keeps serving, and the app expects the new shape.

**Decision**: validate every API response at the boundary with a Zod schema through `src/lib/api/safeFetch.ts`.
TanStack Query `queryFn` uses `safeFetchQueryFn(url, schema)`, direct fetches use `safeFetch(url, schema)`, localStorage
reads use `Schema.safeParse(JSON.parse(raw))`. Reference: `src/lib/api/greeting.queries.ts`. `safeFetchQueryFn`
re-throws `AbortError` unchanged so TanStack Query handles cancellation; `installDevGuards()` in `src/lib/devGuards.ts`
suppresses the dev-only AbortError noise.

**Consequences**: zero bundle cost (zod is already a dependency), 50 to 200 μs per parse, and schemas duplicate backend
types. A fork that removes the pattern from 3+ endpoints is the signal that it does not fit; drop it from the seed.

**Status**: in force. **Evidence**: de8df11; `src/lib/api/safeFetch.test.ts`.

## [2026-05] Playwright SW lifecycle E2E (minimal subset)

**Context**: the service worker is the template's load-bearing primitive, and registration failure, manifest MIME drift
and icon 404s are the recurring deploy-host bugs of a PWA.

**Decision**: `e2e/sw-lifecycle.spec.ts` has three assertions: the SW registers and reaches `activated`;
`/manifest.webmanifest` returns 200 with a JSON manifest MIME and a valid shape; the 192, 512 and apple-touch icons
return 200 `image/png`. It needs `PLAYWRIGHT_USE_PREVIEW=1` (`devOptions.enabled` is false).

**Consequences**: deferred until a regression is observed (Playwright SW flakiness, microsoft/playwright#32230): the
`vite:preloadError` stale-chunk flow and the update-toast `'prompt'` flow. A fork that hits a SW regression the minimal
subset missed promotes them with `expect.poll`, an extended timeout and a retry quirk. Both Playwright configs block
service workers by default (`serviceWorkers: 'block'`, pinned by `e2e/support/playwright-config.test.ts`); this spec
is the one that opts back in with `test.use`.

**Status**: in force. **Evidence**: 60b0ccd; `e2e/sw-lifecycle.spec.ts`.

## [2026-05] REJECT list: explicit non-adoption

Do not re-litigate without the stated lift. Each lifts on an event, not a date.

- **React Compiler**: vetoed (facebook/react#35105 and #35644, silent bailouts; the PWA bottleneck is the service worker
  and the MSW × Workbox layers, not render thrash; Babel-in-Vite gives up Oxc's gains). `eslint-plugin-react-hooks` 7
  already runs the Compiler's correctness rules as lint. Lift: both bugs closed, a named >100K-MAU Compiler-enabled
  Vite app, and the Vite team blessing the Babel path.
- **Lighthouse `numberOfRuns` 3, multi-route, mobile** (4 URLs × 3 runs × 2 form factors = 12 to 24 min): rejected on
  cost, the gate would become skip-tempting. Lift: a fork sees a perf regression a single run missed; then 3 runs × 1
  URL × desktop only.
- **React Doctor PR gate** (`--fail-on warning`): rejected. Lift: React Doctor 1.0 plus a dated bug it would have caught.
- **memlab**: skipped by default (no published GitHub releases). Lift: formal 2.0 releases plus a named React app case
  study. **why-did-you-render**: a consumer's choice, not a default.
- **Zstd compression plugin**: skipped; `vite-plugin-compression` already does brotli. Lift: caniuse Zstd above 80/100.
- **`vite-plugin-bundlesize`**: skipped, `size-limit` covers it.
- **`@lhci/cli` in a nested tool package**: rejected on a measurement. Without it `npm ci --ignore-scripts` installs 974
  packages instead of 1135, and took 1 to 2 s less (6.1 to 12.1 s against 7.4 to 13.4 s, warm cache, one cold run
  7.4 s against 8.3 s, same load class). Lift: a measured gain of 15 s or more on the install the CI jobs run.

**Status**: in force. **Evidence**: /consilium of 2026-05-23; 60b0ccd.

## [2026-04] Security workflow separate from build CI

**Decision**: `.github/workflows/security.yml` runs gitleaks, CodeQL (JavaScript / TypeScript, `security-extended`) and
the zizmor job on a weekly schedule; zizmor also runs on a pull request that changes `.github/**`. A pull request's own
secret scan is the `build` job of `ci.yml`.

**Consequences**: slow, policy-heavy scans do not couple to every `ci.yml` run and catch drift weekly.

**Status**: in force. **Evidence**: fe054f5; `.github/workflows/security.yml`.

## [2026-04] MSW browser worker with a dev opt-out

**Decision**: DEV-only MSW uses `setupWorker` in `src/mocks/browser.ts`, handlers shared with Vitest. `main.tsx` starts
the worker when `import.meta.env.DEV` and `VITE_ENABLE_MSW !== 'false'` (default on in dev; `env.VITE_ENABLE_MSW` itself
is unused).

**Consequences**: one handler list for Node and browser, and mocks can be turned off without removing code. Dropping
the `import.meta.env.DEV` gate ships an MSW chunk in production; the total-JS budget in `.size-limit.json` catches it.
Playwright blocks service workers in both configs (`serviceWorkers: 'block'`, pinned by
`e2e/support/playwright-config.test.ts`) because `page.route` cannot see a request a worker answers; the dev servers
Playwright starts also set `VITE_ENABLE_MSW=false`, so no MSW worker is attempted and none logs a startup error. A dev
server started by hand and reused through Playwright's `reuseExistingServer` does not get that variable: it still runs MSW
and logs the failed start.

**Status**: in force. **Evidence**: `isMswEnabled` in `src/main.tsx`.

## [2026-04] i18n init failure: English-only fallback

**Decision**: if `i18nInitPromise` rejects, `main.tsx` removes `html.i18n-loading`, logs via `logger.error`, and renders
`I18nInitErrorFallback` in fixed English (`t()` is not available in this branch).

**Consequences**: the app can no longer sit on an empty tree when locale JSON fails to load.

**Status**: in force. **Evidence**: `src/main.tsx`.

## [2026-04] Web Vitals chunk split: automated check

**Decision**: `scripts/check-web-vitals-chunks.mjs` asserts `dist/assets` after build: the default bundle holds only
`subscribeStandard` and the standard `web-vitals` chunk; `npm run verify:web-vitals-chunks:full` runs two builds and
asserts the attribution variant too.

**Consequences**: branching on `env` from `@/env` pulls both dynamic imports into the graph;
`import.meta.env.VITE_WEB_VITALS_ATTRIBUTION` is required for dead-code elimination.

**Status**: in force. **Evidence**: `scripts/check-web-vitals-chunks.mjs`.

## [2026-04] eslint-import-resolver-typescript: single solution `tsconfig`

**Decision**: `createTypeScriptImportResolver` is given the solution `tsconfig.json` only (the file with `references`),
not an array of `tsconfig.*.json`, as an absolute path built from the config folder
(`path.join(import.meta.dirname, 'tsconfig.json')`): a relative path is read from the directory lint starts in, and from
any other folder every `@/` import is reported unresolved (`scripts/eslint-resolver.test.mjs`).

**Consequences**: the resolver warns on multiple `project` entries; with one file it sets `references: 'auto'` and
follows `tsconfig.app`, `tsconfig.node` and `tsconfig.e2e` like `tsc -b`.

**Status**: in force. **Evidence**: `eslint.config.js`, `scripts/eslint-resolver.test.mjs`.

## [2026-04] TypeScript 6

**Decision**: TypeScript `~6.0.3` (the hold is in `scripts/version-holds.json`). `baseUrl` is deprecated in TS 6, so it
is removed from `tsconfig.json` and `tsconfig.app.json`; `paths` works without it.

**Consequences**: do not reintroduce `baseUrl`.

**Status**: in force. **Evidence**: `tsconfig.json`.

## [2026-04] Component pattern: arrow function + FunctionComponent

**Decision**: every React component is `const X: FunctionComponent<Props> = () => {}`; no `FC`, no function declarations
for components. `FC` is an alias, and the full name makes the type relationship explicit.

**Guards**: ESLint `no-restricted-imports` bans `FC` and `func-style: expression` bans declarations (exception:
`src/components/ui/`, which is shadcn-generated).

**Status**: in force. **Evidence**: `eslint.config.js`.

## [2026-03] Tailwind v4

**Decision**: Tailwind v4 with config in `src/index.css` (`@theme inline`) and the Vite-native `@tailwindcss/vite`
plugin, no PostCSS build dependency. `tw-animate-css` replaces `tailwindcss-animate`.

**Consequences**: the `container` utility has no JS `center` or `padding` option; apply utilities directly.

**Status**: in force. **Evidence**: `src/index.css`.

## [2026-03] Vite 8 with Rolldown, plugin-react 6 and vendor chunks

**Decision**: `vite@^8` ships Rolldown (no `rolldown-vite` alias, no `overrides`); `@vitejs/plugin-react@^6` matches its
peer range. `build.rolldownOptions.output.codeSplitting.groups` makes the vendor chunks, and the `state-vendor` group
includes `zustand`, `@tanstack/react-query` and `@tanstack/query-core` (analyzer runs showed `query-core` splitting out
when only `react-query` matched).

**Consequences**: React Compiler is not enabled (REJECT list).

**Status**: in force. **Evidence**: `vite.config.ts`.

## [2026-03] No FSD architecture in this template

**Decision**: a simple folder structure (`components/`, `hooks/`, `store/`, `lib/`, `pages/`) instead of FSD layers.

**Consequences**: FSD adds onboarding friction for a template meant to be cloned and extended; a fork can layer it on.

**Status**: in force. **Evidence**: `.cursor/brain/PROJECT_CONTEXT.md` § Architecture.

## [2026-03] Zustand for client state, TanStack Query for server state

**Decision**: a hard boundary: no Zustand for server data, no TanStack Query for pure UI state.

**Consequences**: mixing the two leads to cache inconsistency and double-refetch bugs. Zustand with devtools gives
observability for client state; TanStack Query owns the async lifecycle (loading, error, stale, refetch).

**Status**: in force. **Evidence**: `src/store/`, `src/lib/queryClient.ts`.
