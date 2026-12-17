// vitest coverage `exclude` and Stryker `mutate` describe ONE scope in two
// files: everything excluded from coverage for being untestable-by-design must
// also stay out of mutation, for the same reasons (see DECISIONS.md, "Mutation
// testing"). Two hand-maintained lists describing one scope is a known drift
// class — an edit lands in one file and the weekly mutation job silently
// measures (or skips) the wrong code.
//
// Unlike gatelaw's audit-gate.test.mjs, these specs read the LIVE configs on purpose:
// the failure this guard exists for IS "one file edited without the other",
// so inline fixtures would defeat it. The cost is deliberate — adding a
// coverage exclude means adding its `!` twin to stryker.config.json in the
// same commit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import vitestConfig from '../vitest.config.ts';

const coverageExcludes = vitestConfig.test?.coverage?.exclude ?? [];
const strykerConfig = JSON.parse(readFileSync(join(process.cwd(), 'stryker.config.json'), 'utf8'));
const negations = (strykerConfig.mutate ?? [])
    .filter((pattern) => pattern.startsWith('!'))
    .map((pattern) => pattern.slice(1));

// Production-code exclusions are the src-scoped entries. Repo-wide infra
// patterns (`**/*.d.ts`, `**/*.config.{ts,js}`) are handled by the repo-wide
// rule below instead of demanding a literal twin.
const srcScoped = coverageExcludes.filter((pattern) => pattern.startsWith('src/'));

// Test files need no coverage counterpart: they are the measuring instrument,
// kept out of coverage by vitest itself rather than by this exclude list.
const isTestFilePattern = (pattern) => /\.(test|spec)\./.test(pattern);

// Coverage speaks repo-wide where mutate can only speak src-scoped (its base
// glob is `src/**`): coverage `**/*.d.ts` justifies mutate `!src/**/*.d.ts`.
const repoWideEquivalent = (pattern) => pattern.replace(/^src\/\*\*\//, '**/');

describe('stryker mutate mirrors the coverage excludes', () => {
    it('actually read both scope lists', () => {
        // Fail closed: if a refactor moves or renames either list, this guard
        // must break instead of passing vacuously over empty arrays.
        expect(srcScoped.length, 'no src-scoped coverage excludes found').toBeGreaterThan(0);
        expect(negations.length, 'no negations found in stryker mutate').toBeGreaterThan(0);
    });

    it('negates every src-scoped coverage exclude in mutate', () => {
        const missing = srcScoped.filter((pattern) => !negations.includes(pattern));

        expect(
            missing,
            `coverage excludes with no "!" twin in stryker.config.json mutate: ${missing.join(', ')}`
        ).toEqual([]);
    });

    it('justifies every production negation in mutate by a coverage exclude', () => {
        const unjustified = negations
            .filter((pattern) => !isTestFilePattern(pattern))
            .filter((pattern) => !coverageExcludes.includes(pattern))
            .filter((pattern) => !coverageExcludes.includes(repoWideEquivalent(pattern)));

        expect(
            unjustified,
            `mutate negations with no coverage exclude to justify them: ${unjustified.join(', ')}`
        ).toEqual([]);
    });
});

// The suite is one thing under two runners. `vitest run` uses the `forks` pool (a process per test file);
// Stryker's vitest runner defaults to `threads` (a worker thread per test file). An import that cannot
// load in a second worker thread, a native addon for one, then passes the gate and fails the weekly job
// (template-next-seo went red on 2026-11-09 that way). Nothing here imports one today; naming the pool
// keeps both runners on one execution model, so the day one arrives the gate fails first. The vitest
// default is `forks` (https://vitest.dev/config/pool).
describe('mutation runs the suite in the pool `vitest run` uses', () => {
    const STRYKER_DEFAULT_POOL = 'threads';
    const VITEST_DEFAULT_POOL = 'forks';

    const strykerPool = strykerConfig.vitest?.pool ?? STRYKER_DEFAULT_POOL;
    const vitestPool = vitestConfig.test?.pool ?? VITEST_DEFAULT_POOL;

    it('names the same pool as vitest.config.ts, or the vitest default when that names none', () => {
        expect(
            strykerPool,
            `stryker \`vitest.pool\` is "${strykerPool}" but \`vitest run\` uses "${vitestPool}" - set "vitest": { "pool": "${vitestPool}" } in stryker.config.json`
        ).toBe(vitestPool);
    });
});

// A Stryker run that fails (a red dry run, a crash) leaves its sandbox behind: a full second copy of the
// repository. It stays out of the suite only because every `include` pattern starts at the repo root; a
// pattern that starts with `**` would reach into the copy and run its tests (template-next-seo's include
// is such a wildcard, and `vitest run` collected the copy there until its `exclude` named the directory).
describe('vitest leaves the Stryker sandbox out of the suite', () => {
    // The `include` lists live in the projects (a root list would merge into each of them); the root
    // list, if one is ever added, counts too.
    const include = [
        ...(vitestConfig.test?.include ?? []),
        ...(vitestConfig.test?.projects ?? []).flatMap((project) => project.test?.include ?? [])
    ];

    it('reads the include list, fail-closed', () => {
        expect(include.length, 'no `test.include` found in vitest.config.ts').toBeGreaterThan(0);
    });

    it('starts every include pattern at the repo root', () => {
        const reaching = include.filter((pattern) => pattern.startsWith('**'));

        expect(
            reaching,
            `vitest \`test.include\` patterns [${reaching.join(', ')}] reach into the Stryker sandbox a failed run leaves behind - anchor them at the repo root, or add the sandbox directory to \`test.exclude\``
        ).toEqual([]);
    });
});
