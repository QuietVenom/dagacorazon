## ADDED Requirements

### Requirement: Character Sheet presents Ranger Companion state mobile-first
The Character Sheet SHALL render a collapsible Ranger Companion section only for an eligible Beastbound character. It SHALL present name, Evasion, Stress, availability, Experiences, derived attack, Training selections, uses, and complete official guidance without horizontal page scrolling at a 390 px viewport.

#### Scenario: Inspect Companion on mobile
- **WHEN** an eligible Beastbound character opens the Companion section at 390 px
- **THEN** its profile, marked Stress, attack, Experiences, Training, and available actions are readable and keyboard operable without horizontal overflow

### Requirement: Companion controls use the character-state boundary
Companion configuration, confirmed resource actions, Stress, availability, Training, rest transitions, and roll handoffs SHALL submit typed commands through the existing character-state container. UI controls SHALL not directly calculate derived statistics, duplicate resource bounds, or persist state independently.

#### Scenario: Stale Companion action is rejected
- **WHEN** a Companion action was displayed as available but current owner or Companion state makes it invalid at submission
- **THEN** the UI preserves current state and presents the runtime's recoverable disabled reason

### Requirement: Companion UI distinguishes automation from guidance
The Companion section SHALL label deterministic projections and confirmed player-owned mutations separately from narrative, positional, ally, adversary, and GM-resolved guidance. Attack and command results SHALL never claim that an adversary was damaged or that a contextual follow-up occurred automatically.

#### Scenario: Companion rolls damage
- **WHEN** the player completes Companion attack damage
- **THEN** the UI displays the sourced result for reporting to the GM and creates no adversary health, condition, or damage record

### Requirement: Character Sheet presents corrected Class controls
The Character Sheet SHALL expose the audited owner destinations for Rally Dice and Prayer Dice, enforce the Long Rest change window for Strange Patterns, and require explicit confirmation for corrected Class triggers. Generic card controls SHALL be reused when they can express the behavior accessibly.

#### Scenario: Change Strange Patterns during play
- **WHEN** the player attempts to change the selected number outside the Long Rest window
- **THEN** the control is disabled with an accessible explanation and the prior value remains selected

