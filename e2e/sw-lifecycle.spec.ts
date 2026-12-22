import type { Page } from '@playwright/test';

import { expect, test } from './support/test';

// `playwright.config.ts` blocks service workers so `page.route` sees every request; this spec runs the real one.
test.use({ serviceWorkers: 'allow' });

// `serviceWorker.ready` can resolve while the worker is still 'activating', so wait for 'activated'.
const activatedWorker = (page: Page): Promise<{ scope: string; scriptURL: string | null }> =>
    page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        const worker = registration.active;
        if (worker && worker.state !== 'activated') {
            await new Promise<void>((resolve) => {
                worker.addEventListener('statechange', () => {
                    if (worker.state === 'activated') resolve();
                });
            });
        }
        return { scope: registration.scope, scriptURL: worker?.scriptURL ?? null };
    });

test('the worker registers, activates and precaches the app but not the mock worker', async ({
    page,
    request
}) => {
    await page.goto('/');
    const { scope, scriptURL } = await activatedWorker(page);
    expect(scope).toMatch(/\/$/);
    expect(scriptURL).toMatch(/\/sw\.js$/);

    const precached = await page.evaluate(async () => {
        const names = (await caches.keys()).filter((name) => name.includes('precache'));
        const requests = await Promise.all(
            names.map(async (name) => (await caches.open(name)).keys())
        );
        return requests.flat().map((entry) => entry.url);
    });
    // A near-empty precache means the bundler's output changed shape and the app has no offline copy.
    expect(precached.length).toBeGreaterThanOrEqual(5);
    expect(precached.filter((url) => url.includes('mockServiceWorker'))).toEqual([]);
    expect(await (await request.get('/sw.js')).text()).not.toContain('mockServiceWorker');
});

test('the built page keeps the install tags and links', async ({ page }) => {
    await page.goto('/');

    // iOS needs both capable tags; the build minifies the page, so check the shipped one.
    for (const selector of [
        'meta[name="mobile-web-app-capable"]',
        'meta[name="apple-mobile-web-app-capable"]',
        'meta[name="apple-mobile-web-app-title"]',
        'meta[name="theme-color"]',
        'link[rel="manifest"]',
        'link[rel="apple-touch-icon"]'
    ]) {
        await expect(page.locator(`head ${selector}`).first()).toBeAttached();
    }
});

test('the manifest and its icons are served', async ({ request }) => {
    const response = await request.get('/manifest.webmanifest');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/application\/(manifest\+)?json/);

    const manifest = (await response.json()) as { start_url: string; icons: { src: string }[] };
    expect(manifest.start_url).toBe('/');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
    for (const { src } of manifest.icons) {
        const icon = await request.get(src);
        expect(icon.status(), src).toBe(200);
        expect(icon.headers()['content-type'], src).toMatch(/image\/png/);
    }
});

test('an installed app opens with the network off', async ({ page, context }) => {
    await page.goto('/');
    await activatedWorker(page);
    // The worker does not claim open pages (`clientsClaim: false`), so the next load is the first it serves.
    await page.reload();
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

    // A visit to the API is the server's, never the app shell (`navigateFallbackDenylist`).
    const apiVisit = await page.goto('/api/profile');
    expect(apiVisit?.fromServiceWorker()).toBe(false);
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
    const onlineWords = (await heading.textContent()) ?? '';

    await context.setOffline(true);
    await page.reload();

    // By its words, whatever they are: without the cached texts the page still opens, with raw keys in their place.
    await expect(heading).toHaveText(onlineWords);
});
