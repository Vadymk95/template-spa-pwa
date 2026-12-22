/* What a fork changes before it writes any feature: the app's name, description and colours.
   `vite.config.ts` reads them at build time; nothing under `src/` imports this file.
   `npm run setup` rewrites the three name fields below.

   `index.html` repeats the name and the colours (`<title>`, `apple-mobile-web-app-title`, the two
   `theme-color` tags) and `public/locales/<lng>/common.json` holds `appName`: change them together. */

/** The PWA manifest's identity fields; `vite.config.ts` spreads them into the manifest. */
export const manifestIdentity = {
    name: 'React SPA + PWA Foundation',
    short_name: 'React PWA',
    description:
        'Production-ready React 19 + Vite 8 + TypeScript SPA + PWA template. Replace this description before shipping.',
    // Match `DEFAULT_LANGUAGE` in `src/shared/i18n/constants.ts`.
    lang: 'en',
    theme_color: '#0a0a0a',
    background_color: '#ffffff'
};
