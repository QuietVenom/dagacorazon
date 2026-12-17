## Context

The State module shows the thresholds bar (Minor | Major threshold | Major | Severe threshold | Severe) and, under or beside it, the Hit Point, Stress, and Armor Slot marks with their `−/+` controls. Every mark change goes through `applyPlayerResourceChange` (`lib/player-resource.ts`), which enforces the resolved bounds, and then through the Sheet's change path, where the mark events run (Reinforced turns on with the last Armor Slot; the last Hit Point ends a Beastform).

The rules, from the SRD (`core-mechanics/combat-and-attacking.md`):

- Below the Major threshold: mark 1 Hit Point. At or above Major and below Severe: 2. At or above Severe: 3. Damage reduced to 0 or less: none.
- Resistance halves the damage before it is compared with the thresholds, and is applied before any other reduction.
- Marking an Armor Slot reduces the severity by one threshold.
- Numbers round up.

`AGENTS.md` says the Sheet holds the marks, never the damage behind them, and that no declaration names the severity of a hit. The calculator keeps both: it computes and forgets.

Demiplane's calculator, which the owner showed, was the reference for behaviour: 27 damage against 16 and 31 gives Major, 2 Hit Points; with resistance 14, Minor, 1; with an Armor Slot one step less; with both, no damage.

## Goals / Non-Goals

**Goals:**
- One number in, the marks out, applied in one press.
- Written to the ten rules of `dagacorazon-code-architecture`.

**Non-Goals:**
- Knowing the damage type, or reading the character's resistances to decide for the player.
- Storing the hit, its severity, or a history.
- Ending a mode or a form because of the severity (Elemental Incarnation, a Fragile Beastform): that stays the player's.
- Stress, Hope, or conditions.
- The optional Massive Damage rule (4 Hit Points at twice the Severe threshold), immunity, direct damage, and features that mark more than one Armor Slot against one hit. The player handles those with the switches or the `−/+` controls.

## Decisions

**1. The rule is one pure function (rules 1, 6).**
`lib/damage-calculator.ts`:

```
type DamageSeverity = "none" | "minor" | "major" | "severe"

type DamageInput = {
  damage: number
  resistance: boolean
  armorSlot: boolean
  thresholds: { major: number; severe: number }
}

type DamageOutcome = {
  damageAfterResistance: number
  severity: DamageSeverity      // after the Armor Slot
  hitPoints: 0 | 1 | 2 | 3
  armorSlots: 0 | 1
}

damageOutcome(input): DamageOutcome
```

The order is the SRD's: halve for resistance, rounding up; compare with the thresholds; step down once for the Armor Slot. The severities are one ordered list and the Hit Points of each are one table, so the function has no branch per severity (rule 3). An Armor Slot is marked only when there is damage to reduce: with no damage, `armorSlots` is 0 even with the switch on.

**2. Apply is the Sheet's own mark path, once (rule 4).**
`applyDamageOutcome(character, outcome, stats)` in the same file returns the next character by calling `applyPlayerResourceChange` for the Armor Slot and then for the Hit Points. The Sheet sends the result through the same change path as a `−/+` press, so the mark events run and no second writer of marks exists. The two marks are one change: both apply or neither does.

**3. Bounds come from the state the Sheet holds.**
- No free Armor Slot: the Armor Slot switch is dimmed, still pressable, and says why, as the design skill's rule for an unavailable action asks.
- Fewer free Hit Points than the outcome asks: Apply marks the ones that are free, which marks the last one, and the result says how many were marked. The bound is the resolved maximum; nothing is marked past it, and the rest is lost. An owner decision of 2026-12-17.
- With no free Hit Point and no Armor Slot to mark, Apply is unavailable and says why.

**4. Nothing is stored (rule 10).**
The number and the two switches are the module's own state and are gone when it closes. The character record gains no field.

**5. The module.**
A `FloatingModule` titled "Calculate damage", opened from the button, focus returned to it on close:
- A numeric field for the damage (whole numbers, 0 or more; 16 px on a touch screen so the phone does not zoom).
- Two switches with the track the cards use: "Resistance" and "Mark an Armor Slot".
- A result block that updates as the player types: the damage after resistance (only while resistance is on), the threshold reached, and the marks ("Mark 2 Hit Points", "Mark 1 Armor Slot", or "No damage"). It shows the thresholds it compares with, so the player sees where the answer comes from.
- "Apply" and "Clear". Apply closes the module and a toast says what was marked. With an empty field Apply is unavailable.

**6. The button lives in the thresholds bar.**
The calculator is about the thresholds, so its button is the last cell of that bar in both layouts: an icon button with an accessible name, 44 px on touch. The bands give up the width. This keeps one row and adds no new row above Hit Points. The implementation measures the bar at 320, 390, 768, 1024, and 1440 px in the three languages and confirms that no band label is cut; if one is, the fallback is a small button in the Hit Points row, and that is reported before it is built.

**7. Names (rule 7).**
The words are the SRD's: damage, resistance, Armor Slot, Hit Points, Minor, Major, Severe, damage thresholds. Texts in English, Spanish, and Brazilian Portuguese come from the localization glossary.

**8. The boundary rule is written down.**
`AGENTS.md` gains one bullet under the Character Card Automation Boundary: the damage calculator turns a number the player enters into marks, applies them only on Apply, stores nothing about the hit, never reads a damage type or a resistance, and never ends a mode or a form.

## Risks / Trade-offs

- [The player forgets a resistance the character has] → The switch is the player's, by the owner's decision. The Sheet does not preselect it.
- [Reinforced raises the thresholds when the last Armor Slot is marked] → The outcome is computed with the thresholds shown when the player applies, which is what the rule says for that hit; the bar shows the new thresholds afterwards.
- [A press on Apply by mistake] → The marks are corrected with their `−/+` controls, as any mark.

## Owner Decisions

- When the outcome asks for more Hit Points than are free, Apply marks the free ones and the rest is lost (2026-12-17).

## Found while building

- The button is the last cell of the thresholds bar in both layouts; the fallback was not needed. On the phone bar the band labels fit from 320 px. On the desktop bar the bands became too narrow for the note under each label, so the plates went from 46 to 40 px, the calculator cell is 28 px, and the bar's gaps and band padding are 2 px. Measured in the three languages: every label and note is on one line; the Portuguese note "Marque 2 PV" fits exactly.
- `FloatingModule` gained `initialFocusRef`, passed to the dialog it wraps, so the damage field has the focus when the calculator opens.
- The mark events run in the character container on every change of the character, so the calculator reaches them by sending its result through the Sheet's `onCharacterChange`, as a `−/+` press does.
