## ADDED Requirements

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
