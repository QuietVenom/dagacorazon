## 1. The frontier

- [ ] 1.1 Read the installed Tailwind documentation for declaring a named breakpoint and its `max-` variant, and find why `min-[1400px]:` did not apply on 2026-12-15; write what was found in `design.md`
- [ ] 1.2 Declare the frontier once in `app/globals.css` (1280 px) with its variant; point `sheet-wide` and the `max-width: 900px` rule at it
- [ ] 1.3 Export the one constant scripts use for the media query
- [ ] 1.4 Add the check that fails on any other width variant in a component, with today's uses listed as pending exceptions that each later stage removes

## 2. Site navigation

- [ ] 2.1 Icons only below the frontier, wordmark and labels from it; accessible names kept
- [ ] 2.2 Measure every route at 320, 390, 640, 768, 885, 1024, 1279 and 1280 px: the page is as wide as the window
- [ ] 2.3 Owner review of the navigation

## 3. Character Sheet

- [ ] 3.1 Inventory the 900/901 px uses in `components/player-character-sheet/` and `components/character-cards/`; read each before changing it
- [ ] 3.2 Move them to the frontier, the script query in `tabs.tsx` included
- [ ] 3.3 Compare before and after at 390 by 844 and 1440 by 900: nothing changes
- [ ] 3.4 View the phone layout at 768 by 1024, 1024 by 768 and 1180 by 820 on every view (Action, Cards, Inventory, Vault, More) with a Druid and a Beastbound Ranger; set the maximum measure with the owner
- [ ] 3.5 Decide with the owner whether the clipped "Conhecimento" label at 1280 to 1366 px is fixed here
- [ ] 3.6 Owner review of the Sheet on desktop, tablet and phone

## 4. Builder

- [ ] 4.1 Review each `md:`, `lg:` and `xl:` in `components/player-character-builder/`: structure becomes the frontier, refinement becomes `sm:` or goes
- [ ] 4.2 View every section at 390, 768, 1024, 1180, 1280 and 1440 px; set the maximum measure
- [ ] 4.3 Owner review of the Builder

## 5. The other screens

- [ ] 5.1 Lobby, new character, Loadout manager, extra-card picker, Inventory manager, toasts
- [ ] 5.2 Workshop and Resources
- [ ] 5.3 Mesa: read what the 768 px script query decides before moving it
- [ ] 5.4 Home, Community, sign-in, About
- [ ] 5.5 View each at 390, 768, 1024, 1180, 1280 and 1440 px; owner review

## 6. Close

- [ ] 6.1 The check has no pending exception left
- [ ] 6.2 Update the design skill: the frontier, `sm:` as refinement only, verification widths 390, 768, 1024, 1180, 1280 and 1440
- [ ] 6.3 `npx tsc --noEmit -p .`, `pnpm lint`, `pnpm test`, `pnpm build`
- [ ] 6.4 Record what was and was not seen; archive when the owner says so
