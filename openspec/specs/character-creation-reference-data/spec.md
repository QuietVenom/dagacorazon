# Character Creation Reference Data

## Purpose

Define the canonical, localized reference catalogs and declarative rules used to validate and guide initial Equipment, Class Item, Trait preset, Tier, and Advancement selections.
## Requirements
### Requirement: Equipment exposes stable canonical identifiers
Every Equipment definition available to character creation SHALL expose one stable canonical `definitionId` that is identical across English, Spanish, and Brazilian Portuguese resources. Character records and creation presets SHALL store only that identifier, while mechanical fields SHALL resolve from the canonical English SRD definition and visible names and descriptions SHALL resolve from the requested locale with English fallback.

#### Scenario: Open the same weapon in another language
- **WHEN** a character whose starting weapon references a canonical Equipment ID changes from English to Spanish
- **THEN** the Builder preserves the same ID and mechanics while presenting the Spanish content or English fallback

#### Scenario: Localized mechanics disagree
- **WHEN** a localized Equipment resource contains a mechanical value that differs from the English SRD definition with the same ID
- **THEN** character assessment and projection use the English mechanical value and report the catalog discrepancy during validation

### Requirement: Starting Equipment rules are declarative
The creation reference catalog SHALL declare which Equipment definitions are legal Tier 1 primary weapons, secondary weapons, Armor, and starting potions together with their burden and slot constraints. A valid weapon selection SHALL contain either one eligible two-handed primary weapon with no equipped secondary weapon (an owned secondary MAY remain unequipped) or one eligible one-handed primary weapon and one eligible one-handed secondary weapon. It SHALL also contain one eligible Tier 1 Armor definition and exactly one of the Minor Health Potion or Minor Stamina Potion definitions.

#### Scenario: Two-handed primary has no secondary
- **WHEN** the creation selection contains an eligible Tier 1 two-handed primary weapon, no secondary weapon, one Tier 1 Armor, and one allowed starting potion
- **THEN** Equipment assessment treats the weapon configuration as complete

#### Scenario: One-handed primary has no secondary
- **WHEN** the creation selection contains an eligible Tier 1 one-handed primary weapon but no secondary weapon
- **THEN** Equipment assessment reports the secondary weapon as pending

#### Scenario: Two-handed primary has an unequipped secondary
- **WHEN** the creation selection contains an eligible Tier 1 two-handed primary weapon and an owned but unequipped Tier 1 secondary weapon
- **THEN** Equipment assessment treats the weapon configuration as valid without requiring the player to discard the secondary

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
Each Class SHALL expose one optional suggested Trait distribution and one suggested Tier 1 Equipment selection based on the official character guides. Every suggested Trait distribution SHALL contain exactly the six canonical Trait IDs and one permutation of `+2, +1, +1, +0, +0, -1`. Every suggested Equipment entry SHALL reference the canonical creation catalog rather than duplicate weapon or Armor statistics. Trait and Equipment suggestions SHALL be independently applicable: applying one SHALL atomically replace only its declared canonical fields and SHALL NOT modify the other. Suggested values SHALL remain correctable, and catalog validation SHALL reject missing Classes, missing Trait IDs, unsupported modifiers, or distributions with the wrong multiset.

#### Scenario: Apply a Sorcerer preset
- **WHEN** the player applies the Sorcerer suggestions
- **THEN** the six suggested Traits and valid suggested Equipment references are committed together and remain editable

#### Scenario: Ignore a class preset
- **WHEN** the player manually creates another legal Trait and Equipment combination
- **THEN** assessment accepts it without requiring the suggested values

#### Scenario: Resolve all Class Trait recommendations
- **WHEN** the character-creation catalog is validated
- **THEN** all nine canonical Classes expose one complete valid suggested Trait distribution

#### Scenario: Apply the Ranger Trait suggestion
- **WHEN** the player applies the canonical Ranger Trait recommendation
- **THEN** the six initial Trait fields become Agility `+2`, Strength `+0`, Finesse `+1`, Instinct `+1`, Presence `-1`, and Knowledge `+0` without changing Equipment

#### Scenario: Apply a Sorcerer Equipment suggestion
- **WHEN** the player applies the Sorcerer Equipment recommendation
- **THEN** only the referenced starting Equipment fields are replaced and any existing initial Trait assignment remains unchanged

### Requirement: Trait guidance is canonical localized reference content
The character-creation content catalog SHALL define one entry for each stable Trait ID `agility`, `strength`, `finesse`, `instinct`, `presence`, and `knowledge`. Each locale entry SHALL provide a visible label, the canonical action examples, and an explanatory description derived from the English SRD. Stored IDs and mechanical behavior SHALL remain English and locale-independent. English, Spanish, and Brazilian Portuguese content SHALL share the same six-ID shape, and missing localized content SHALL fall back to English without changing stored selections.

#### Scenario: Review Agility in Spanish
- **WHEN** the active language is Spanish and the player reviews Agility guidance
- **THEN** the Builder resolves the Spanish label, action examples, and description while the canonical Trait ID remains `agility`

#### Scenario: Locale omits a Trait entry
- **WHEN** one localized content document lacks a valid entry for a canonical Trait ID
- **THEN** catalog validation reports the mismatch and runtime presentation can fall back to the canonical English entry without fabricating mechanics

### Requirement: Tier and Advancement rules come from one declarative catalog
The reference data SHALL declare Tier bands, Tier achievements, per-Level normal Domain Card acquisition, Advancement slot costs, source-Tier availability and marks, and mutual exclusions. It SHALL encode Levels 2, 5, and 8 as the Experience and Proficiency achievement Levels; two Advancement slots per attained Level; one normal Domain Card per attained Level; the canonical marks for Traits, Hit Points, Stress, Experiences, Domain Cards, Evasion, Subclass upgrades, Proficiency, and Multiclass in each source Tier; a two-slot cost for Proficiency and Multiclass; Subclass, Proficiency, and Multiclass source options beginning in Tier 3; Subclass and Multiclass exclusion within the same source Tier; and Multiclass as a once-per-character option. An unmarked option from a source Tier at or below the ledger Level's Tier SHALL remain available at a later Level.

#### Scenario: Assessment reads a source-Tier limit
- **WHEN** a character selects a fourth Trait Advancement whose `sourceTier` is Tier 2
- **THEN** assessment reports the selection invalid using the declarative three-mark Tier 2 Trait limit rather than the Tier where the later ledger Level occurs

#### Scenario: Second Multiclass appears in a later Tier
- **WHEN** a character already selected Multiclass from the Tier 3 option and selects the Tier 4 Multiclass option later
- **THEN** assessment reports the later selection invalid using the once-per-character rule

#### Scenario: Tier 3 Proficiency remains available in Tier 4
- **WHEN** a Tier 4 Level is edited while the Tier 3 and Tier 4 Proficiency options are both unmarked
- **THEN** reference resolution exposes two distinct two-point opportunities identified by source Tier

### Requirement: Reference catalogs validate as a coherent set
Catalog verification SHALL reject duplicate or malformed canonical IDs, missing locale associations, unknown preset references, Class Items assigned to unknown Classes, and Tier or Advancement declarations that cannot represent the canonical Level 1–10 rules. Localized content MAY fall back to English, but every persisted or suggested canonical reference MUST resolve.

#### Scenario: Preset references a missing Armor
- **WHEN** a class preset contains an Armor ID absent from the canonical English Equipment catalog
- **THEN** reference-data validation fails before the Builder can consume the catalog

### Requirement: Starting Equipment references are audited against primary rules sources
The creation catalog SHALL cover all nine primary Classes with the primary weapon, optional secondary weapon, Armor, and both Class Item options printed in the official Character Sheets and Guides. Each recommended Equipment ID SHALL resolve to an eligible English SRD Tier 1 definition and a valid hand/burden configuration. The catalog SHALL identify the universal starting supply IDs, the one-handful gold grant, the two canonical potion IDs, and the Classes whose guides request a spell carrier. English SRD definitions SHALL remain authoritative for mechanical values even when a guide prints a different value; localized names and descriptions SHALL use existing locale resources or English fallback without changing stored IDs.

#### Scenario: Validate all nine Class recommendations
- **WHEN** the creation reference catalog is checked
- **THEN** each of Bard, Druid, Guardian, Ranger, Rogue, Seraph, Sorcerer, Warrior, and Wizard has a guide-matching recommendation whose Equipment IDs resolve to valid Tier 1 SRD definitions

#### Scenario: Warrior guide and SRD disagree
- **WHEN** the Warrior recommendation resolves the Longsword ID
- **THEN** the recommendation keeps Longsword while the displayed and projected damage uses the canonical English SRD definition, and the discrepancy remains documented

#### Scenario: Spell-carrier prompt differs by Class
- **WHEN** the selected Class changes from Wizard to Ranger
- **THEN** the Builder no longer requests a spell-carrier description for Ranger, without rewriting the stored description or inventing a required inventory item

#### Scenario: Localized Equipment lacks an entry
- **WHEN** a recommended item has no localized label in the requested locale
- **THEN** the canonical ID and English mechanics remain unchanged and presentation falls back to its English label

### Requirement: Initial Domain options resolve from the canonical Class and card catalogs
The Builder reference layer SHALL derive each primary Class's two Domains from its canonical Class definition and SHALL offer only distinct Level 1 Domain Card definitions from those Domains for initial selection. Catalog validation SHALL cover all nine Classes and confirm that each resolves six eligible Level 1 cards, three per Domain, with a canonical ID, Domain, Level, type, Recall Cost, and nonempty official feature text. Stored IDs and mechanical rules SHALL remain English and locale-independent. Until localized Domain Card documents exist, Spanish and Brazilian Portuguese presentation SHALL use the available English card name and official rules text as a visible fallback rather than fabricate translations.

#### Scenario: Resolve Ranger's initial choices
- **WHEN** Ranger is selected for initial Domain Cards
- **THEN** the eligible catalog contains exactly three distinct Level 1 Bone cards and three distinct Level 1 Sage cards, and no cards from other Domains or levels

#### Scenario: Validate every primary Class
- **WHEN** the character-creation reference catalog is checked
- **THEN** Bard, Druid, Guardian, Ranger, Rogue, Seraph, Sorcerer, Warrior, and Wizard each resolve their canonical two-Domain pair and six complete Level 1 card references

#### Scenario: Review a card in Spanish before localized card content exists
- **WHEN** the interface language is Spanish and a player inspects a Level 1 Domain Card
- **THEN** surrounding labels and guidance are Spanish, the card's English name and complete official English feature text remain visible as fallback, and its canonical ID is unchanged

### Requirement: Creation guidance is localized and grounded in the English SRD
Equipment and Domain Card guide content SHALL be available in English, Spanish, and Brazilian Portuguese. The English SRD's character-creation, Domain, weapon, and armor rules SHALL be the canonical mechanical source; translated guidance SHALL preserve those rules and the project's glossary terms without introducing competing item statistics or altering stored enum values. Advice about coordinating shared-Domain picks with other players SHALL be identified as optional table guidance and SHALL NOT become a card-eligibility rule.

#### Scenario: Review Equipment guidance
- **WHEN** a player opens the Equipment rules guide in any supported language
- **THEN** they can read the starting-weapon shape, Spellcast access, Proficiency dice, armor thresholds and Armor Slots, and starting inventory guidance without item-specific statistics copied into a second catalog

#### Scenario: Review shared-Domain advice
- **WHEN** two players could choose the same card from a shared Domain
- **THEN** the guide may encourage table coordination, while neither the catalog nor initial selection rejects an otherwise eligible card because another character owns it

### Requirement: Creation catalog agrees with the audited class sheets
The catalog verification SHALL compare the creation catalog's per-Tier Advancement marks and slot costs, the additional Domain Card Level cap of each source Tier, and each class's starting Evasion, starting Hit Points, and Domains, with the verified class-sheet mapping. It SHALL read only facts marked verified, SHALL fail naming the class, Tier, and option on any mismatch, and SHALL fail if the mapping is missing or lacks its provenance. The verification SHALL need only the committed mapping and SHALL NOT require the source document or any extraction tool.

#### Scenario: Catalog limit differs from the sheet
- **WHEN** the catalog allows a different number of marks for an Advancement in a Tier than the verified mapping
- **THEN** the catalog check fails and names that Advancement and Tier

#### Scenario: Catalog cap differs from the sheet
- **WHEN** the catalog declares a different additional Domain Card Level cap for a Tier than the sheet prints
- **THEN** the catalog check fails and names that Tier

#### Scenario: Disputed fact is ignored
- **WHEN** a fact in the mapping is marked disputed
- **THEN** the catalog check does not compare it and reports how many facts were skipped

#### Scenario: Run the check without the audit tools
- **WHEN** the catalog check runs on a machine without the source PDF, poppler, or tesseract
- **THEN** it completes using the committed mapping alone

#### Scenario: Mapping is absent
- **WHEN** the mapping file is missing
- **THEN** the catalog check fails instead of passing without a source

