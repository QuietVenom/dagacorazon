## MODIFIED Requirements

### Requirement: Builder navigation never depends on completion
The Builder SHALL provide freely navigable sections for Getting Started, Class, Traits, initial Equipment, initial Domain Cards, Heritage, Background, Experiences, Connections, and Level Up, in that visible order. Class → Traits → Equipment → Domain Cards SHALL appear consecutively after Getting Started. Every section and attained Level SHALL remain reachable regardless of pending, complete, or invalid choices, and the Character Sheet link SHALL remain available at all times. Navigation state, including the selected Level, SHALL remain URL or UI state and SHALL NOT be persisted as character completion data.

#### Scenario: Open the Sheet before choosing a Class
- **WHEN** the character still has no Class and the player activates the Character Sheet link
- **THEN** the Sheet opens for that character and presents unavailable Class-dependent values without redirecting back to the Builder

#### Scenario: Jump from Heritage to Equipment
- **WHEN** earlier Class or Trait choices are pending
- **THEN** the player can still navigate directly to Equipment

#### Scenario: Jump to a later attained Level
- **WHEN** a Level 6 character has incomplete initial creation and incomplete Levels 2 through 5
- **THEN** the player can navigate directly to the Level 6 progression panel

#### Scenario: Review the primary creation path
- **WHEN** a player opens the Builder navigation on phone or desktop
- **THEN** Class, Traits, Equipment, and Domain Cards appear consecutively in that order after Getting Started, while the other sections remain available

### Requirement: Initial Domain Cards respect Class access
The Builder SHALL offer Level 1 Domain Cards from either Domain of the selected primary Class, SHALL allow both cards to come from the same Domain, and SHALL require two distinct definitions. It SHALL show the selected Class's two Domains and let the player inspect every eligible card's name, Domain, Level, type, Recall Cost, and complete feature names and official rule text before confirmation. An inspected card SHALL be visibly labelled as an unsaved preview; the two saved choices SHALL be identifiable independently, and an explicit save or replace action SHALL make clear which slot will change. Confirming a slot SHALL create or replace one canonical owned Domain instance without Recall cost and place a first-time initial acquisition in the Loadout subject to canonical location policies. Changing Class SHALL preserve prior selections for correction and identify now-ineligible cards through assessment rather than silently deleting them. Inspecting, filtering, or opening a rules guide SHALL NOT acquire a card, activate a feature, spend a resource, or alter persisted state.

#### Scenario: Choose two cards from one Domain
- **WHEN** both selected Level 1 Domain Cards are distinct and belong to one Domain available to the Class
- **THEN** both selections are complete and their instances enter the initial Loadout without marking Stress

#### Scenario: Class is missing
- **WHEN** no primary Class is selected
- **THEN** the Domain section remains accessible, explains the missing source, and creates no fabricated Domain access

#### Scenario: Compare Ranger options before saving
- **WHEN** Ranger is selected and neither initial Domain slot is filled
- **THEN** the player can inspect complete rules for the three Bone and three Sage Level 1 cards without creating an owned card

#### Scenario: Replace a saved choice after comparison
- **WHEN** a player inspects a different eligible card while a slot already contains a saved card
- **THEN** the candidate is identified as unsaved, the saved card remains identifiable, and an explicit replace action names the change; only confirming it updates that slot and the replacement remains after reload

#### Scenario: Prevent a duplicate card definition
- **WHEN** one initial slot already contains a Domain Card definition
- **THEN** the other slot cannot confirm that same definition, but can confirm a different Level 1 card from the same Domain

#### Scenario: Change Class with previously selected Domain Cards
- **WHEN** a Class change makes an initial Domain Card ineligible
- **THEN** its saved instance remains visible and correctable, assessment identifies the conflict, and the eligible candidate list reflects only the new Class's two Domains

## ADDED Requirements

### Requirement: Equipment and Domain rules remain available on demand
The Equipment and Domain Cards sections SHALL each keep a short actionable instruction visible inline and provide a clearly labelled, localized “Rules & guidance” control that opens a floating, scrollable guide without obscuring the underlying saved choices permanently. The Equipment guide SHALL explain the SRD starting weapon and armor process, Spellcast access to magic weapons, Proficiency as damage-die count without multiplying flat bonuses, level-adjusted armor thresholds, Armor Score and Armor Slot mitigation, and automatic versus chosen starting inventory. It SHALL distinguish an owned but unequipped secondary from a simultaneously equipped weapon. The Domain guide SHALL explain the nine Domains and the selected Class's two-Domain access, two distinct Level 1 picks from either or both Domains, Domain Card anatomy and future Level Up acquisition; any shared-Domain coordination note SHALL be optional guidance rather than validation. The guide SHALL NOT replace the complete official rules displayed on each inspectable card. Opening or closing it SHALL NOT alter character state.

#### Scenario: Open Equipment guide without losing a preview
- **WHEN** a player opens and closes Equipment “Rules & guidance” while comparing a new weapon to a saved weapon
- **THEN** the guide is readable, the preview and saved choice remain distinct, and neither Equipment selection changes

#### Scenario: Review Domain rules on a narrow screen
- **WHEN** a player opens Domain Card guidance at a 390 CSS-pixel viewport
- **THEN** the panel scrolls within the viewport without horizontal page overflow, its open/close controls are at least 44 by 44 CSS pixels, and the card choices remain available after closing it

#### Scenario: Use the guide with a keyboard
- **WHEN** a keyboard user opens either guide
- **THEN** the panel has an accessible title and managed focus, can be closed by its button or Escape, and restores focus to the trigger without changing any selection
