## Why

Resting on the Character Sheet is a dropdown of seven look-alike buttons ("Arrange for rest", "Prepare Long Rest", "Complete Short Rest", "Complete Long Rest", "Start session", "End session", "End scene"). None of them says what it will do, and completing a rest only refreshes limited uses: it never clears Hit Points, Stress, or Armor Slots, because the rules do that through downtime moves, which the Sheet does not offer. The owner tested it and read it as broken ("the short rest never clears Stress"). The only downtime control is one button in the Companion tab that clears one Stress per press and, against the SRD, returns an unavailable Companion to the scene.

The data to do this well already exists. Card definitions declare 79 limited uses by refresh window (33 per rest, 41 per Long Rest, 5 per session) and 41 state transitions by event (rest, Long Rest, scene end, session start, session end). What is missing is a place that shows the player what a rest does, lets them take their downtime moves, and a check that those declarations match the official text: a first scan found 23 features whose text names a rest, session, or scene window with no matching declaration.

## What Changes

- **A rest module replaces the dropdown.** The "Rest" control next to the vitals opens one floating module (a bottom sheet on a phone, a centred panel on a wide screen) with three views: Short Rest, Long Rest, and Session. **BREAKING** for the current controls: the dropdown, "Arrange for rest", and "Prepare Long Rest" are removed; their functions move into the module.
- **Downtime moves.** Each rest view offers the official moves, two by default: Tend to Wounds, Clear Stress, Repair Armor, and Prepare on a Short Rest; Tend to All Wounds, Clear All Stress, Repair All Armor, Prepare, and Work on a Project on a Long Rest; and "Other" on both. A move applies only to the player's own sheet, only on confirmation, within the resolved bounds, and all moves of a rest apply together or not at all. Short Rest amounts are entered by the player (the 1d4 + Tier result); the Sheet does not roll for them.
- **The rest says what it will do.** Before confirming, the module lists what the rest will change: marks cleared or gained, uses refreshed, effects that expire, tokens reset, and the Companion's return. The list is derived by running the same rules on a copy, so it cannot disagree with the result.
- **Rest-time windows live in the module.** Free Loadout and Vault rearrangement is offered inside the rest view, and the Long Rest view hosts the changes that are only allowed during a Long Rest (Strange Patterns).
- **Session and scene.** Start session, End session, and End scene sit in the Session view, each with the same preview.
- **Features that change the rest are visible.** Eleven features alter the rest itself (an extra move, a Long Rest move on a Short Rest, a new move, a bonus or a restriction on a move). They get a declaration, and the module shows them as reminders where they apply. A feature that grants an extra move adds its move row by itself: Celestial Trance and Safe Haven do so while the player has their toggle on. The player can also add a row by hand.
- **Declarations are audited.** A deterministic check compares each feature's official text with its declared rest, session, and scene windows. Every mismatch is fixed or recorded as a reviewed exception with its reason.
- **Session rules on cards are declared.** The two rules the session code applied by card ID (Slayer Dice to Hope at session end, Luckbringer's Hope at session start) become declared actions. The card offers each on demand, and the session event runs the same action. Luckbringer gains an editable per-session use so it is not applied twice.
- **Card actions are not blocked by what the Sheet cannot know.** 49 card actions declare a trigger (a roll, an attack, damage); 29 could never be used and 20 only after a roll requested by a card. They become usable whenever their player-owned requirements are met; a roll change with no linked roll is reported for the player to apply. The "trigger confirmed" text and the generic "activation condition is not met" message are removed. **BREAKING** for three shipped requirements that mandated the block.
- **Companion Stress follows the SRD.** Clearing Stress as a downtime move clears the same amount from the Companion and no longer returns an unavailable Companion; only the Long Rest does. The downtime button leaves the Companion tab.

No change to stored characters from the module: selected moves are interface state until the rest is confirmed. The Halfling card gains one state (the Luckbringer use), added on load at its initial value.

## Capabilities

### New Capabilities
- `character-rest-downtime`: the rest module on the Character Sheet, the downtime moves and how they apply to player-owned state, the preview of a rest, the session and scene controls, the declaration of features that change a rest, and the audit of rest, session, and scene windows against the official text.

### Modified Capabilities
- `ranger-companion-character-state`: a downtime Stress clear no longer makes an unavailable Companion available; the Long Rest return is applied before that rest's downtime moves.
- `touched-card-actions`: Sage-Touched prepares a Duality Roll at double the chosen trait; Splendor-Touched's substitution is a use mark applied by hand; Bone-, Valor-, and Arcana-Touched apply without a recorded event. Midnight-Touched gains its once-per-rest use as an editable mark with a confirmed Hope gain at 0 Hope; the GM's Fear is left to the GM, and the Fear Die damage stays as official text. Touched actions no longer require a trigger context.
- `character-card-feature-runtime`: the runtime validates player-owned state only; a trigger or a roll is never a precondition, and roll changes without a linked roll are reported to the player.
- `character-card-sheet-ui`: an action is enabled whenever its player-owned requirements are met, and an unavailable action names its specific reason; no trigger confirmation; Sage-Touched may prepare its doubled roll from the card.
- `class-card-features` (also): Prayer Dice keeps only its editable stored dice; its eight per-destination actions are removed.
- `class-card-features`, `foundation-subclass-card-features`, `mastery-subclass-card-features`: Unstoppable, Hold Them Off, Ranger's Focus, Strange Patterns, Heart of a Poet, Iron Will, Revenge, Nemesis, and Arcane Charge apply when invoked, without a recorded roll, attack, or damage.
- `domain-card-features`: the owner-approved exception for a roll prepared from a card; the Midnight-Touched scenario aligned with its action.
- `card-mechanics-regression-qa`: a missing game context is no longer a reason for an unavailable action.

## Impact

- Rules source: `content/daggerheart-srd/v1.0/core-mechanics/conditions-downtime-death.md` (Downtime) and `core-materials/classes/ranger.md` (Companion). No SRD file changes.
- Card data: `resources/cards/definitions/*.json` (declarations corrected by the audit, the new declaration on about twelve features), `lib/card-types/features.ts`, card validation, and `cards:check`.
- Runtime: a new pure rest module under `lib/` that composes `lib/card-runtime/lifecycle.ts`, `lib/player-resource.ts`, and `lib/ranger-companion.ts`; the Companion downtime action in `lib/ranger-companion.ts`.
- Interface: `components/player-character-container.tsx` (owner of the commit), `components/player-character-sheet/vitals-bar.tsx` and `sheet.tsx` (the Rest control), a new module component, `components/character-cards/workspace-chrome.tsx` (lifecycle buttons), `components/character-cards/ranger-companion-panel.tsx` (button removed), the Loadout manager (opened from the module), and the shared floating dialog.
- Localization: move names and module labels in English, Spanish, and Brazilian Portuguese; new glossary entries for the downtime moves.
- Other changes: built on the Sheet from `character-sheet-revamp` (vitals bar, dialog stack, notices under the vitals), which is implemented but not yet archived. It closes that change's open items 6.3b, 6.3e, and 6.3f.
- Not covered: equipment and consumables whose text names a rest ("once per short rest", "until your next rest") have no tracked state today and stay as text.
