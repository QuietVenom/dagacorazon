# Player Character Mixed Ancestry

## Purpose

Define canonical Mixed Ancestry composition, persistence, runtime resolution, presentation, and correction.
## Requirements
### Requirement: Mixed Ancestry uses two canonical positioned sources
The Builder SHALL allow the player to choose either one canonical Ancestry or a Mixed Ancestry composed from one canonical `top` feature source and one canonical `bottom` feature source. A confirmed Mixed Ancestry SHALL use two different ancestry definitions. A same-source confirmation SHALL be rejected atomically and SHALL preserve the prior valid ancestry choice.

#### Scenario: Compose two different ancestries
- **WHEN** the player selects the top source from Giant and the bottom source from Halfling
- **THEN** assessment recognizes a valid Mixed Ancestry with those exact canonical positions

#### Scenario: Select the same source twice
- **WHEN** the player selects one ancestry definition for both positions
- **THEN** confirmation is rejected, the distinct-source rule is explained, and the prior ancestry choice remains unchanged

### Requirement: Mixed Ancestry identity is optional player text
The Builder SHALL provide a bounded, editable player-authored name for a Mixed Ancestry. The name SHALL NOT be required for mechanical completion, parsed as rules content, or used as a canonical definition ID. An empty name SHALL render through a localized generic Mixed Ancestry fallback.

#### Scenario: Leave the Mixed Ancestry unnamed
- **WHEN** valid top and bottom sources are confirmed with an empty custom name
- **THEN** Heritage is mechanically complete and presentation uses the localized generic label

### Requirement: Mixed Ancestry persists one composed owned instance
A confirmed Mixed Ancestry SHALL materialize one always-active canonical card instance referenced by the creation ancestry slot. Its composition SHALL persist source definition and feature IDs for exactly one `top` feature and one `bottom` feature, plus mutable state belonging to those selected features. It SHALL NOT persist copied official names, rules text, mechanics, localized content, or fake catalog definitions.

#### Scenario: Save a composed ancestry
- **WHEN** a Mixed Ancestry is serialized
- **THEN** JSON contains one instance ID, always-active location, player-authored identity, source definition and feature IDs, and mutable state without copied source content

#### Scenario: Correct one source
- **WHEN** the player replaces only the bottom source
- **THEN** one composed ancestry remains owned, the top provenance remains unchanged, and obsolete bottom-only state is removed atomically

### Requirement: Mixed Ancestry resolves only selected source features
The card runtime SHALL enumerate a Mixed Ancestry through the shared effective-feature resolver and SHALL include only the selected canonical top and bottom features with their source provenance. Action lookup, state initialization and validation, modifiers, attack profiles, lifecycle transitions, feature eligibility, and active-feature projection SHALL consume that same resolved feature set.

#### Scenario: Source ancestries each define two features
- **WHEN** a Mixed Ancestry selects one positioned feature from each source
- **THEN** runtime exposes exactly those two features and does not activate the unselected feature from either source

#### Scenario: Selected feature owns mutable state
- **WHEN** a selected source feature declares correctable usage or token state
- **THEN** that state is initialized, persisted, validated, and refreshed through the same runtime behavior as the original canonical feature

### Requirement: Mixed Ancestry presents one card with source provenance
The Character Sheet SHALL render a Mixed Ancestry as one ancestry card with its player-authored or fallback identity, both source ancestries, their top or bottom positions, complete localized official feature text, and the standard controls for the two selected features. It SHALL NOT render both source cards as separately owned ancestries.

#### Scenario: View a Mixed Ancestry in another locale
- **WHEN** the same composed character is opened in Spanish or Brazilian Portuguese
- **THEN** the custom identity remains unchanged while both source names and selected feature content resolve in the current locale or English fallback

### Requirement: Single and Mixed Ancestry remain freely interchangeable
The player SHALL be able to change between Single and Mixed Ancestry or correct either Mixed source at any time. The replacement SHALL be atomic, SHALL preserve unrelated card ownership and state, and SHALL never require completion of another Builder section.

#### Scenario: Replace a Single Ancestry with Mixed Ancestry
- **WHEN** the player confirms two canonical Mixed sources
- **THEN** the previous slot-owned Ancestry instance is replaced by one composed always-active instance without affecting Community or Domain Cards

### Requirement: Mixed Ancestry previews positioned feature provenance
Before confirmation, the Builder SHALL show the selected top and bottom feature's full localized rule text, position, and source Ancestry. It SHALL keep the previously saved composition visibly distinct from an unconfirmed preview and SHALL continue rejecting identical source definitions.

#### Scenario: Preview a new bottom feature
- **WHEN** the player changes the unconfirmed bottom source while a Mixed Ancestry is already saved
- **THEN** the new bottom feature and source are previewed, the saved composition remains identified, and no record change occurs until confirmation

### Requirement: Shapeshifter limits effective ancestry features to one
While a Shapeshifter is in original form, the recorded single or Mixed Heritage SHALL resolve through its ordinary feature resolution with every feature effective. While a Shapeshifter has an assumed form, the shared effective-feature resolver SHALL expose only the one confirmed feature of the assumed canonical Ancestry to action lookup, mutable state, deterministic modifiers, attack profiles, lifecycle transitions, and sheet projection, including when the recorded Heritage is Mixed Ancestry. The original single or Mixed Heritage SHALL remain recorded, and the player-owned state of its suspended features SHALL be preserved unchanged, excluded from actions and lifecycle transitions, and restored when the original form resumes. Replacing the recorded Heritage SHALL return the character to original form. Removing Shapeshifter SHALL restore the original Heritage's ordinary feature resolution and discard assumed-form state. The app SHALL NOT silently assume a form, activate two assumed features, or select a feature by array position.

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

