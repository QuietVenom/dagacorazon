## ADDED Requirements

### Requirement: Mixed Ancestry previews positioned feature provenance
Before confirmation, the Builder SHALL show the selected top and bottom feature's full localized rule text, position, and source Ancestry. It SHALL keep the previously saved composition visibly distinct from an unconfirmed preview and SHALL continue rejecting identical source definitions.

#### Scenario: Preview a new bottom feature
- **WHEN** the player changes the unconfirmed bottom source while a Mixed Ancestry is already saved
- **THEN** the new bottom feature and source are previewed, the saved composition remains identified, and no record change occurs until confirmation

### Requirement: Shapeshifter limits effective ancestry features to one
While a Shapeshifter Transformation is owned, the player SHALL choose any available canonical Ancestry as the current form and exactly one feature from that form, including when the recorded Heritage is Mixed Ancestry. The shared effective-feature resolver SHALL expose only that feature to action lookup, mutable state, deterministic modifiers, attack profiles, lifecycle transitions, and sheet projection. The original single or Mixed Heritage SHALL remain recorded; replacing it SHALL invalidate the old form/feature choice and require an explicit new one. Removing Shapeshifter SHALL restore the original Heritage's ordinary feature resolution. The app SHALL NOT silently activate two features or select a new one by array position.

#### Scenario: Shapeshifter with Mixed Ancestry
- **WHEN** a Shapeshifter chooses the Mixed Ancestry's bottom feature
- **THEN** runtime projects only that feature, keeps its original source provenance, and does not project the Mixed top feature

#### Scenario: Shapeshifter changes into an unrelated Ancestry
- **WHEN** a character with Dwarf/Elf Mixed Ancestry confirms Orc and its Tusks feature as the current form
- **THEN** the sheet shows Orc and only Tusks as effective, while the original Dwarf/Elf composition remains recorded for later correction or Transformation removal

#### Scenario: Change Ancestry while Shapeshifter is owned
- **WHEN** the player replaces the current Ancestry
- **THEN** the prior active feature reference is cleared and no feature from the replacement Ancestry becomes active until explicitly chosen

#### Scenario: Remove Shapeshifter
- **WHEN** the player removes the Shapeshifter Transformation
- **THEN** the ordinary two-feature resolution of the existing Ancestry resumes without modifying its canonical composition
