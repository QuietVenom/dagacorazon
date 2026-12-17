## MODIFIED Requirements

### Requirement: Mixed Ancestry resolves only selected source features
The card runtime SHALL enumerate a Mixed Ancestry through the shared effective-feature resolver and SHALL include only the selected canonical top and bottom features with their source provenance. Action lookup, state initialization and validation, modifiers, declared rolls, lifecycle transitions, feature eligibility, and active-feature projection SHALL consume that same resolved feature set.

#### Scenario: Source ancestries each define two features
- **WHEN** a Mixed Ancestry selects one positioned feature from each source
- **THEN** runtime exposes exactly those two features and does not activate the unselected feature from either source

#### Scenario: Selected feature owns mutable state
- **WHEN** a selected source feature declares correctable usage or token state
- **THEN** that state is initialized, persisted, validated, and refreshed through the same runtime behavior as the original canonical feature

### Requirement: Shapeshifter limits effective ancestry features to one
While a Shapeshifter is in original form, the recorded single or Mixed Heritage SHALL resolve through its ordinary feature resolution with every feature effective. While a Shapeshifter has an assumed form, the shared effective-feature resolver SHALL expose only the one confirmed feature of the assumed canonical Ancestry to action lookup, mutable state, deterministic modifiers, declared rolls, lifecycle transitions, and sheet projection, including when the recorded Heritage is Mixed Ancestry. The original single or Mixed Heritage SHALL remain recorded, and the player-owned state of its suspended features SHALL be preserved unchanged, excluded from actions and lifecycle transitions, and restored when the original form resumes. Replacing the recorded Heritage SHALL return the character to original form. Removing Shapeshifter SHALL restore the original Heritage's ordinary feature resolution and discard assumed-form state. The app SHALL NOT silently assume a form, activate two assumed features, or select a feature by array position.

#### Scenario: Shapeshifter with Mixed Ancestry in original form
- **WHEN** a Shapeshifter with Dwarf/Elf Mixed Ancestry has not assumed a form
- **THEN** runtime projects the Mixed top and bottom features with their original source provenance

#### Scenario: Shapeshifter with Mixed Ancestry
- **WHEN** a Shapeshifter chooses the Mixed Ancestry's bottom feature
- **THEN** runtime projects only that feature, keeps its original source provenance, and does not project the Mixed top feature

#### Scenario: Shapeshifter changes into an unrelated Ancestry
- **WHEN** a character with Dwarf/Elf Mixed Ancestry confirms Orc and its Tusks feature as the assumed form
- **THEN** the sheet shows only Tusks as effective Ancestry benefit, while the original Dwarf/Elf composition remains recorded and shown as suspended

#### Scenario: Suspended marks survive a shape change
- **WHEN** a birth Ancestry feature has a consumed use, the player assumes another form, a rest completes, and the player returns to the original form
- **THEN** the consumed use is still marked exactly as it was before the form was assumed

#### Scenario: Change Ancestry while Shapeshifter is owned
- **WHEN** the player replaces the recorded Ancestry
- **THEN** any assumed form is cleared and the replacement Ancestry applies in original form with all its features

#### Scenario: Remove Shapeshifter
- **WHEN** the player removes the Shapeshifter Transformation
- **THEN** the ordinary two-feature resolution of the existing Ancestry resumes without modifying its canonical composition
