import * as fs from 'fs';
import * as path from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

import { manifestIdentity } from './app.config.ts';
import pkg from './package.json' with { type: 'json' };
import { securityHeaders } from './vite-plugins/security-headers.ts';

// The origin the app calls when VITE_API_URL is unset; `src/shared/api/client.ts` applies the same rule.
// The CSP must allow it, or the production-mode browser tests fail on the blocked request.
const resolveApiUrl = (mode: string): string => {
    const { VITE_API_URL: apiUrl } = loadEnv(mode, import.meta.dirname, 'VITE_');
    return apiUrl ?? (mode === 'production' ? '/api' : 'http://localhost:3001/api');
};

// `public/mockServiceWorker.js` is committed for development only; it must not ship.
const removeMswPlugin = (): Plugin => ({
    name: 'remove-msw-sw',
    apply: 'build',
    closeBundle() {
        fs.rmSync(path.resolve(import.meta.dirname, 'dist/mockServiceWorker.js'), { force: true });
    }
});

// `treeshake.moduleSideEffects` below is false, so the bundler drops a module nothing imports a binding
// from. `src/shared/lib/zod.ts` switches zod's JIT off before re-exporting `z`: its body has to run.
// The option stays: without it zod lands in the first load (sizes in `.cursor/brain/DECISIONS.md`).
const ZOD_MODULE = /[\\/]src[\\/]shared[\\/]lib[\\/]zod\.ts$/;
const hasSideEffects = (id: string): boolean => ZOD_MODULE.test(id);

export default defineConfig(({ mode }) => ({
    server: {
        port: 3000
    },
    define: {
        // Exposed to app code (e.g. Footer) via global declared in src/vite-env.d.ts.
        // Single source of truth: package.json version.
        __APP_VERSION__: JSON.stringify(pkg.version)
    },
    plugins: [
        tailwindcss(),
        react(),
        // Before VitePWA, so the mock worker is gone from `dist` when the precache list is built.
        removeMswPlugin(),
        // Default CSP and security headers: `vite preview` sends them, the build emits dist/_headers.
        // The API origin joins connect-src (SECURITY_REQUIREMENTS.md).
        securityHeaders({
            apiUrl: resolveApiUrl(mode)
        }),
        // Service worker (Workbox `generateSW`), precache only: it caches the built files and answers a
        // reload offline; it caches no API answer.
        VitePWA({
            // `prompt`: a new version waits until the person taps Refresh in `PwaUpdateToast`. Decide once;
            // flipping it after a deploy strands installed clients.
            registerType: 'prompt',
            // `script`, not `auto`: with the `virtual:pwa-register/react` import `auto` injects nothing, and
            // the worker would register only once the toast mounts, never when i18n init fails. An external
            // file, so the CSP needs no hash.
            injectRegister: 'script',
            // The dev server runs the MSW worker on the same scope.
            devOptions: { enabled: false },
            manifest: {
                id: '/',
                scope: '/',
                start_url: '/',
                // name, short_name, description, lang and colours come from app.config.ts.
                ...manifestIdentity,
                display: 'standalone',
                display_override: ['standalone', 'minimal-ui'],
                icons: [
                    { src: '/icons/192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icons/512x512.png', sizes: '512x512', type: 'image/png' },
                    { src: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
                ],
                // Chromium only. The open window is reused, so the next person on a shared device sees the last page.
                launch_handler: { client_mode: 'navigate-existing' }
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webmanifest,json}'],
                // The shell answers navigations, but never a top-level visit to the API (an OAuth return, a download).
                navigateFallbackDenylist: [/^\/api\//],
                // Prompt mode: the toast applies the update (`updateServiceWorker(true)`).
                skipWaiting: false,
                clientsClaim: false
            }
        })
    ],
    build: {
        reportCompressedSize: false,
        rolldownOptions: {
            treeshake: {
                moduleSideEffects: hasSideEffects
            }
        }
    },
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
            '@locales': path.resolve(import.meta.dirname, './public/locales')
        }
    }
}));
