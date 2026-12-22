import { expectNoSevereA11yViolations } from './support/a11y';
import { expect, test } from './support/test';

const ROUTES = ['/', '/login', '/e2e-unknown-route-xyz'] as const;

for (const path of ROUTES) {
    test(`${path} shows its heading, passes axe and loads cleanly`, async ({ page }) => {
        const pageErrors: string[] = [];
        page.on('pageerror', (error) => pageErrors.push(error.message));

        await page.goto(path);
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expectNoSevereA11yViolations(page);

        // A stylesheet pulled into a JS chunk is fetched through `<script src>` and refused under nosniff.
        const scripts = await page.evaluate(() => Array.from(document.scripts, (s) => s.src));
        expect(
            scripts.filter((src) => new URL(src, page.url()).pathname.endsWith('.css')),
            'stylesheet loaded as a script'
        ).toEqual([]);

        // A hint to another origin tells that host the visitor is here, before anything asked for it.
        const hints = await page.evaluate(() =>
            Array.from(
                document.querySelectorAll<HTMLLinkElement>(
                    'link[rel~="preconnect" i], link[rel~="dns-prefetch" i]'
                ),
                (link) => link.href
            )
        );
        const { origin } = new URL(page.url());
        expect(
            hints.filter((href) => new URL(href).origin !== origin),
            'resource hint to another origin'
        ).toEqual([]);

        expect(pageErrors).toEqual([]);
    });
}
