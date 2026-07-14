## ADDED Requirements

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
