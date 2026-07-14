## ADDED Requirements

### Requirement: Builder and Character Sheet share one Companion profile
The Beastbound Builder step SHALL edit the existing `PlayerCharacterRecord.companion` profile and SHALL use the canonical Ranger Companion initializer and validation. The Character Sheet SHALL display the same saved name, animal kind, two starting Experiences at +2, attack description and damage type, Evasion 10, three Stress slots, d6 damage die, and Melee range, including when the profile is still incomplete. The Sheet SHALL provide an obvious route to edit missing information, and the existing Companion runtime SHALL remain the sole owner of rolls, Training, Stress, and later progression.

#### Scenario: Configure in Builder and open Sheet
- **WHEN** a Beastbound player fills the five required text fields and selects magic damage in the Builder
- **THEN** the Sheet shows those exact authored values alongside the canonical starting profile without a second companion record

#### Scenario: Edit an existing Sheet companion in Builder
- **WHEN** a Beastbound character already has a Companion populated from the Sheet
- **THEN** opening the Builder shows that same profile, preserving its Training and marked Stress while editing creation fields

#### Scenario: Open Sheet with incomplete companion
- **WHEN** a Beastbound character has only a partially authored Companion profile
- **THEN** the Sheet shows the partial profile and an incomplete-state edit path without inventing names, Experiences, or an attack

### Requirement: Companion identity presentation does not require portrait storage
The Sheet SHALL reserve a responsive, nonblocking identity area for the Companion, with an optional avatar/portrait placeholder. This change SHALL NOT require image upload or a stored portrait before the Companion can be complete or used. Animal kind and name SHALL remain player-authored text; the GM's discretion over the animal choice SHALL remain visible guidance, not an automated approval check.

#### Scenario: Companion has no portrait
- **WHEN** a valid Companion has no image
- **THEN** the Sheet displays its name and animal kind with a placeholder visual, and its canonical profile and controls remain accessible
