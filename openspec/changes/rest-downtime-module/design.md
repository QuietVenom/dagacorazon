## Context

### What the rules say

Source: `content/daggerheart-srd/v1.0/core-mechanics/conditions-downtime-death.md`, section Downtime, read on 2026-11-18.

| Rule | Who owns it | In this change |
|---|---|---|
| A rest is short or long; each PC makes up to two downtime moves and may repeat a move | Player | The module: two move rows by default |
| Before the moves, cards move between Loadout and Vault for free | Player | Offered inside the rest view |
| Short Rest moves: Tend to Wounds (clear 1d4+Tier Hit Points, self or ally), Clear Stress (1d4+Tier), Repair Armor (1d4+Tier Armor Slots, own or an ally's), Prepare (gain a Hope; 2 with party members) | Player, for their own sheet | Applied on confirmation; the ally variants change nothing here |
| Long Rest moves: Tend to All Wounds, Clear All Stress, Repair All Armor, Prepare, Work on a Project | Player, for their own sheet | Same; Work on a Project has no sheet effect |
| End of a Short Rest: per-rest uses refresh, effects that last until the next rest expire | Player-owned state | Already declared on cards (`refresh: "rest"`, transitions on `rest`) |
| End of a Long Rest: per-rest and per-Long-Rest uses refresh; effects until the next rest or Long Rest expire | Player-owned state | Already declared (`refresh: "longRest"`, transitions on `longRest`) |
| Three Short Rests in a row force a Long Rest | Party and GM | Not modelled |
| An interrupted Short Rest gives nothing; an interrupted Long Rest gives a Short Rest | GM | Not modelled; the player takes the Short Rest view instead |
| The GM gains Fear on a rest | GM | Not modelled |

Companion (`core-materials/classes/ranger.md`): a Companion that marks its last Stress stays unavailable until the start of the next Long Rest, where it returns with 1 Stress cleared; a downtime move that clears the Ranger's Stress clears an equal number from the Companion.

### What the code does today

- `components/player-character-container.tsx` `completeRest(kind)` commits `completeShortRest` or `completeLongRest` on the cards and `completeRangerCompanionRest` on the Companion. It never changes `marked`.
- `lib/card-runtime/lifecycle.ts` `applyCardLifecycleEvent` is the only interpreter of the declarations: `usage.refresh` (`rest`, `shortRest`, `longRest`, `session`), `transitions[].event` (`rest`, `shortRest`, `longRest`, `sceneEnd`, `sessionStart`, `sessionEnd`), and Beastform action uses. Two effects are written by card id in `applyCardLifecycleEventWithCharacter`: Halfling Luckbringer (1 Hope at session start) and Call of the Slayer (Slayer Dice become Hope at session end).
- `restPlanning` and `longRestPlanning` are two booleans toggled by "Arrange for rest" and "Prepare Long Rest". The first makes Loadout moves free; the second opens `changeWindow: "longRest"` (one state today: Strange Patterns).
- The Companion's `downtime-clear-stress` action clears the owner's Stress and calls `clearRangerCompanionStress`, which sets `available: true`.

### Declarations in the card definitions (counted on 2026-11-18)

| Declaration | Count |
|---|---|
| `usage` with `refresh: "rest"` | 33 |
| `usage` with `refresh: "longRest"` | 41 |
| `usage` with `refresh: "session"` | 5 |
| Transitions on `rest` | 24 |
| Transitions on `longRest` | 9 |
| Transitions on `sceneEnd` | 2 |
| Transitions on `sessionStart` / `sessionEnd` | 2 / 4 |
| `changeWindow: "longRest"` | 1 |

A phrase scan of the English official text against these declarations agrees on 95 features and disagrees on 23 (12 name a rest, 6 a Long Rest, 4 a session, 1 a scene, with no matching declaration). The scan is crude: several of the 23 are narrative durations or state kept elsewhere (Loyal Friend is on the Companion record, Luckbringer is in code). They are candidates to review, not confirmed defects.

Features whose text changes the rest itself, none of which is declared today: Clank Efficient, Elf Celestial Trance, Wordsmith Eloquent, Call of the Slayer Martial Preparation, Recovery, Safe Haven, Soothing Speech, Forager, Armorer, Reanimated, and the two Shapeshifter features.

## Goals / Non-Goals

**Goals:**
- One module where the player sees what a rest does and takes their downtime moves, opened from the Rest control beside the vitals.
- A rest applies atomically to player-owned state and stays correctable afterwards with the existing controls.
- The preview and the result come from the same code.
- Rest, session, and scene declarations on cards are checked against the official text, with every exception written down.
- Companion Stress in downtime follows the SRD.

**Non-Goals:**
- Party and GM rules: consecutive Short Rests, interruptions, Fear, long-term project countdowns.
- Applying a move to an ally's sheet. The move is recorded as taken and changes nothing here.
- Automating the features that change a rest. They are shown as reminders.
- Rolling downtime dice inside the Sheet or applying a roll result automatically.
- Tracking rest wording on equipment and consumables, which have no state today.
- A history of rests.

## Decisions

### 1. One floating module with three views

The Rest control opens a `FloatingDialog` (bottom sheet below 640 px, centred panel above), titled "Rest and session", with a segmented control: Short Rest, Long Rest, Session. It replaces the `<details>` dropdown and the seven buttons.

A rest view reads top to bottom, in the order the rules give:

```
┌ Rest and session ───────────────────────── × ┐
│ [ Short Rest ] [ Long Rest ] [ Session ]     │
│                                              │
│ 1 Cards                                      │
│   Move cards between Loadout and Vault free  │
│   [ Arrange cards ]                          │
│                                              │
│ 2 Downtime moves                             │
│   Move 1 [ Clear Stress        ▾ ] [− 3 +]   │
│   Move 2 [ Tend to Wounds      ▾ ] [− 2 +]   │
│          (•) Myself  ( ) An ally             │
│   [ + Add a move ]                           │
│   Reminders from your cards                  │
│                                              │
│ 3 When the rest ends                         │
│   [x] Refresh uses and end effects           │
│   · Rally: use refreshed                     │
│   · Unstoppable: ends                        │
│                                              │
│ This rest will: clear 3 Stress, clear 2 Hit  │
│ Points, refresh 2 uses.                      │
│                         [ Complete Short Rest ]│
└──────────────────────────────────────────────┘
```

Alternative considered: a wizard with one step per screen. Rejected: a rest is three short decisions, and seeing them together is what makes the outcome clear.

Alternative considered: keep the dropdown and add the moves to it. Rejected by the owner, and a dropdown cannot hold a preview.

### 2. A pure rest module composes the existing rules

A new `lib/rest-downtime.ts` exports the move catalogue, `planRest`, and `applyRest`. `applyRest` takes the character, cards, Companion, rest kind, the chosen moves, and whether to run the end-of-rest lifecycle, and returns the next marks, cards, and Companion, or throws before changing anything. It calls `applyPlayerResourceChange`, `completeShortRest` / `completeLongRest`, and the Companion functions; it does not reimplement any of them.

Order inside one rest:
1. Long Rest only: the Companion's return (available again, 1 Stress cleared).
2. The downtime moves, in the order chosen.
3. The end-of-rest lifecycle on cards, Beastform uses, and Companion uses, when the refresh option is on.

The container commits the result once. Alternative considered: apply each move as the player picks it. Rejected: a rest abandoned halfway would leave marks changed, and the summary could not be shown first.

### 3. The preview is a diff of the real result

`planRest` runs `applyRest` on the current state and compares before and after: resource marks, each card state that changed (named by its feature), Beastform action uses, and Companion fields. The module renders that list. Luckbringer and the Slayer Dice appear without any extra declaration, because the diff sees their effect.

Alternative considered: describe each declaration ("refreshes on rest") without running it. Rejected: it would list uses that are not spent, and it could drift from the runtime.

### 4. Moves and what they apply

| Move | Rest | Input | Effect on this sheet |
|---|---|---|---|
| Tend to Wounds | Short | Amount, and myself or an ally | Clears that many Hit Points, for myself only |
| Clear Stress | Short | Amount | Clears that many Stress; the Companion clears that many too, each up to what they have marked |
| Repair Armor | Short | Amount, and my armor or an ally's | Clears that many Armor Slots, for my armor only |
| Prepare | Both | Alone or with the party | Gains 1 Hope, or 2 |
| Tend to All Wounds | Long | Myself or an ally | Clears all Hit Points, for myself only |
| Clear All Stress | Long | None | Clears all Stress; the Companion clears all of its own |
| Repair All Armor | Long | My armor or an ally's | Clears all Armor Slots, for my armor only |
| Work on a Project | Long | None | None |
| Other | Both | None | None |

All effects use the existing bounded operations: a clear stops at zero and a Hope gain stops at the maximum. A move that would change nothing is allowed and is shown as such in the summary.

The Short Rest amount is typed by the player after rolling 1d4 + Tier at the table or with the dice interface. The field accepts 1 to 4 + Tier. The module offers a control that sends that roll to the shared dice interface as a sourced Feature Roll; its result is not copied into the field. This follows the automation boundary: a roll supplies dice and provenance, and the application stays a player action.

A Short Rest offers the Short Rest moves. The Long Rest moves are available under "Use a Long Rest move" in the same picker, because Clank Efficient and Recovery allow it and Recovery can be granted by an ally's card, which this sheet cannot know.

Two rows are shown. Each active feature that declares an extra move adds one more row by itself: Celestial Trance while its Trance toggle is on, Safe Haven while its resting toggle is on. Both toggles are shown inside the rest view as well as on their cards, and the rest turns them off when it completes. "Add a move" adds a row by hand, for a move granted from outside the sheet such as an ally's Eloquent. Rows never exceed four, and the Sheet does not check why the player has an extra move.

### 5. Rest-time windows are tied to the open view

While a rest view is open, Loadout moves are free, as "Arrange for rest" allowed. "Arrange cards" opens the existing Loadout manager on top of the module; the dialog stack already handles a dialog over a dialog. While the Long Rest view is open, `changeWindow: "longRest"` is open, and the view renders those states' own controls (Strange Patterns today). `restPlanning` and `longRestPlanning` become derived from the module's state.

A free card move made before closing the module without completing the rest stays applied, as it does today with the toggle. The Sheet is a table aid and does not police it.

### 6. Session view

Start session, End session, and End scene each show their preview and a confirm control. They run `applyCardLifecycleEventWithCharacter` unchanged.

### 7. Features that change a rest get a declaration

A feature may declare `downtime` in `resources/cards/definitions/`:

```
"downtime": { "rest": "short" | "long" | "any", "effect": "extra-move" | "long-move-on-short-rest" | "move-option" | "move-modifier" | "restriction", "move": "<move id>"? }
```

An `extra-move` declaration may also name `toggle`, a toggle state of the same feature; it then counts only while that toggle is on.

The module shows, for the active character's active cards, the feature name and its official text under the part of the rest it concerns (the move list, or a specific move). Apart from the extra row of an `extra-move`, it applies nothing. Eleven features receive it; Eloquent is left out because it changes an ally's rest. Language documents stay text-only; the reminder text is the feature's existing localized rules text.

Alternative considered: detect these features by scanning their text at run time. Rejected: mechanics have one declared source, and a text scan would break with translation.

### 8. An audit keeps declarations and text together

A test reads every feature's English rules text and its definition and fails when the text names a rest, Long Rest, session, or scene window that no declaration covers, unless the feature is in a reviewed exceptions file (`resources/cards/rest-window-exceptions.json`) with a reason from a short fixed list: narrative duration with no owned state, the limit of another feature that declares the window, state kept on the Companion record, effect implemented in the lifecycle code, windows named only as examples of other limits, reminder only, and owner decision pending. The file also records, with its basis, each declaration whose window the text does not name. The 23 current mismatches are each resolved one of two ways: the declaration is corrected, or the exception is recorded.

Correcting a declaration changes rules-derived behaviour. Each correction cites the SRD sentence it follows. Where the text is ambiguous the item goes to the decisions document and is not changed until the owner answers.

### 9. Companion Stress in downtime

`downtime-clear-stress` keeps the Companion's availability as it was. The Stress tracker's own − remains a correction and still makes the Companion available, because the player owns that mark. The Long Rest return runs before the moves, so Clear All Stress on a Long Rest clears from a Companion that is already back.

"An equal number" is read as the number the move clears, by owner decision of 2026-11-18: both clear that number, each up to what they have marked. An owner with 1 Stress who clears 5 clears 1, and a Companion with 3 clears 3. Clear All Stress clears all of the Companion's Stress.

### 10. Where the old controls go

| Today | After |
|---|---|
| Rest dropdown with seven buttons | One "Rest" control that opens the module |
| Arrange for rest / Finish arrangement | "Arrange cards" inside a rest view |
| Prepare Long Rest / Finish Long Rest setup | The Long Rest view itself |
| Complete Short Rest / Complete Long Rest | The confirm control of each rest view |
| Start session, End session, End scene | The Session view |
| Companion tab: "Downtime move: both clear 1 Stress" | Clear Stress in the module; the Companion tab keeps an entry that opens the module |

The card workspace used on its own (without the Sheet) keeps its plain lifecycle buttons; it has no marks to apply moves to.

### 11. Delivery in stages

1. Audit and declarations (no interface).
2. The rest module in `lib/` and the Companion correction.
3. The module interface for Short and Long Rest.
4. Session view, removal of the old controls, localization.
5. Close.
6. Session rules on cards as declared actions (added 2026-11-19).
7. Card actions not gated by unknown context (added 2026-11-19).

Each stage ends with the checks and an owner review, as in `character-sheet-revamp`.

### 12. Session rules on cards are declared actions (added 2026-11-19)

`applyCardLifecycleEventWithCharacter` holds two branches by card ID: Slayer (Hope per unspent Slayer Die at session end) and Luckbringer (1 Hope at session start). Both give the right result and both break the project rule against card-name branches.

- **One declaration, two ways in.** The rule becomes an ordinary action on the feature, built from existing mechanics (a `resource` gain, a `state` clear). The action gains an optional lifecycle event next to its manual trigger. The card shows it as a button; the lifecycle code runs it when the event is confirmed. The owner asked for both paths because a table often never presses Start session or End session.
- **Refresh, then actions, then transitions.** On an event the code refreshes the uses, runs the matching actions of active cards through the ordinary action runtime, then applies the declared transitions. Slayer needs the action before the transitions: the Hope equals the dice count before the dice are cleared, read with the existing `tracker` reference. Luckbringer needs the refresh before the action: its per-session use is fresh when the action consumes it. An action that cannot run (its use is spent) is skipped.
- **No double application.** Slayer is safe by itself: the action clears the dice, so a later End session finds none. Luckbringer has no state, so it gets a per-session `usage` state with `refresh: "session"`. The card action is unavailable while the use is marked. Start session refreshes the use, runs the action, and leaves the use marked. The use is editable like every other mark.
- **Known gap, accepted.** A player who presses the Luckbringer button and later presses Start session in the same real session gains the Hope twice: the Sheet reads Start session as a new session. The preview lists the Hope before confirming, and Hope is correctable.
- **Boundary.** Unchanged: both events are confirmed by the player, only the character's own Hope moves, and Luckbringer's Hope for the rest of the party stays as official text.
- **Guards.** A test fails if the lifecycle code contains a card or feature ID. The exception reason `lifecycle-code` is removed from `resources/cards/rest-window-exceptions.json`; Luckbringer was its only entry and becomes a declaration.
- **Stored characters.** Luckbringer's use is a new state on a shipped card. `addMissingCardStates` adds it at its initial value on load; this is checked against a saved Halfling before the stage closes.

### 13. Card actions are not gated by what the Sheet cannot know (added 2026-11-19)

**What the owner found.** Resolve Strange Pattern is always disabled, under the text "I confirm the trigger occurred" and the reason "The card's activation condition is not met". The owner's ruling: this is a tabletop game; the GM may allow a use by narrative and the player may roll physical dice. The Sheet must not block these mechanics, for rolls, attacks, or damage.

**Cause.** `executeCardAction` checks the action's trigger context and its trigger-reading conditions before applying anything, and the interface builds a trigger only for actions of kind `roll`, from a roll requested by a card. Weapon attacks, trait buttons, and the free roller never produce that link.

**Inventory (card definitions scanned on 2026-11-19): 49 actions declare a non-manual trigger; all are affected.** No manual action, no feature activation, and no Companion action reads trigger or roll context.

| Group | Count | Today | Actions |
|---|---|---|---|
| A. Owned effect only (a cost, a gain, a mark, a stored die, a mode) | 17 | Never usable | Strange Patterns, Champion's Edge, Bone-Touched, Swift Step, Courage, Store Slayer Die, Hold Them Off, Set Ranger's Focus, Rogue's Dodge (end the bonus), Advance Unstoppable, Unstoppable's damage reduction, Valor-Touched, Grace-Touched, Iron Will, Revenge, Thrive in Chaos, Natural Evasion |
| B. Changes a roll, trigger is not `roll` | 10 | Never usable | End Focus to Reroll, Channel Raw Power, Endless Charisma, Arcana-Touched, Stealth Expertise, Nemesis, Elementalist (action and damage), Manipulate Magic, Adept |
| C. Changes a roll, trigger is `roll` | 20 | Usable only after a roll requested by a card | Prayer Dice (six), Volatile Magic, Combat Training, Unstoppable's damage bonus, Not Good Enough, Codex-Touched, Heart of a Poet (three), Ruthless Predator, Adrenaline, Double Magic Damage, Arcane Charge, Slayer Die on attack and on damage |
| D. Amount read from the trigger | 2 | Never usable | Sage-Touched (rolled trait's value), Splendor-Touched (Hit Points about to be marked) |

By trigger: 20 `roll`, 8 `dualityRoll`, 6 `damage`, 6 `attack`, 4 `incomingAttack`, 4 `traitRoll`, 1 `resourceChange`.

**Decision.**

- **The trigger describes, it does not gate.** `assertActionTrigger` stops rejecting a missing or different trigger. Conditions that read the trigger or a roll (`triggerTrait`, `dualityOutcome`, `rollOutcome`, `triggerDamageType`, `triggerRange`, `dualityDieMatchesState`, `completedRollTotal`, `damageMarks`) are not evaluated as gates, on the action, its alternatives, or its step mechanics. The declarations stay in the definitions: they document the rule and keep the catalog audit meaningful.
- **What still blocks** is state the Sheet owns: inactive card, resource bounds, a spent use, a missing selection or entered value, a Touched Loadout count, a mode or toggle of the feature, a resource restriction, the Beastform restriction. This follows "Resource operations are global runtime rules" and "Player Mark Ownership".
- **Roll changes (groups B and C).** With a linked roll of the declared kind, the step applies as today. With none, the step is skipped and reported as an instruction to the player (the existing external-instruction channel), and the owned cost, use, and state still apply. A linked roll of another kind counts as none.
- **Trigger amounts (group D), decided by the owner.** Splendor-Touched's substitution becomes a consumable: an editable once-per-Long-Rest use mark, applied by hand; the action marks the use and nothing else, and the trigger-amount mechanics leave its definition. Sage-Touched's doubled trait becomes a prepared roll: the player picks Agility or Instinct on the card, and the action marks the once-per-rest use and requests a Duality Roll at double that trait through the existing card roll request (the path spells use for a Spellcast Roll), which opens the dice interface with the roll ready. This is an approved exception to "Trait Rolls belong to the shared controls": the doubled roll is not the ordinary Trait Roll, and preparing it from the card keeps the Sheet's trait row untouched. Their passive benefits are already automatic and unchanged: +3 Severe threshold with four Splendor cards, and +2 Spellcast Rolls with four Sage cards while the Natural Environment toggle is on.
- **Interface.** "I confirm the trigger occurred" is removed in the three languages. The generic "activation condition is not met" is replaced by the specific owned reason; the two trigger messages ("Confirm the required triggering event and values", "This action requires a different pending roll") are no longer reachable from a card action and are removed with their error paths where nothing else uses them.
- **Main specs corrected.** Three shipped requirements mandated the blocking and are modified by this change: "Card actions are context-aware" and "Card UI does not fabricate trigger context" (character-card-sheet-ui), "Runtime executes declared card operations atomically" and "Dice results require explicit feature confirmation" (character-card-feature-runtime), and the two Touched requirements on trigger context. The project rules in `AGENTS.md` already said this ("do not enforce a contextual prerequisite the sheet cannot authoritatively know"); the specs and the code had drifted from them.

**Second sweep of the specs (2026-11-19).** Beyond the six requirements first corrected, a full read of the main specs found twenty more that mandated a confirmed or recorded event, or that fixed the old Sage-Touched and Splendor-Touched behaviour. They are modified in this change: two in `character-card-feature-runtime`, three in `class-card-features`, two in `foundation-subclass-card-features`, one in `mastery-subclass-card-features`, one in `card-mechanics-regression-qa`, three in `character-card-sheet-ui`, five in `touched-card-actions`, three in `domain-card-features`. One requirement added by `character-sheet-revamp` ("a trigger confirmation SHALL open the inspector") was corrected in that change. About thirty further passages use "after the player confirms", "qualifying", or "linked roll" in a way that reads either way; rather than rewrite each, the new requirement states that it governs them: invoking the action is the confirmation and a linked roll is optional. `resources/cards/README.md` repeats the old wording in two places and is corrected in stage 7.

**Prayer Dice simplified (owner, 2026-11-20).** The Seraph card showed eight actions (five roll kinds, incoming damage, Hope, ally), each with four alternatives. The owner compared it with Demiplane, which shows only the dice, and ruled it too complex. The feature keeps its stored dice (rolled at session start, cleared at session end, removed when spent, correctable) and declares no action; the player applies the value by hand. This removes six of the triggered actions: 41 remain.

**Not in this stage.** Linking weapon attacks, trait buttons, and free rolls to card actions so that group C applies its change inside the roller. Without the link the player adds the bonus by hand, which is the accepted table behaviour.

**Tests that assert the old behaviour and change with it:** `components/character-cards-panel.actions.test.tsx` (Advance Unstoppable disabled with both texts); in `lib/card-runtime-actions.test.ts` the Codex-Touched wrong-roll case and the Valor-Touched marks case; in `lib/card-runtime-features.test.ts` the Unstoppable confirmation case and "requires the correct Fear trigger for Courage".

## Risks / Trade-offs

- **The audit finds real rules defects in shipped cards** → Each correction is a small declared change with its SRD citation and a regression test; doubtful ones wait for the owner in the decisions document.
- **A typed amount can be wrong** → The field is bounded to 1 through 4 + Tier, the summary states the effect before confirming, and every mark stays correctable from the vitals.
- **Free card moves without a rest** → Unchanged from today; accepted.
- **Removing "Arrange for rest" breaks habits and tests** → The same function is one tap inside the rest view; tests that toggled planning are updated to open the module.
- **The preview runs the lifecycle on every change of the form** → It is a pure function over one character's cards; measured cost is checked in stage 2 and memoized on the inputs if needed.
- **Session start rolls stored dice in code (Prayer Dice)** → Unchanged here; the preview states that dice will be rolled, not their values.
- **Two changes open on the same Sheet** → This change touches the Rest control, the container, and the Companion panel only, and lands after the revamp's stages.

## Migration Plan

No stored data changes in stages 1 to 5. Stage 6 adds one state to the Halfling card, filled in on load by the existing upgrade. Each stage is revertible on its own: stage 1 touches card definitions and a test, stage 2 adds a module and one Companion behaviour, stages 3 and 4 swap the control.

## Open Questions

- Does Demiplane keep an unavailable Companion out after a Short Rest's Clear Stress? The SRD text reads that way and is followed here; a check in Demiplane would only confirm the adjudication.

## Decided by the owner on 2026-11-18

- **The downtime amount is typed by hand.** A roll from the dice interface is never copied into the field.
- **Names of the downtime moves** in Spanish and Brazilian Portuguese, now in the localization glossary: `Atender heridas`, `Limpiar Estrés`, `Reparar armadura`, `Prepararse`, `Atender todas las heridas`, `Limpiar todo el Estrés`, `Reparar toda la armadura`, `Trabajar en un proyecto`; `Tratar ferimentos`, `Limpar Estresse`, `Reparar armadura`, `Preparar-se`, `Tratar todos os ferimentos`, `Limpar todo o Estresse`, `Reparar toda a armadura`, `Trabalhar em um projeto`.
- **The same function may be reached from both sides.** The Companion tab keeps an entry in its Stress block that opens the rest module; it performs nothing by itself, so the two entries cannot behave differently. This is the author's reading of "an activation from both sides, as long as it does the same thing"; the owner's example was Demiplane's Creature Comfort, which already lives on the Companion tab as a per-rest training and is unchanged.
- **Move rows:** four at most, confirmed.
- **Rolling from the module.** The dice panel is drawn above floating dialogs while it is open, so 1d4 + Tier can be rolled without closing the module.
- **Extra moves add themselves.** As in Demiplane, turning on the Elf's trance adds the extra move to the rest; the manual "Add a move" stays.
- **Midnight-Touched, option A:** an editable per-rest use and a "Gain 1 Hope" action available at 0 Hope; the Sheet does not touch the GM's Fear.
- **Companion and Stress.** The player's availability control on the Companion tab decides whether the Companion is in the scene. A downtime Stress clear lowers the Companion's Stress in either case and never changes that control; only the Long Rest and the player do.

## Decided by the owner on 2026-11-19

- **Slayer and Luckbringer leave the lifecycle code.** Each becomes a declared action that the card offers on demand and that the session event also runs.
- **Luckbringer gets an editable per-session use** so the button and Start session do not both apply it; the remaining case (button, then Start session in the same real session) is accepted.
- **The Sheet does not validate what it cannot know.** A card action is never blocked by a roll, an attack, damage, or a narrative precondition; the "trigger confirmed" text and the "activation condition is not met" block are removed. Only player-owned state can make an action unavailable.
- **Owned requirements still block, with a specific reason:** a cost that cannot be paid, a Touched Loadout count, a mode that is off.
- **Linking weapon attacks and free rolls to card actions is out of this stage.**
- **Splendor-Touched's substitution is a consumable applied by hand**, once per Long Rest. **Sage-Touched's doubled trait prepares a roll from the card**: pick Agility or Instinct, and the dice interface opens with the roll ready at double the trait. Their passive benefits stay automatic.
- **`AGENTS.md` carries the principle**: never block a card action on context the Sheet cannot know; only owned state blocks; roll changes without a linked roll are reported; consumable uses; the Sage-Touched exception.
