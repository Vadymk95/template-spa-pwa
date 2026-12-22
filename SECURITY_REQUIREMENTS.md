# Security requirements

What ships, how to adapt it, and what to check before production. To report a vulnerability in the template itself, see `SECURITY.md`.

## What ships

`vite-plugins/security-headers.ts` is the single source of the response headers. `vite build` writes them to `dist/_headers` (read by Netlify and Cloudflare Pages), `vite preview` sends them so the browser tests run under the policy, and `security-headers.test.ts` pins the set. `vite dev` sends none: hot reload needs an inline script and a websocket.

| Header                         | Value                                                          |
| ------------------------------ | -------------------------------------------------------------- |
| **Content-Security-Policy**    | Deny by default, see below                                     |
| **Strict-Transport-Security**  | `max-age=31536000; includeSubDomains`                          |
| **X-Content-Type-Options**     | `nosniff`                                                      |
| **Referrer-Policy**            | `strict-origin-when-cross-origin`                              |
| **Permissions-Policy**         | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| **X-Frame-Options**            | `DENY`                                                         |
| **Cross-Origin-Opener-Policy** | `same-origin`                                                  |

Do not set `X-XSS-Protection`: it is deprecated. The CSP starts at `default-src 'self'` and allows `data:` images and fonts, the service worker and manifest from the app's own origin, and the API origin in `connect-src`. It has no `'unsafe-inline'` and no `'unsafe-eval'`, and is sent as a header, because `frame-ancestors` is ignored in a `<meta>` tag. Why zod runs jitless: `AGENTS.md`.

## Adapt it

- **API origin.** `connect-src` takes the origin of `VITE_API_URL` at build time. With none set, a production build uses `/api` and needs no extra origin.
- **Another origin** (analytics, monitoring, an image CDN): add it to `buildContentSecurityPolicy` in `vite-plugins/security-headers.ts` and update `security-headers.test.ts` in the same change. Try a stricter policy as `Content-Security-Policy-Report-Only` first.
- **The inline script.** The service-worker registration is the one inline script in `index.html`. `script-src` allows it by a `sha256` of the built page, so the hash changes whenever the PWA setup does. Never add `'unsafe-inline'`; the browser tests fail on a CSP violation and name it.
- **`Cross-Origin-Opener-Policy: same-origin`** breaks popups that must talk back to the opener (some OAuth flows): relax it to `same-origin-allow-popups`.
- **HSTS `preload`** is not set. Joining the preload list is hard to undo: add it only when every subdomain is HTTPS.

## Other hosts

Netlify and Cloudflare Pages read `dist/_headers`. On nginx copy each value with `add_header <name> "<value>" always;` (a `location` with its own `add_header` drops the inherited ones: repeat them there). On Vercel, one `headers` entry per header under `source: "/(.*)"` in `vercel.json`. Copy from the current `dist/_headers` on every deploy: the CSP carries the inline script's hash, and a copy pinned in the host goes stale and blocks the worker's registration. Check the response of a deep link such as `/login`, not only `/`: a rewrite to `index.html` is where a host's header rule most often does not apply. Cache rules for `sw.js` are in `README.md`.

## Before production

- [ ] `VITE_API_URL` is set when the API is on another origin, and `connect-src` in `dist/_headers` names it and nothing local.
- [ ] Every header above is sent by the host, checked on a deep link of the deployed site, and the host copy is from the current build.
- [ ] No `'unsafe-inline'` or `'unsafe-eval'` in the delivered policy, and no CSP violation in the console.
- [ ] The demo sign-in is replaced by a server cookie, and no token is in `localStorage` or `sessionStorage`.
- [ ] The client computes no price or total: money arrives computed from the server.
