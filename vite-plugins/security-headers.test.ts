import { describe, expect, it, vi } from 'vitest';

import {
    apiOrigin,
    buildContentSecurityPolicy,
    buildSecurityHeaders,
    renderHeadersFile,
    securityHeaders
} from './security-headers';

/** `directive -> tokens`, so a case can assert on one directive without matching the whole string. */
const parseCsp = (csp: string): Record<string, string[]> =>
    Object.fromEntries(
        csp.split(';').map((part) => {
            const [name = '', ...tokens] = part.trim().split(/\s+/);
            return [name, tokens];
        })
    );

const INPUT = { connectOrigins: ['https://api.example.com'] };

describe('apiOrigin', () => {
    it('keeps the origin of an absolute URL and has none for a path, which is the own origin', () => {
        expect(apiOrigin('https://api.example.com/v1/api')).toBe('https://api.example.com');
        expect(apiOrigin('/api')).toBeUndefined();
    });
});

describe('buildContentSecurityPolicy', () => {
    const csp = parseCsp(buildContentSecurityPolicy(INPUT));

    it('allows own scripts only (no inline one), own and API origin for fetches, nothing else', () => {
        expect(csp['default-src']).toEqual(["'self'"]);
        expect(csp['script-src']).toEqual(["'self'"]);
        expect(csp['connect-src']).toEqual(["'self'", 'https://api.example.com']);
        expect(csp['worker-src']).toEqual(["'self'"]);
        expect(csp['frame-ancestors']).toEqual(["'none'"]);
    });

    it('never opens a directive with unsafe-*, a wildcard or a scheme-wide source', () => {
        const tokens = Object.values(csp).flat();
        expect(tokens.filter((token) => /unsafe-|^\*$|^https?:$/.test(token))).toEqual([]);
    });
});

describe('buildSecurityHeaders', () => {
    it('ships exactly this set, so a header cannot be dropped or added unnoticed', () => {
        const headers = buildSecurityHeaders(INPUT);

        expect(Object.keys(headers).sort()).toEqual(
            [
                'Content-Security-Policy',
                'Cross-Origin-Opener-Policy',
                'Permissions-Policy',
                'Referrer-Policy',
                'Strict-Transport-Security',
                'X-Content-Type-Options',
                'X-Frame-Options'
            ].sort()
        );
        expect(headers['Strict-Transport-Security']).not.toContain('preload');
        expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin');
    });
});

describe('renderHeadersFile', () => {
    it('puts every header under one `/*` rule and round-trips them', () => {
        const headers = buildSecurityHeaders(INPUT);
        const lines = renderHeadersFile(headers).trimEnd().split('\n');

        expect(lines[0]).toBe('/*');
        expect(
            Object.fromEntries(
                lines.slice(1).map((line) => {
                    const [name = '', ...value] = line.trim().split(': ');
                    return [name, value.join(': ')];
                })
            )
        ).toEqual(headers);
    });
});

describe('securityHeaders plugin', () => {
    const plugin = securityHeaders({ apiUrl: 'https://api.example.com/v1' });
    const expected = buildSecurityHeaders(INPUT);

    it('emits dist/_headers from the same source at build time', () => {
        const emitFile = vi.fn();
        (plugin.generateBundle as unknown as (this: unknown) => void).call({ emitFile });

        expect(emitFile).toHaveBeenCalledWith({
            type: 'asset',
            fileName: '_headers',
            source: renderHeadersFile(expected)
        });
    });

    it('sets every shipped header on a preview response and then continues the chain', () => {
        let middleware: ((req: unknown, res: unknown, next: () => void) => void) | undefined;
        (plugin.configurePreviewServer as unknown as (server: unknown) => void)({
            middlewares: {
                use: (fn: typeof middleware) => {
                    middleware = fn;
                }
            }
        });
        const headers: Record<string, string> = {};
        const next = vi.fn();

        middleware?.(
            {},
            { setHeader: (name: string, value: string) => (headers[name] = value) },
            next
        );

        expect(headers).toEqual(expected);
        expect(next).toHaveBeenCalledOnce();
    });
});
