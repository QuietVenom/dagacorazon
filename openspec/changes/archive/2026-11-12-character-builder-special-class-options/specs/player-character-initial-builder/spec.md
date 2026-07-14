## ADDED Requirements

### Requirement: Builder navigation includes only eligible special class steps
The Builder SHALL derive its navigation and assessment from the current canonical class/Foundation selections. A conditional Companion step SHALL be inserted after Domain Cards for a Beastbound Ranger without moving Class, Traits, Equipment, or Domain Cards out of their planned order. Navigation to other sections and the Character Sheet SHALL remain available while Companion is incomplete. A stale Companion deep link for an ineligible character SHALL return to Class with an explanatory message.

#### Scenario: Beastbound creation order
- **WHEN** a Beastbound Ranger opens the Builder
- **THEN** the initial creation sequence includes Class, Traits, Equipment, Domain Cards, and Companion in that order

#### Scenario: Incomplete Companion does not lock navigation
- **WHEN** the eligible player has entered only a companion name
- **THEN** they can open any other Builder section or the Character Sheet and the partial name remains saved

#### Scenario: Stale Companion URL
- **WHEN** a Wayfinder Ranger opens `?section=companion`
- **THEN** the Builder opens Class with a localized explanation instead of showing an ineligible edit form
