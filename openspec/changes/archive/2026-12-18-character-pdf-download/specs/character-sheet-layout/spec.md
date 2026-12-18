## MODIFIED Requirements

### Requirement: The identity control opens the whole identity
The State module SHALL NOT repeat the identity as a line of text under the character's name. Beside the name, an identity control with an accessible name SHALL open a bubble under the header with the same identity rows as Details, SHALL expose whether the bubble is open, and SHALL close with the control, the Escape key, or a press outside the bubble. The bubble SHALL NOT move the layout. Its identity rows SHALL be read-only. At its foot, in both layouts, the bubble SHALL hold a Download PDF action, and the Sheet SHALL offer that action nowhere else.

#### Scenario: A multiclass character on a phone
- **WHEN** the player presses the identity control of a character with a completed Multiclass
- **THEN** a bubble lists heritage, Class and Subclass, the Multiclass with its Class and Foundation, pronouns, and Domains, and the vitals keep their place

#### Scenario: Closing the bubble
- **WHEN** the bubble is open and the player presses Escape
- **THEN** the bubble closes and focus returns to the identity control

#### Scenario: Finding the download
- **WHEN** the player opens the identity bubble on a phone or on a desktop
- **THEN** a Download PDF button is at its foot
