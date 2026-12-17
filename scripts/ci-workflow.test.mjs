import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { deriveWorkflowContexts } from './docs-check.mjs';

// Resolved from the repo root, not from `import.meta.url`: vitest serves this module over its own
// URL scheme, so a URL-relative path cannot work there.
const ROOT = process.cwd();
const CI_PATH = '.github/workflows/ci.yml';

const AUTHOR = 'github.event.pull_request.user.login';
const DEPENDABOT_ONLY = `${AUTHOR} == 'dependabot[bot]'`;
const NOT_DEPENDABOT = `${AUTHOR} != 'dependabot[bot]'`;

// The script a Dependabot pull request runs as its whole gate; gate-tiers.json holds its stages but
// names no CI entry, so the script name is pinned here.
const GATE_CHAIN = 'npm run verify:ci';

// The installed package's manifest holds the locked version, so this hash moves on a Playwright bump only.
const PLAYWRIGHT_CACHE_KEY =
    "playwright-${{ runner.os }}-${{ hashFiles('node_modules/@playwright/test/package.json') }}";

const ci = readFileSync(path.join(ROOT, CI_PATH), 'utf8');

const codeLines = (text) => text.split('\n').filter((line) => !line.trim().startsWith('#'));

/** The trigger names under the top-level `on:` key. */
const triggers = (text) => {
    const lines = codeLines(text);
    const start = lines.findIndex((line) => /^on:\s*$/.test(line));
    if (start === -1) return [];
    const names = [];
    for (const line of lines.slice(start + 1)) {
        if (line.trim() === '') continue;
        if (!line.startsWith(' ')) break;
        const key = /^ {4}([A-Za-z_]+):/.exec(line);
        if (key) names.push(key[1]);
    }
    return names;
};

/** The lines of one job: from its `    <name>:` key up to the next 4-space-indented line. */
const jobLines = (text, name) => {
    const lines = codeLines(text);
    const start = lines.indexOf(`    ${name}:`);
    if (start === -1) return [];
    let end = start + 1;
    while (end < lines.length && !/^ {4}\S/.test(lines[end])) end += 1;
    return lines.slice(start + 1, end);
};

/** The `if:` of the job itself (8 spaces), not of a step; undefined when it has none. */
const jobCondition = (text, name) =>
    jobLines(text, name)
        .find((line) => line.startsWith('        if:'))
        ?.replace(/^\s*if:\s*/, '')
        .trim();

/** One list of every fact the workflow shape pins, so a copy with one fact flipped is read the same way. */
const shapeOf = (text) => ({
    triggers: triggers(text),
    jobs: deriveWorkflowContexts(text).contexts,
    verifyIf: jobCondition(text, 'verify'),
    buildIf: jobCondition(text, 'build'),
    // gitleaks scans the history the checkout holds: a shallow one scans a single commit.
    buildFullHistory: jobLines(text, 'build').some((line) => /^\s+fetch-depth: 0$/.test(line)),
    // `--exit-code 1` on that line is what turns a found leak into a red job; 0 can never fail.
    buildGitleaks: jobLines(text, 'build').some(
        (line) => line.includes('gitleaks" git --redact') && /--exit-code 1(\s|$)/.test(line)
    ),
    // A Dependabot pull request must run the gate chain, the one thing `verify` exists for.
    verifyGate: jobLines(text, 'verify').some((line) => line.trim() === `run: ${GATE_CHAIN}`),
    // Every Dependabot pull request changes the lock file, so a browser cache keyed on its hash never
    // hits; the key is the installed Playwright manifest, which a Playwright bump alone moves.
    playwrightCacheKey: jobLines(text, 'verify')
        .find((line) => /^\s+key: playwright-/.test(line))
        ?.replace(/^\s+key:\s*/, '')
});

const flip = (text, from, to) => {
    expect(text).toContain(from);
    return text.replace(from, to);
};

describe('ci.yml shape', () => {
    it('triggers on a pull request only', () => {
        expect(shapeOf(ci).triggers).toEqual(['pull_request']);
    });

    it('has exactly the jobs build and verify, each named by its id', () => {
        expect(shapeOf(ci).jobs).toEqual(['build', 'verify']);
    });

    it('runs verify for a Dependabot pull request only, by the pull request author', () => {
        expect(shapeOf(ci).verifyIf).toBe(DEPENDABOT_ONLY);
    });

    it('skips build for a Dependabot pull request, by the same author expression as verify', () => {
        expect(shapeOf(ci).buildIf).toBe(NOT_DEPENDABOT);
    });

    it('checks out the full history in build, because the gitleaks step scans git history', () => {
        expect(shapeOf(ci).buildFullHistory).toBe(true);
    });

    it('scans git history with gitleaks in build', () => {
        expect(shapeOf(ci).buildGitleaks).toBe(true);
    });

    it('runs the CI gate chain in verify', () => {
        expect(shapeOf(ci).verifyGate).toBe(true);
    });

    it('keys the Playwright browser cache on the installed Playwright manifest, not the lock file', () => {
        expect(shapeOf(ci).playwrightCacheKey).toBe(PLAYWRIGHT_CACHE_KEY);
    });

    it('runs exactly one of build and verify: the same expression with opposite operators', () => {
        const { buildIf, verifyIf } = shapeOf(ci);
        expect(buildIf).toBeDefined();
        expect(verifyIf).toBeDefined();
        expect(buildIf.replace('!=', '==')).toBe(verifyIf);
        expect(buildIf).toContain('!=');
        expect(verifyIf).toContain('==');
    });
});

describe('the shape check reads a copy with one fact flipped', () => {
    it('sees a push trigger', () => {
        const copy = flip(
            ci,
            '    pull_request:',
            '    push:\n        branches: [main]\n    pull_request:'
        );
        expect(shapeOf(copy).triggers).not.toEqual(['pull_request']);
    });

    it('sees a third job', () => {
        const copy = `${ci}\n    extra:\n        runs-on: ubuntu-latest\n        steps: []\n`;
        expect(shapeOf(copy).jobs).not.toEqual(['build', 'verify']);
    });

    it('sees a job renamed away from its id', () => {
        const copy = flip(ci, '    build:\n', '    build:\n        name: Clean build\n');
        expect(shapeOf(copy).jobs).not.toEqual(['build', 'verify']);
    });

    it('sees a verify condition that is no longer the Dependabot author', () => {
        const copy = flip(ci, "== 'dependabot[bot]'", "!= 'dependabot[bot]'");
        expect(shapeOf(copy).verifyIf).not.toBe(DEPENDABOT_ONLY);
    });

    it('sees build keyed on another expression than the verify one', () => {
        const copy = flip(
            ci,
            `        if: ${NOT_DEPENDABOT}\n`,
            "        if: github.actor != 'dependabot[bot]'\n"
        );
        const { buildIf, verifyIf } = shapeOf(copy);
        expect(buildIf.replace('!=', '==')).not.toBe(verifyIf);
    });

    it('sees build without its condition', () => {
        const copy = flip(ci, `        if: ${NOT_DEPENDABOT}\n`, '');
        expect(shapeOf(copy).buildIf).toBeUndefined();
    });

    it('sees a shallow checkout in build', () => {
        const copy = flip(ci, 'fetch-depth: 0', 'fetch-depth: 1');
        expect(shapeOf(copy).buildFullHistory).toBe(false);
    });

    it('sees verify running a build instead of the gate chain', () => {
        const copy = flip(ci, `run: ${GATE_CHAIN}`, 'run: npm run build');
        expect(shapeOf(copy).verifyGate).toBe(false);
    });

    it('sees build without the gitleaks run', () => {
        const copy = flip(ci, 'gitleaks" git --redact', 'gitleaks" version --redact');
        expect(shapeOf(copy).buildGitleaks).toBe(false);
    });

    it('sees a gitleaks run that exits 0 on a leak', () => {
        const copy = flip(ci, '--exit-code 1', '--exit-code 0');
        expect(shapeOf(copy).buildGitleaks).toBe(false);
    });

    it('sees a Playwright cache keyed on the lock file again', () => {
        const copy = flip(
            ci,
            "hashFiles('node_modules/@playwright/test/package.json')",
            "hashFiles('package-lock.json')"
        );
        expect(shapeOf(copy).playwrightCacheKey).not.toBe(PLAYWRIGHT_CACHE_KEY);
    });
});
