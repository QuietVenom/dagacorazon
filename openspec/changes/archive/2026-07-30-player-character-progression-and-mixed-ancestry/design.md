## Context

`PlayerCharacterRecord` already provides a partial, versioned source of truth for
initial creation and a current-choice progression ledger for Levels 2–10. The
reference-data catalog already declares Tier achievements, Advancement slot
costs, Domain access, and ancestry feature positions. What is missing is the
authoring surface and the canonical transactions that make those declarations
usable.

The product is a tabletop aid and a build workspace. Players may create an
advanced character out of order, revise an earlier Level after later Levels have
content, and repeatedly change a build. The application must permit that
correction without allowing a newly confirmed choice to bypass the SRD's hard
Level, Tier, Advancement-budget, sequence, Domain, or acquisition rules. The
ledger therefore records the current legal allocation of choices to Levels, not
an audit log of every prior click.

Mixed Ancestry also crosses boundaries that ordinary card instances currently
assume are one-to-one: one instance resolves one definition and all of its
features. A Mixed Ancestry must instead behave and render as one always-active
owned card while resolving only one canonical `top` feature and one canonical
`bottom` feature from two source definitions.

## Goals / Non-Goals

**Goals**

- Let the player edit every current progression choice for every attained Level
  in any order and as often as desired.
- Enforce the SRD's hard progression and Mixed Ancestry constraints when a new
  selection is confirmed.
- Derive accessible pending and invalid guidance without persisted completion
  flags, counters, or disabled navigation.
- Materialize the current ownership and Loadout/Vault result of Experience,
  Subclass, and Domain Card choices through atomic, reversible transactions.
- Project all implemented Advancement effects from provenance rather than
  persisted totals.
- Represent Mixed Ancestry as one composed instance whose selected source
  features retain canonical provenance and mutable state.
- Keep Character Builder and Character Sheet available for partial records and
  for downstream conflicts caused by later dependency corrections.

**Non-Goals**

- Persist an edit history, milestone chronology, undo stack, or immutable
  historical snapshot of a build.
- Enforce table authority, require GM approval, or lock a completed Level against
  later correction.
- Implement detailed Multiclass Class, Domain, Foundation, and spell-source
  authoring; that remains in `player-character-multiclass`.
- Implement Inventory, Gold, campaign ownership, authentication, database
  synchronization, or the final Character Sheet regression initiative.
- Copy official ancestry names, text, or mechanics into character JSON.

## Decisions

### 1. The ledger remains a freely editable current-choice model

Each attained Level keeps its existing canonical slots: the applicable Tier
Experience, up to two Advancement-slot costs, and one normal Domain Card
acquisition. A command addresses one exact slot or subchoice and replaces,
clears, or corrects its current value. No Level becomes closed when its derived
status reaches complete.

Selectors expose only choices legal for the exact slot's Level, Tier, available
marks, Class Domains, Multiclass Domain, and current subclass sequence. Commands
re-evaluate those rules authoritatively at confirmation time and reject a stale
or illegal request atomically without changing the record. This validation does
not close a completed Level: the player can clear or replace its choices with
other currently legal choices at any time.

Changing an earlier choice never deletes or rewrites later choices. A later
choice that becomes ineligible remains assigned to its Level and remains
visible for correction, but it does not count as a valid Advancement or
acquisition until corrected. This exceptional preservation supports safe
dependency editing; it is not a path for directly selecting an illegal value.
This separates:

- **structural validity**, required to store and execute safe canonical data;
- **rules validity**, guidance derived from the SRD and the selection's ledger
  Level; and
- **mechanical availability**, the subset of resolved values the current Sheet
  can project.

Changing the character's current Level is the one operation that changes which
ledger Levels are attained. Raising it creates empty entries. Lowering it would
remove entries above the new Level, so the Builder must show the affected
choices and require an explicit destructive confirmation; it must never
silently truncate them.

### 2. Progress and legality are pure derived views

The progression evaluator remains the authority for:

- Tier 1 at Level 1, Tier 2 at Levels 2–4, Tier 3 at Levels 5–7, and
  Tier 4 at Levels 8–10;
- Tier achievements at Levels 2, 5, and 8;
- an Advancement budget of exactly two points to complete each Level and never
  more than two points in a partial Level;
- the minimum Tier, per-Tier mark limit, and slot cost of each Advancement;
- one normal Domain Card choice per Level;
- Trait marks within the applicable Tier;
- Proficiency, thresholds, capacities, Evasion, Traits, Experiences, and
  subclass sequencing;
- Domain and card-Level eligibility at the exact acquisition Level; and
- stable `complete`, `pending`, and `invalid` requirement nodes and counts.

No command stores `complete`, `invalid`, `0/3`, `5/7`, or a general
`incomplete` flag.

The declarative Advancement rules are:

- Traits, Hit Points, Stress, Experiences, additional Domain Card, and Evasion
  are available beginning in Tier 2 and retain their per-Tier mark limits.
- A Trait Advancement costs one point, chooses two different currently unmarked
  Traits, adds `+1` to each, and marks both until the next Tier achievement
  clears Trait marks at Level 5 or 8.
- A Hit Point, Stress, additional Domain Card, or Evasion Advancement costs one
  point and consumes one available per-Tier mark for that option.
- An Experience Advancement costs one point, chooses two different existing
  Experiences, adds `+1` to each, and consumes its available per-Tier mark.
- A Subclass Advancement begins in Tier 3, costs one point, and takes exactly
  the next card: Specialization after Foundation, then Mastery after
  Specialization.
- Proficiency begins in Tier 3, costs both Advancement points of that Level, and
  consumes its single available per-Tier mark.
- Multiclass begins at Level 5, costs both Advancement points of that Level, and
  can be selected only once per character.
- Subclass Advancement and Multiclass are mutually exclusive in the same Tier.
  Choosing Multiclass also makes every other Tier's Multiclass option
  unavailable.
- Every Level after Level 1 automatically increases all damage thresholds by
  one, independently of the Advancement budget.

### 3. Slot provenance owns replacement behavior

Every materialized Experience, Subclass, or Domain Card instance is referenced
from the exact creation, Tier, Advancement, or normal Domain slot that acquired
it. Reconfirming the same definition reuses the instance and mutable state.
Replacing or clearing a slot removes its previous instance only when no other
canonical selection references it.

A progression Domain Card correction is free and does not invoke Recall:

- a replacement inherits the outgoing card's current Loadout/Vault placement
  when that location is permitted;
- a first-time acquisition can be placed in Vault or Loadout;
- placing into a full Loadout may atomically send one eligible current card to
  the Vault; and
- unrelated ownership, placement, and mutable state are preserved.

All rule checks use the acquisition slot's Level. A normal per-Level acquisition
and an additional-Domain Advancement accept only a card at or below that Level
from a primary Class Domain. After Multiclass is validly acquired, either kind
of acquisition may instead use the chosen Multiclass Domain at or below half
that acquisition Level rounded up. A direct request outside those limits is
rejected atomically. The normal per-Level acquisition can also replace a
previously acquired Domain Card with another legal card of the same Level or
lower through the same correction transaction.

### 4. Advancement projection uses canonical selections

The projection layer derives every implemented Advancement contribution:

- selected Traits receive their valid Tier-scoped increments;
- Hit Point and Stress choices increase their capacities;
- selected Experiences receive `+1`;
- Evasion and Proficiency choices contribute their increments;
- additional Domain Card choices materialize ownership through their
  Advancement slots; and
- Specialization/Mastery choices materialize their canonical always-active
  instances.

Multiclass remains a known two-slot Advancement kind. The progression UI shows
that the option exists and preserves any already stored canonical selection,
but detailed creation or correction of its Class, Domain, and Foundation
subchoices is deferred rather than approximated.

Acquired Foundation Cards remain the only source of Spellcast traits. No
Foundation order, selected default, or global preferred trait is persisted. A
Spellcast Roll resolves its available sources at invocation time:

- zero sources returns missing Spellcast context and never invents a Trait;
- one source uses that source directly and displays its provenance;
- multiple sources open one contextual selector in the shared dice interface;
- the source with the highest resolved Trait value is preselected as the
  player-favorable recommendation;
- the player may choose another source before confirming that roll;
- if the highest value is tied, no Foundation receives silent precedence and
  the player must choose one of the tied sources; and
- the confirmed roll records its selected Foundation and Trait provenance, then
  discards the transient selection.

The spell card continues to expose only its sourced Spellcast Roll action. It
does not gain a toggle or duplicate source selector. On desktop the shared
selector may use the existing dice popover or tray; on mobile it may use the
equivalent accessible bottom sheet. The next Spellcast Roll resolves current
sources and recommends again. Reviewed non-roll references to “your Spellcast
trait” continue to resolve the highest value directly without opening this
selector.

### 5. Mixed Ancestry is a composed canonical card instance

The record advances to a representation in which the creation ancestry choice
references one always-active instance. An ordinary ancestry instance retains a
single `definitionId`. A Mixed Ancestry instance adds canonical composition
provenance:

```ts
type MixedAncestryComposition = {
  kind: "mixedAncestry";
  top: {
    definitionId: CardDefinitionId;
    featureId: CardFeatureId;
  };
  bottom: {
    definitionId: CardDefinitionId;
    featureId: CardFeatureId;
  };
};
```

The feature IDs must resolve to the declared `top` and `bottom` features of the
referenced ancestry definitions. The two definitions must differ. A same-source
confirmation is rejected atomically while the prior valid Single or Mixed
Ancestry remains unchanged.

The creation choice also stores a bounded player-authored Mixed Ancestry name.
It may be empty; presentation then uses a localized generic fallback. The name
does not affect mechanics and is never parsed as a definition.

A shared composed-feature resolver becomes the only runtime path for enumerating
an instance's effective features. It returns canonical source provenance and
only the selected top and bottom features for Mixed Ancestry. Actions, state
initialization, action lookup, modifiers, attack profiles, lifecycle behavior,
active-feature presentation, and feature-specific eligibility checks all consume
that resolver. No fake catalog definition and no copied official text are
persisted.

### 6. Builder and Sheet share one non-blocking flow

The existing character-specific Builder route adds a Level Up section with a
URL-addressable selected Level. It lists Levels 2 through the current Level,
uses derived counts, and allows direct navigation to any available slot without
requiring earlier completion. Search, expanded panels, and selected navigation
remain UI state.

The Heritage section offers Single and Mixed modes. Mixed mode selects a top
source, a bottom source, and an optional custom name. Both source cards can be
inspected before confirmation. The resulting Sheet presents one ancestry card,
labels both source ancestries and positions, and renders the two resolved
canonical features with normal runtime controls.

The Sheet link remains available throughout. It exposes any downstream rule
conflicts caused by dependency corrections without redirecting the player to
the Builder.

### 7. Version 5 migration is atomic and recoverable

The canonical record and card-instance schema advance from version 4 to version
5. A valid version-4 record with an ordinary ancestry migrates without changing
its instance identity or mutable state. A valid version-4 deferred Mixed
Ancestry selection can be converted deterministically into one version-5
composed always-active instance after resolving its top and bottom feature IDs.

Collection migration commits only when every record validates or migrates.
Malformed composition, unknown sources, ambiguous feature positions, and
unsupported future versions preserve the original raw payload and return a
typed recovery error. Export contains source IDs, player-authored identity, and
mutable state only.

## Risks / Trade-offs

- **Free correction can invalidate many later choices.** The evaluator keeps
  those choices in place and groups the resulting issues by Level; it never
  performs cascading deletion.
- **Hard validation can make multi-step corrections awkward.** Commands support
  clearing and atomic replacement, and selectors explain why an option is
  unavailable without closing any Level.
- **Mixed instances touch many runtime paths.** A single resolver plus
  reachability tests prevents separate action, modifier, lifecycle, and UI
  implementations from drifting.
- **Lowering Level can be destructive.** An explicit summary and confirmation is
  required because the current-choice ledger intentionally contains only
  attained Levels.
- **Rule-aware selectors depend on current derived context.** Confirmation
  repeats validation so stale UI state cannot commit an illegal choice.

## Migration Plan

1. Add version-5 record and composed-instance types, structural validation, and
   pure version-4 migration.
2. Centralize effective feature resolution and migrate runtime consumers before
   enabling Mixed Ancestry authoring.
3. Add progression and Mixed Ancestry commands with atomic ownership and
   placement transactions.
4. Extend projection and assessment, including Experience increments and
   corrected subclass sequencing.
5. Add Level Up and Mixed Ancestry Builder UI, Sheet presentation, localization,
   and accessible responsive states.
6. Convert the canonical reference character to version 5 and update tests and
   JSON round trips.
7. Mark both README TODOs complete only after all verification passes.

Rollback restores the previous application code and version-4 reference data.
Already persisted version-5 records must be preserved for recovery rather than
silently down-converted.

## Open Questions

None blocking. Detailed Multiclass authoring remains intentionally assigned to
`player-character-multiclass`.
