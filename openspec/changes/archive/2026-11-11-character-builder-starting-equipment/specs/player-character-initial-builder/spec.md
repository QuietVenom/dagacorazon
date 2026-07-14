## ADDED Requirements

### Requirement: Equipment choices expose their rules before and after selection
The Builder SHALL preserve the existing Equipment section and its independent starting weapon, armor, potion, and Class Item choices while presenting readable localized details from canonical Equipment definitions. A Tier 1 weapon preview and selected summary SHALL identify category, attack Trait, range, damage dice and type, burden, and any feature; damage presentation SHALL account for the character's resolved Proficiency without multiplying flat modifiers. A Tier 1 armor preview and selected summary SHALL identify base thresholds, level-adjusted thresholds, base and resolved Armor Score, and any feature. Missing context SHALL be identified rather than fabricated. These summaries SHALL update when the selection, Class, Level, or relevant modifiers change and remain visible after reload.

#### Scenario: Review Ranger Shortbow before choosing it
- **WHEN** a Ranger opens the starting-primary control and reviews Shortbow
- **THEN** the Builder shows its canonical Agility, Far, physical damage, two-handed burden, and feature information without requiring a saved selection

#### Scenario: Review equipped armor at Level 1
- **WHEN** a Level 1 character selects Leather Armor
- **THEN** the selected summary shows its base thresholds `6 / 13`, current thresholds `7 / 14`, base Armor Score `3`, and any other resolved permanent Armor Score bonuses separately

#### Scenario: Proficiency increases later
- **WHEN** a character with a `d6+3` weapon reaches Proficiency 2
- **THEN** the visible damage summary shows `2d6+3`, not `2d6+6`

### Requirement: Equipment recommendations are transparent and optional
For the selected primary Class, the Builder SHALL offer a collapsible recommendation containing the full Tier 1 primary weapon, optional secondary weapon, and armor with their current canonical rules and the existing explicit preset action. Applying the preset SHALL update only those Equipment selections and SHALL leave potion, Class Item, universal supplies, gold, Traits, and spell carrier unchanged; every applied item SHALL remain independently correctable. The Builder SHALL explain the two-handed versus paired one-handed starting shape and the Spellcast requirement for magic-damage weapons. A selected Tier 1 secondary SHALL remain owned and valid when paired in the record with a two-handed primary, but SHALL be unequipped while that primary is active. The Builder SHALL not show an empty assessment container or repeat a selected potion in separate status text; the chosen potion card SHALL have visible selected styling.

#### Scenario: View a Ranger recommendation
- **WHEN** Ranger is selected and no Equipment has been chosen
- **THEN** the player can inspect Shortbow and Leather Armor, sees that no secondary is recommended, and can choose the preset or make manual choices

#### Scenario: Apply a preset after choosing a potion
- **WHEN** a character has chosen Minor Stamina Potion and then applies the Class Equipment recommendation
- **THEN** the recommended weapon and armor IDs replace their respective slots while the potion remains Minor Stamina Potion

#### Scenario: Keep a secondary when choosing a two-handed primary
- **WHEN** a saved one-handed pair is changed to a two-handed primary
- **THEN** the secondary remains owned and selected, is no longer equipped, and the Builder does not report a hand-burden error

### Requirement: Starting inventory distinguishes grants from choices
The Builder SHALL visibly list the automatically granted torch, 50 feet of rope, basic supplies, and one handful of gold separately from the required potion and Class Item choices. It SHALL explain the two potions' distinct effects as rules guidance, show the selected potion and Class Item in the inventory preview, and request a short player-authored spell-carrier description only when the official primary Class guide calls for one. A narrative Class Item SHALL NOT acquire an invented mechanical effect. The guaranteed items SHALL require no manual confirmation or extra completion clicks. The Equipment interface SHALL work with keyboard and screen reader, expose visible focus and errors, keep touch controls at least 44 by 44 CSS pixels, and avoid horizontal page overflow on narrow screens.

#### Scenario: Open Equipment before choosing a Class
- **WHEN** a new character opens Equipment without a Class
- **THEN** the universal grants and potion choices are visible while the Class Item and class recommendation explain that a Class is needed

#### Scenario: Choose Wizard's spell carrier
- **WHEN** a Wizard records that they carry spells in tarot cards
- **THEN** the description is saved as narrative inventory content without changing spell mechanics

#### Scenario: Review a potion without consuming it
- **WHEN** a player inspects or selects Minor Health Potion in the Builder
- **THEN** its `1d4` Hit Point rule is visible and no Hit Points are cleared by the inspection or selection

#### Scenario: Correct an equipment choice on mobile
- **WHEN** a player changes armor at a 390 CSS-pixel viewport
- **THEN** the new armor's summary and any assessment message remain readable without horizontal page scrolling or sub-44-pixel controls
