## 1. The mark and the icons

- [x] 1.1 Read the Next.js guide `progressive-web-apps.md` and the `manifest` and app-icons file conventions in `node_modules/next/dist/docs/`
- [x] 1.2 Move the dagger mark's geometry to `lib/brand-mark.ts`; the navigation logo reads it
- [x] 1.3 Generate the browser icon, the Apple icon, the 192 and 512 icons, and the maskable 512 from that geometry; remove `app/icon.svg` and `app/apple-icon.png`
- [x] 1.4 Add `app/manifest.ts` and the Apple web app metadata in `app/layout.tsx`

## 2. Install state

- [x] 2.1 `lib/app-install.ts`: the `InstallState` and `InstallEvent` unions, `nextInstallState`, and `installPlatform`, with no browser call
- [x] 2.2 `components/app-install/app-install-provider.tsx`: the one listener of the browser's install events
- [x] 2.3 The install guides as one declared list, with texts in English, Spanish, and Brazilian Portuguese

## 3. The install page

- [x] 3.1 `app/instalar/page.tsx`: the button, the result line, the note on where characters are kept with its links, and the platform steps, with the design skill's primitives
- [x] 3.2 Add the page to the sitemap

## 4. The top bar

- [x] 4.1 Declare the navigation entries once; the desktop bar and the phone menu read them
- [x] 4.2 `components/site-menu.tsx`: the menu button and its floating module below the frontier; 44 px targets in the bar and the menu
- [x] 4.3 The top bar sits below the status bar in a standalone window

## 5. Tests, documents, and checks

- [x] 5.1 Tests of this change: `lib/app-install.test.ts` (every state and event, the platform of each user agent), `lib/brand-mark.test.ts`, `components/app-install.test.tsx` (button, dismissed, installed, steps per platform, the note), `components/site-nav.test.tsx` extended (menu on phone, full bar on desktop, entries declared once), a manifest test, and the guard test that only the provider names the browser's install events
- [x] 5.2 Update the design skill (`components.md`, `layout-patterns.md`) and `AGENTS.md` where the navigation is described
- [x] 5.3 Types, lint, tests, build; `openspec validate --strict`; seen in the app at 320, 390, 768, 1024, and 1440 px
- [x] 5.4 On a real iPhone: installed and opened from the icon by the owner (2026-12-17). On the owner's Android tablet over `http://<LAN IP>:3000` Chrome offers only a shortcut, because it installs from HTTPS or `localhost` only; the install on Android is confirmed on the deployed site. Whether characters made in the browser appear in the installed app was not checked; the note on the page stays as written
- [x] 5.5 Review the change with `dagacorazon-code-review` before it is called finished
- [x] 5.6 Owner reviews on a phone
