## Context

The Ancestry card instance carries `shapeshifterFeature?: MixedAncestryFeatureSource | null`:

| Value | Today | After this change |
|---|---|---|
| `undefined` | Shapeshifter not owned | unchanged |
| `null` | Shapeshifter owned, choice **pending**; no Ancestry feature is effective | Shapeshifter owned, **original form**; birth Ancestry resolves normally |
| `{definitionId, featureId}` | the only effective Ancestry feature, permanently | **assumed form**; birth Ancestry suspended until the player returns |

`resolveEffectiveCardFeatures` returns only the selected feature when a value is set and nothing when it is `null`. `reconcileCharacterCardInstanceState` rebuilds `states` from the effective features only, so assuming a form discards the birth features' marks. Assessment adds a pending `creation.shapeshifterFeature` node, and the Builder's Heritage section and the Sheet's Shapeshifter card each have their own select for the form.

SRD 2.0 text: *Change Shape* — "During a rest, you can use a downtime move to swap your current ancestry with another." *Only Skin Deep* — "You gain the benefit of only one of your chosen ancestry's features, which you select when you choose the ancestry."

## Goals / Non-Goals

**Goals:**
- A Shapeshifter is complete in the Builder without choosing a form.
- Original form gives the full birth Ancestry; an assumed form suspends it and applies exactly one chosen feature.
- One floating Change Shape module on the Sheet to assume, change, or leave a form, with full feature text before confirming.
- Existing records and exported JSON keep loading with no rewrite.

**Non-Goals:**
- Enforcing that the change happens only during a rest, or consuming a downtime move.
- Changing how the other five Transformations behave (Werewolf already has its own mode; the rest are persistent conditions).
- Remembering a "last assumed form" while in original form.
- Translating Ancestry rules text; the existing English fallback stays.

## Decisions

### 1. Reinterpret `null` instead of adding a field or a toggle
`null` becomes "original form" and resolves the birth Ancestry normally. The assumed form is the existing source value. No new field, no schema bump, and JSON exported before and after the change is mutually readable.

Alternatives considered:
- *Boolean `active` plus a remembered form.* Matches the generic mode toggle, but adds a second value that can disagree with the first, needs a schema bump, and the only gain is re-assuming the previous form in one click. Rejected for now.
- *Rename the field to something like `assumedForm`.* Clearer name, but costs a schema version, an upgrade step, and portability changes for no behavior gain.

### 2. Original form applies the whole birth Ancestry
Only Skin Deep limits "your chosen ancestry", i.e. the one picked through Change Shape. The birth Ancestry is not chosen through that feature, so in original form both of its features apply (project adjudication, as requested by the user).

### 3. Suspended marks are preserved
While a form is assumed, `states` keeps the birth features' entries alongside the assumed feature's. Only the assumed feature's state is exposed to actions, lifecycle transitions, and projection; the birth entries are inert and return unchanged with the original form. Leaving a form drops that form's state. This prevents shape changes from silently refreshing limited uses and respects Player Mark Ownership. Validation accepts state keys for the birth features plus the assumed feature. If the assumed feature belongs to the birth Ancestry itself the key is shared, so the mark simply carries over.

### 4. Change Shape is always available, with the rule shown
The SRD window (downtime move during a rest) stays as visible text inside the module. The sheet does not gate it on a rest, because it cannot know whether the downtime move was spent and the player needs a correction path for a misclick. This keeps the current behavior ("corrections remain available here").

### 5. One Sheet-owned floating module
A new component under `components/character-cards/` built on the existing `FloatingDialog`: Ancestry list on one side; the selected Ancestry's features with full rules text and a single-choice control on the other; "Assume this form" confirms atomically; "Return to original form" is offered only while a form is assumed; Cancel/Escape changes nothing and focus returns to the trigger. On narrow viewports the two panes stack. The inline select on the card and the Builder panel are deleted, along with their copy keys.

The Shapeshifter card shows a status line: "Original form: {birth Ancestry}" or "Assumed form: {Ancestry} · {feature}". The birth Ancestry card keeps showing its features, each marked as suspended while a form is assumed (rewording the current "Suppressed by Only Skin Deep" note).

### 6. Identity keeps the birth Ancestry visible
The Sheet header and Builder summary show the birth Ancestry as the character's Heritage; while a form is assumed the Sheet adds the assumed Ancestry beside it rather than replacing it. The Builder never shows the assumed form as the Ancestry choice.

### 7. Commands
- `selectShapeshifterFeature(record, source)` stays as the "assume/change form" command.
- New `returnToOriginalForm(record)` sets the value back to `null`.
- Replacing the birth Ancestry or selecting Shapeshifter sets `null` (original form), as today. Removing Shapeshifter deletes the field and drops any assumed-form state.
- Assessment stops emitting `creation.shapeshifterFeature`.

## Risks / Trade-offs

- [Existing Shapeshifters with a saved form stay in that form, even though the Builder forced the choice] → The Sheet shows the form status prominently and "Return to original form" is one click. Resetting them instead would silently discard a deliberate pick.
- [Existing Shapeshifters that were pending suddenly gain both birth features] → That is the intended correction; no action required from the player.
- [Extra inert state keys on the Ancestry instance could confuse lifecycle or refresh code] → All consumers go through the effective-feature resolver; add a regression test that a rest does not touch suspended marks.
- [The same state key shared when the assumed feature belongs to the birth Ancestry] → Intentional carry-over; covered by a test.
- [SRD reading of original form is an adjudication] → Recorded in Decision 2; the official text stays visible on the card.

## Migration Plan

No schema version change and no upgrade function. Behavior changes on load:

1. `shapeshifterFeature: null` → original form; the pending Builder node disappears.
2. `shapeshifterFeature: {…}` → assumed form, unchanged. States for the birth features are not in the record; validation tolerates their absence while a form is assumed, and reconciliation recreates them at their initial values when the form changes or the original form resumes.
3. Characters without Shapeshifter are untouched.

Rollback is a code revert; records written by the new code remain valid for the old code except for the extra suspended state keys, which the old validator would reject while a form is assumed. Acceptable for a local-first app with no shared backend.

## Open Questions

- Should the module list the birth Ancestry as a selectable form (one feature only)? Proposed: yes, list every canonical Ancestry and keep "Return to original form" as the separate, clearly better path.
