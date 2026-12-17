import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import vitestConfig from '../vitest.config.ts';

// `process.cwd()` rather than `import.meta.url`: under Vitest the module URL is not a `file:` URL.
const config = () => readFileSync(join(process.cwd(), 'vitest.config.ts'), 'utf8');

describe('vitest.config.ts', () => {
    // Vitest allows a focused test (`it.only`) everywhere except CI, so a local push could carry
    // one: the rest of the suite is skipped and the run still exits 0. The option is read as text
    // because vitest.config.ts sits outside every tsconfig project this `.mjs` could import it from.
    it('refuses a focused test regardless of CI', () => {
        expect(config()).toMatch(/^\s*allowOnly:\s*false,/m);
    });

    // Vitest keeps a mock's calls and its implementation from one test to the next by default, so a
    // call count or a stubbed return asserted in one test carries into the next and the order of the
    // tests decides a verdict. Read as text for the same reason as the option above.
    it('resets every mock before each test', () => {
        expect(config()).toMatch(/^\s*mockReset:\s*true,/m);
    });

    // The `text` reporter prints a row per file into every coverage log and nothing reads it; the summary
    // prints the four totals, and a missed threshold is still named.
    it('prints the four totals in the terminal, not a row per file', () => {
        expect(config()).toMatch(/^\s*reporter:\s*\['text-summary',/m);
    });

    // Half the suite never touches a DOM, and jsdom costs setup time in every file it is given. The
    // environment is chosen by folder here, in one place, so a new `scripts/` test lands in node with no
    // pragma and a new `src/` test keeps the DOM it was written against.
    describe('environment by folder', () => {
        const projects = vitestConfig.test?.projects ?? [];
        const projectIn = (environment) =>
            projects.find((p) => p.test?.environment === environment);

        it('has exactly one jsdom project and one node project', () => {
            expect(projects.map((p) => p.test?.environment).sort()).toEqual(['jsdom', 'node']);
        });

        it('runs the tests under src in jsdom, with the DOM setup file', () => {
            const dom = projectIn('jsdom').test;

            expect(dom.include.every((pattern) => pattern.startsWith('src/'))).toBe(true);
            expect(dom.setupFiles).toEqual(['./src/test/setup.ts']);
        });

        it('runs build-tooling tests in node, without the DOM setup file', () => {
            const node = projectIn('node').test;

            expect(node.include).toContain('scripts/**/*.{test,spec}.mjs');
            expect(node.include.some((pattern) => pattern.startsWith('src/'))).toBe(false);
            expect(node.setupFiles ?? []).toEqual([]);
        });

        it('inherits the root options in both projects, so no mock or focus rule is skipped', () => {
            expect(projects.every((p) => p.extends === true)).toBe(true);
        });
    });
});
