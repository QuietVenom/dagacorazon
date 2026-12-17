## Why

Dagacorazón is designed for the phone first, and a player at the table should open it from its own icon like any app. Today it has no web app manifest, so a phone offers no install, and nothing tells the player how to add it.

## What Changes

- The app becomes installable: a web app manifest with the name, colours, a standalone window, and icons drawn from the dagger mark the project already uses.
- A new page, "Install the app", with one button that asks the browser to install when the browser allows it, and a short step-by-step guide for iOS and Android that is always there.
- On the phone layout the top bar gains one menu button that holds the language, the install page, Donate, and Sign in; the four section icons stay in the bar. The desktop bar keeps its entries and gains the install link.
- The dagger mark is drawn from one geometry for the navigation logo, the browser icon, the Apple icon, and the installed app's icons.
- No service worker, no offline use, and no notifications in this change.

## Capabilities

### New Capabilities
- `app-installation`: what makes the app installable, the installed app's icon and window, the install page, its button and its guide, and what the app says about characters kept in the browser.

### Modified Capabilities
- `responsive-layout`: the requirement "The page never overflows sideways" changes how the site navigation fits below the frontier: section icons plus one menu button, instead of every entry in the bar.

## Impact

- New: `app/manifest.ts`, generated icon routes under `app/`, `app/instalar/page.tsx`, `lib/app-install.ts`, `lib/brand-mark.ts`, `components/app-install/`, `components/site-menu.tsx`.
- Changed: `components/site-nav.tsx`, `components/icons.tsx` (the logo reads the shared geometry), `app/layout.tsx` (Apple web app metadata, the install provider), `lib/i18n-core.ts`, `app/sitemap.ts`.
- Removed: `app/icon.svg` and `app/apple-icon.png`, replaced by icons generated from the shared geometry.
- No stored document changes. No new dependency.
- The design skill's `components.md` and `layout-patterns.md` gain the menu and the install page.
