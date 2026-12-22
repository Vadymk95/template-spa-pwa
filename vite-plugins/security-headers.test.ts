import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    apiOrigin,
    buildContentSecurityPolicy,
    buildSecurityHeaders,
    inlineScriptHashes,
    renderHeadersFile,
    securityHeaders
} from './security-headers';

const sha256 = (text: string): string =>
    `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/** `directive -> tokens`, so a case can assert on one directive without matching the whole string. */
const parseCsp = (csp: string): Record<string, string[]> =>
    Object.fromEntries(
        csp.split(';').map((part) => {
            const [name = '', ...tokens] = part.trim().split(/\s+/);
            return [name, tokens];
        })
    );

const INPUT = {
    scriptHashes: ["'sha256-AAAA'"],
    connectOrigins: ['https://api.example.com']
};

describe('inlineScriptHashes', () => {
    it('hashes the exact text of inline scripts, however their tags are spelled, each once', () => {
        const html =
            '<script>a()</script ><script type="module">b()</script\n><SCRIPT>c()</SCRIPT><script>a()</script>';
        expect(inlineScriptHashes(html)).toEqual([sha256('a()'), sha256('b()'), sha256('c()')]);
    });

    it('skips scripts that load from a URL and empty scripts', () => {
        const html =
            '<script src="/theme-boot.js"></script><script type="module" src="/a.js"></script><script> </script>';
        expect(inlineScriptHashes(html)).toEqual([]);
    });
});

describe('apiOrigin', () => {
    it('keeps the origin of an absolute URL and has none for a path, which is the own origin', () => {
        expect(apiOrigin('https://api.example.com/v1/api')).toBe('https://api.example.com');
        expect(apiOrigin('/api')).toBeUndefined();
    });
});

describe('buildContentSecurityPolicy', () => {
    const csp = parseCsp(buildContentSecurityPolicy(INPUT));

    it('allows own scripts and the hashed inline ones, own and API origin for fetches, nothing else', () => {
        expect(csp['default-src']).toEqual(["'self'"]);
        expect(csp['script-src']).toEqual(["'self'", "'sha256-AAAA'"]);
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
    const INLINE = 'self.__sw = 1';
    const API_URL = 'https://api.example.com/v1';
    let root: string;

    const writeIndex = (script: string): void => {
        writeFileSync(
            join(root, 'dist', 'index.html'),
            `<!doctype html><head><script src="/theme-boot.js"></script><script>${script}</script></head>`
        );
    };

    /** Vite types its hooks as `fn | { handler }`; ours are plain functions, so a call site is one cast. */
    const resolveConfig = (
        plugin: ReturnType<typeof securityHeaders>,
        command: 'build' | 'serve'
    ): void => {
        (plugin.configResolved as unknown as (config: unknown) => void)({
            root,
            command,
            build: { outDir: 'dist' }
        });
    };

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'security-headers-'));
        mkdirSync(join(root, 'dist'));
        writeIndex(INLINE);
    });

    afterEach(() => {
        rmSync(root, { recursive: true, force: true });
    });

    it('writes dist/_headers at build time, with the hash of the inline script as built', () => {
        const plugin = securityHeaders({ apiUrl: API_URL });
        resolveConfig(plugin, 'build');

        (plugin.closeBundle as unknown as () => void)();

        const file = readFileSync(join(root, 'dist', '_headers'), 'utf8');
        expect(file).toContain(sha256(INLINE));
        expect(file).toContain('https://api.example.com');
        expect(file).not.toContain('/v1');
    });

    it('writes nothing while the dev server runs', () => {
        const plugin = securityHeaders({ apiUrl: API_URL });
        resolveConfig(plugin, 'serve');

        (plugin.closeBundle as unknown as () => void)();

        expect(() => readFileSync(join(root, 'dist', '_headers'))).toThrow();
    });

    it('sets every shipped header on a preview response and follows a rebuilt index.html', () => {
        const plugin = securityHeaders({ apiUrl: API_URL });
        resolveConfig(plugin, 'serve');
        let middleware: ((req: unknown, res: unknown, next: () => void) => void) | undefined;
        (plugin.configurePreviewServer as unknown as (server: unknown) => void)({
            middlewares: {
                use: (fn: typeof middleware) => {
                    middleware = fn;
                }
            }
        });

        const respond = (): { headers: Record<string, string>; next: ReturnType<typeof vi.fn> } => {
            const headers: Record<string, string> = {};
            const next = vi.fn();
            middleware?.(
                {},
                { setHeader: (name: string, value: string) => (headers[name] = value) },
                next
            );
            return { headers, next };
        };

        const first = respond();
        expect(first.next).toHaveBeenCalledOnce();
        expect(first.headers).toEqual(
            buildSecurityHeaders({
                scriptHashes: [sha256(INLINE)],
                connectOrigins: ['https://api.example.com']
            })
        );

        writeIndex('self.__sw = 2');
        expect(respond().headers['Content-Security-Policy']).toContain(sha256('self.__sw = 2'));
    });
});
