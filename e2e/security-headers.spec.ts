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

test('the preview serves the headers dist/_headers ships, with no inline script allowed', async ({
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

    // The worker registration is a file, so `script-src` needs no hash: one would allow an inline script.
    const scriptSrc = shipped['content-security-policy']
        ?.split(';')
        .map((directive) => directive.trim())
        .find((directive) => directive.startsWith('script-src '));
    expect(scriptSrc).toBe("script-src 'self'");
});
