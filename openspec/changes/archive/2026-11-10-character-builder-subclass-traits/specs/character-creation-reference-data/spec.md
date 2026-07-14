## ADDED Requirements

### Requirement: Trait guidance is canonical localized reference content
The character-creation content catalog SHALL define one entry for each stable Trait ID `agility`, `strength`, `finesse`, `instinct`, `presence`, and `knowledge`. Each locale entry SHALL provide a visible label, the canonical action examples, and an explanatory description derived from the English SRD. Stored IDs and mechanical behavior SHALL remain English and locale-independent. English, Spanish, and Brazilian Portuguese content SHALL share the same six-ID shape, and missing localized content SHALL fall back to English without changing stored selections.

#### Scenario: Review Agility in Spanish
- **WHEN** the active language is Spanish and the player reviews Agility guidance
- **THEN** the Builder resolves the Spanish label, action examples, and description while the canonical Trait ID remains `agility`

#### Scenario: Locale omits a Trait entry
- **WHEN** one localized content document lacks a valid entry for a canonical Trait ID
- **THEN** catalog validation reports the mismatch and runtime presentation can fall back to the canonical English entry without fabricating mechanics

## MODIFIED Requirements

### Requirement: Class presets are optional atomic suggestions
Each Class SHALL expose one optional suggested Trait distribution and one suggested Tier 1 Equipment selection based on the official character guides. Every suggested Trait distribution SHALL contain exactly the six canonical Trait IDs and one permutation of `+2, +1, +1, +0, +0, -1`. Every suggested Equipment entry SHALL reference the canonical creation catalog rather than duplicate weapon or Armor statistics. Trait and Equipment suggestions SHALL be independently applicable: applying one SHALL atomically replace only its declared canonical fields and SHALL NOT modify the other. Suggested values SHALL remain correctable, and catalog validation SHALL reject missing Classes, missing Trait IDs, unsupported modifiers, or distributions with the wrong multiset.

#### Scenario: Resolve all Class Trait recommendations
- **WHEN** the character-creation catalog is validated
- **THEN** all nine canonical Classes expose one complete valid suggested Trait distribution

#### Scenario: Apply the Ranger Trait suggestion
- **WHEN** the player applies the canonical Ranger Trait recommendation
- **THEN** the six initial Trait fields become Agility `+2`, Strength `+0`, Finesse `+1`, Instinct `+1`, Presence `-1`, and Knowledge `+0` without changing Equipment

#### Scenario: Apply a Sorcerer Equipment suggestion
- **WHEN** the player applies the Sorcerer Equipment recommendation
- **THEN** only the referenced starting Equipment fields are replaced and any existing initial Trait assignment remains unchanged

#### Scenario: Ignore a Class suggestion
- **WHEN** the player manually creates another legal Trait or Equipment combination
- **THEN** assessment accepts it without requiring the suggested values
