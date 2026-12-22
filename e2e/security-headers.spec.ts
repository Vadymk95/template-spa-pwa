import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from './support/test';

// `dist/_headers` is what Netlify and Cloudflare Pages apply: parse it into `name -> value`.
const shippedHeaders = (): Record<string, string> =>
    Object.fromEntries(
        readFileSync(resolve('dist', '_headers'), 'utf8')
            .split('\n')
            .filter((line) => /^\s+\S/.test(line))
            .map((line) => {
                const [name = '', ...value] = line.trim().split(': ');
                return [name.toLowerCase(), value.join(': ')];
            })
    );

test('the preview serves the headers dist/_headers ships, with one script hash', async ({
    request
}) => {
    const shipped = shippedHeaders();
    expect(shipped['content-security-policy']).toBeTruthy();

    for (const path of ['/', '/theme-boot.js']) {
        const served = (await request.get(path)).headers();
        for (const [name, value] of Object.entries(shipped)) {
            expect(served[name], `${name} on ${path}`).toBe(value);
        }
    }

    // The build hashes every inline script of `index.html` into `script-src`, so an inline script
    // added by mistake would be allowed silently. The one allowed is the worker registration.
    const scriptSrc = shipped['content-security-policy']
        ?.split(';')
        .map((directive) => directive.trim())
        .find((directive) => directive.startsWith('script-src '));
    expect(scriptSrc?.match(/'sha256-/g) ?? []).toHaveLength(1);
});
