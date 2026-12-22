import type { Plugin } from 'vite';

/**
 * The ONE source of truth for the response headers a deployment must send.
 *
 * Three consumers read it, so they cannot drift apart:
 *   - `dist/_headers`, written at build time (Netlify and Cloudflare Pages read that file as is);
 *   - `vite preview`, so the e2e suite runs under the same policy a host would apply;
 *   - the unit test next to this file, which fails when a header or a CSP directive disappears.
 *
 * Adapting it = edit `buildContentSecurityPolicy` / `buildSecurityHeaders` below. SECURITY_REQUIREMENTS.md
 * has the Vercel and nginx recipes for hosts that do not read `_headers`.
 *
 * The dev server is deliberately left alone: Vite HMR needs inline scripts and a websocket, and the
 * dev-only MSW worker is a service worker script. A CSP loose enough for those would not be the one
 * production ships, so the policy is exercised on the production build (preview) instead.
 */

export interface PolicyInput {
    /** Origins the app fetches from besides its own. */
    readonly connectOrigins: readonly string[];
}

const SELF = "'self'";
const NONE = "'none'";

const unique = (values: readonly string[]): string[] => [...new Set(values)];

/** Origin of an absolute API URL. A path (`/api`) is the page's own origin, which `'self'` already covers. */
export const apiOrigin = (url: string): string | undefined =>
    URL.canParse(url) ? new URL(url).origin : undefined;

export const buildContentSecurityPolicy = ({ connectOrigins }: PolicyInput): string => {
    const directives: Record<string, readonly string[]> = {
        'default-src': [SELF],
        'script-src': [SELF],
        // The build emits CSS files and React sets `style` through CSSOM, which a CSP does not block.
        'style-src': [SELF],
        // Assets under `assetsInlineLimit` are inlined as data: URIs.
        'img-src': [SELF, 'data:'],
        'font-src': [SELF, 'data:'],
        'connect-src': [SELF, ...connectOrigins],
        'worker-src': [SELF],
        'manifest-src': [SELF],
        'object-src': [NONE],
        'base-uri': [SELF],
        'form-action': [SELF],
        // Only effective as a header (a <meta> CSP ignores it), which is why this lives here.
        'frame-ancestors': [NONE]
    };
    return Object.entries(directives)
        .map(([name, sources]) => `${name} ${unique(sources).join(' ')}`)
        .join('; ');
};

export const buildSecurityHeaders = (input: PolicyInput): Record<string, string> => ({
    'Content-Security-Policy': buildContentSecurityPolicy(input),
    // No `preload`: submitting a domain to the browsers' preload list is hard to undo, so it stays an
    // explicit decision of whoever owns the domain.
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    // `same-origin` also cuts `window.opener` for OAuth popups; use `same-origin-allow-popups` if
    // the app signs in through one.
    'Cross-Origin-Opener-Policy': 'same-origin',
    // Legacy twin of `frame-ancestors 'none'` for browsers that predate CSP level 2.
    'X-Frame-Options': 'DENY'
});

/** Netlify / Cloudflare Pages `_headers` syntax: a path rule, then indented `Name: value` lines. */
export const renderHeadersFile = (headers: Record<string, string>): string =>
    `/*\n${Object.entries(headers)
        .map(([name, value]) => `  ${name}: ${value}`)
        .join('\n')}\n`;

/** `apiUrl` is the address the app calls (`vite.config.ts` resolves it the way `src/shared/api/client.ts` does). */
export const securityHeaders = ({ apiUrl }: { apiUrl: string }): Plugin => {
    const origin = apiOrigin(apiUrl);
    const headers = buildSecurityHeaders({ connectOrigins: origin ? [origin] : [] });

    return {
        name: 'security-headers',
        generateBundle() {
            this.emitFile({
                type: 'asset',
                fileName: '_headers',
                source: renderHeadersFile(headers)
            });
        },
        configurePreviewServer(server) {
            server.middlewares.use((_req, res, next) => {
                for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
                next();
            });
        }
    };
};
