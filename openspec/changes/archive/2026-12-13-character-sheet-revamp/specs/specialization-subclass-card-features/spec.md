## ADDED Requirements

### Requirement: Elemental Aura waits for a chosen Channeling
The Warden of the Elements Specialization feature Elemental Aura ("once per rest while Channeling") SHALL be available only while the Channeling mode on the character's active Warden of the Elements Foundation card has an element chosen. The Channeling mode is the player's own mark on the Sheet, so this is Sheet-owned state, not table context. While no element is chosen, confirming the aura SHALL apply nothing, SHALL keep its use, and SHALL name the reason to the player ("Choose your Channeling first"). Once an element is chosen, the aura SHALL apply and mark its use as before. The condition SHALL be expressed with a reusable condition on a mode of another active card of the same character, not with a branch on a card name.

#### Scenario: Aura without a chosen element
- **WHEN** the player confirms Elemental Aura while Channeling is "none"
- **THEN** the use stays unmarked, no instruction for the table is produced, and the Sheet says to choose the Channeling first

#### Scenario: Aura with a chosen element
- **WHEN** the player channels an element on the Foundation card and then confirms Elemental Aura
- **THEN** the aura applies and its use is marked until the next rest
