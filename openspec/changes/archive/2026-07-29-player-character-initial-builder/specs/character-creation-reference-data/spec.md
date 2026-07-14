## ADDED Requirements

### Requirement: Equipment exposes stable canonical identifiers
Every Equipment definition available to character creation SHALL expose one stable canonical `definitionId` that is identical across English, Spanish, and Brazilian Portuguese resources. Character records and creation presets SHALL store only that identifier, while mechanical fields SHALL resolve from the canonical English SRD definition and visible names and descriptions SHALL resolve from the requested locale with English fallback.

#### Scenario: Open the same weapon in another language
- **WHEN** a character whose starting weapon references a canonical Equipment ID changes from English to Spanish
- **THEN** the Builder preserves the same ID and mechanics while presenting the Spanish content or English fallback

#### Scenario: Localized mechanics disagree
- **WHEN** a localized Equipment resource contains a mechanical value that differs from the English SRD definition with the same ID
- **THEN** character assessment and projection use the English mechanical value and report the catalog discrepancy during validation

### Requirement: Starting Equipment rules are declarative
The creation reference catalog SHALL declare which Equipment definitions are legal Tier 1 primary weapons, secondary weapons, Armor, and starting potions together with their burden and slot constraints. A valid weapon selection SHALL contain either one eligible two-handed primary weapon with no secondary weapon or one eligible one-handed primary weapon and one eligible one-handed secondary weapon. It SHALL also contain one eligible Tier 1 Armor definition and exactly one of the Minor Health Potion or Minor Stamina Potion definitions.

#### Scenario: Two-handed primary has no secondary
- **WHEN** the creation selection contains an eligible Tier 1 two-handed primary weapon, no secondary weapon, one Tier 1 Armor, and one allowed starting potion
- **THEN** Equipment assessment treats the weapon configuration as complete

#### Scenario: One-handed primary has no secondary
- **WHEN** the creation selection contains an eligible Tier 1 one-handed primary weapon but no secondary weapon
- **THEN** Equipment assessment reports the secondary weapon as pending

#### Scenario: Advanced character chooses starting Equipment
- **WHEN** a character whose target Level is 6 selects starting Equipment
- **THEN** the initial selection is still validated against the Tier 1 creation catalog

### Requirement: Class Items are structured localized choices
The creation reference catalog SHALL provide exactly two canonical Class Item option IDs for every primary Class and SHALL resolve their visible labels by locale. A selected Class Item SHALL reference one option belonging to the currently selected primary Class; the canonical record SHALL NOT persist the localized label or parse an unstructured `or` phrase at runtime.

#### Scenario: Druid selects the complete pendant option
- **WHEN** a Druid selects the canonical option for the strange pendant found in the dirt
- **THEN** the full localized option is stored by ID without truncating its source text

#### Scenario: Class changes after choosing an item
- **WHEN** a character changes from Druid to Bard while retaining a Druid Class Item option
- **THEN** the record remains loadable and assessment marks the Class Item selection invalid until corrected

### Requirement: Class presets are optional atomic suggestions
Each Class SHALL expose an optional suggested Trait distribution and suggested Tier 1 Equipment selection based on the official character guides. Every suggested Trait distribution SHALL use exactly `+2, +1, +1, +0, +0, -1`, and every suggested Equipment entry SHALL reference the canonical creation catalog rather than duplicate weapon or Armor statistics. Applying a preset SHALL atomically replace only the fields declared by that preset, and every applied value SHALL remain independently editable.

#### Scenario: Apply a Sorcerer preset
- **WHEN** the player applies the Sorcerer suggestions
- **THEN** the six suggested Traits and valid suggested Equipment references are committed together and remain editable

#### Scenario: Ignore a class preset
- **WHEN** the player manually creates another legal Trait and Equipment combination
- **THEN** assessment accepts it without requiring the suggested values

### Requirement: Tier and Advancement rules come from one declarative catalog
The reference data SHALL declare Tier bands, Tier achievements, per-Level normal Domain Card acquisition, Advancement slot costs, minimum Tier availability, per-Tier marks, and mutual exclusions. It SHALL encode Levels 2, 5, and 8 as the Experience and Proficiency achievement Levels; two Advancement slots per attained Level; one normal Domain Card per attained Level; the canonical per-Tier limits for Traits, Hit Points, Stress, Experiences, Domain Cards, Evasion, Subclass upgrades, Proficiency, and Multiclass; a two-slot cost for Proficiency and Multiclass; Subclass and Multiclass availability beginning in Tier 3; their same-Tier exclusion; and Multiclass as a once-per-character option.

#### Scenario: Assessment reads a Tier limit
- **WHEN** a character selects a fourth Trait Advancement in one Tier
- **THEN** assessment reports the selection invalid using the declarative three-mark Trait limit rather than a duplicated hard-coded constant

#### Scenario: Second Multiclass appears in a later Tier
- **WHEN** a character already selected Multiclass in Tier 3 and selects it again in Tier 4
- **THEN** assessment reports the later selection invalid using the once-per-character rule

### Requirement: Reference catalogs validate as a coherent set
Catalog verification SHALL reject duplicate or malformed canonical IDs, missing locale associations, unknown preset references, Class Items assigned to unknown Classes, and Tier or Advancement declarations that cannot represent the canonical Level 1–10 rules. Localized content MAY fall back to English, but every persisted or suggested canonical reference MUST resolve.

#### Scenario: Preset references a missing Armor
- **WHEN** a class preset contains an Armor ID absent from the canonical English Equipment catalog
- **THEN** reference-data validation fails before the Builder can consume the catalog

