/// <reference types="vitest" />
import path from 'node:path';

import { mergeConfig } from 'vite';
import { defineConfig } from 'vitest/config';

import viteConfigFn from './vite.config.ts';

const viteConfig =
    typeof viteConfigFn === 'function'
        ? viteConfigFn({ command: 'build', mode: 'test' })
        : viteConfigFn;

const DOM_SETUP = 'src/test/setup.ts';

// One home for the choice of environment: a file runs in jsdom when it lives under `src/`, and in node
// anywhere else. A new build-tooling test under `scripts/` therefore lands in node with no pragma, and
// pays no jsdom setup (about half the suite never touches a DOM). A tooling test that does need a DOM
// opts in with `// @vitest-environment jsdom` on its first line.
//
// Both lists start at the repo root: a pattern that starts with `**` would reach into the sandbox a failed
// Stryker run leaves behind (`scripts/mutation-scope.test.mjs`).
//
// `scripts/**` is deliberately `.mjs`: it sits outside every tsconfig project, so a `.ts` test there would
// fail ESLint's project service.
const DOM_TESTS = ['src/**/*.{test,spec}.{ts,tsx}'];
const NODE_TESTS = [
    'vite-plugins/**/*.{test,spec}.{ts,tsx}',
    'scripts/**/*.{test,spec}.mjs',
    // Pure helpers shared by the Playwright specs. `.test.ts` here runs in Vitest and
    // `.spec.ts` runs in Playwright — the two runners must not collect each other's files,
    // which is why both configs carry the matching ignore.
    'e2e/support/**/*.test.ts'
];

// Characters picomatch reads as pattern syntax: in a literal path each one has to be escaped.
const GLOB_SYNTAX = /[\\()[\]{}!+@*?|]/g;

// The files that make `vitest run --changed` run the WHOLE suite instead of the tests the import graph
// reaches: the manifest and the runner's own config, neither of which is part of that graph. The
// runner's defaults (`**/package.json/**`, `**/{vitest,vite}.config.*/**`) never match the config file
// itself, and a `**` does not cross a dot-directory, so a checkout under `.worktrees/` matched nothing.
// A literal path anchored at the checkout matches from wherever it lives; the only wildcard is the
// config file's extension. The vite config is in the list because this config merges it.
// The DOM project's setup file is listed here itself: the runner adds a ROOT `setupFiles` entry to the
// triggers, but this one sits in a project (the node project must not load it), and an edit to it can change
// every DOM test.
export const forceRerunTriggersFor = (root: string): string[] => {
    const anchor = root.split(path.sep).join('/').replace(GLOB_SYNTAX, '\\$&');

    return [`${anchor}/package.json`, `${anchor}/{vitest,vite}.config.*`, `${anchor}/${DOM_SETUP}`];
};

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            globals: true,
            // A focused test (`it.only`, `describe.only`) silently skips the rest of the suite and
            // exits 0. Vitest's default allows it outside CI, so a push could carry one; refuse it
            // everywhere. Iterate on one test with `npm run test:one -- <file>` or `-t <name>`.
            allowOnly: false,
            // Vitest keeps a mock's calls and implementation from one test to the next by default.
            // Resetting before each test returns a mock to the implementation it was created with, so
            // the order of the tests in a file cannot decide a verdict.
            mockReset: true,
            // No root `include`: an inline project with `extends: true` MERGES array options with the root's,
            // so a root list would put every file in both projects. Each project names its own.
            projects: [
                {
                    extends: true,
                    test: {
                        name: 'dom',
                        environment: 'jsdom',
                        include: DOM_TESTS,
                        setupFiles: [`./${DOM_SETUP}`]
                    }
                },
                {
                    extends: true,
                    test: {
                        name: 'node',
                        environment: 'node',
                        include: NODE_TESTS
                    }
                }
            ],
            // The DOM project's setup file is in this list (see `forceRerunTriggersFor`).
            forceRerunTriggers: forceRerunTriggersFor(import.meta.dirname),
            coverage: {
                provider: 'v8',
                // text-summary: the four totals in the terminal, json-summary: CI badge/diff, lcov: Codecov/Coveralls, html: local drill-down
                reporter: ['text-summary', 'json-summary', 'lcov', 'html'],
                // Explicit include ensures ALL src files appear in the report —
                // not just those imported by tests. Prevents inflated coverage %.
                include: ['src/**'],
                exclude: [
                    'src/test/**',
                    'src/env.ts',
                    // Entry: i18n boot + providers — integration-tested manually; keeps thresholds honest vs untestable orchestration.
                    'src/main.tsx',
                    'src/components/ui/**',
                    // Lazy-only barrels — real pages are covered via `*.tsx` modules and route tests.
                    'src/pages/**/index.ts',
                    // DEV-only, tree-shaken in prod. Deleting it should not move coverage.
                    'src/pages/DevPlayground/**',
                    // Template seeds — graduate to real domain modules per .cursor/brain/EXTENSIONS.md Phase 1; untested by design.
                    'src/lib/api/_example*',
                    // Side-effect singleton tested indirectly via the mocked hook in usePwaInstall.test.ts.
                    'src/lib/pwa/installPromptCapture.ts',
                    // DEV-only MSW worker setup; never reaches prod.
                    'src/mocks/**',
                    '**/*.d.ts',
                    '**/*.config.{ts,js}'
                ],
                reportsDirectory: './coverage',
                // Ratchet floor — locks current state, prevents regression.
                // Roadmap: bump to 70 / 60 / 70 / 55 once `isSafeForAuth` and
                // `_hasHydrated` branches are covered (EXTENSIONS Phase 4); then
                // 80 / 70 / 80 / 70 once observability transport lands.
                // CI fails if coverage drops below these numbers.
                thresholds: {
                    statements: 65,
                    lines: 65,
                    functions: 60,
                    branches: 48
                }
            }
        }
    })
);
