## ADDED Requirements

### Requirement: Character Sheet manages the Shapeshifter form in a floating module
The Shapeshifter card on the Character Sheet SHALL state the form in effect: the original form with the birth Ancestry's name, or the assumed Ancestry and feature. It SHALL offer one Change Shape control that opens an accessible floating module instead of an inline selector. The module SHALL list every canonical Ancestry, SHALL show the complete rules text of each feature of the Ancestry being inspected, SHALL require exactly one feature to be chosen before the confirm control is enabled, and SHALL keep the official rest and downtime-move wording visible. While a form is assumed, the module SHALL additionally offer returning to the original form. Inspecting Ancestries or features SHALL NOT change the record; confirming SHALL apply atomically and close the module; Cancel, the close control, and Escape SHALL leave the record unchanged; and focus SHALL return to the Change Shape control. While a form is assumed, the birth Ancestry card SHALL keep showing its features marked as suspended, and the character's Heritage SHALL keep naming the birth Ancestry alongside the assumed one. The module SHALL be usable by keyboard and touch with at least 44-pixel targets and SHALL NOT overflow horizontally at a 390-pixel viewport.

#### Scenario: Open the module in original form
- **WHEN** a Shapeshifter in original form activates Change Shape
- **THEN** the module opens with no Ancestry feature preselected, the confirm control disabled, and no option to return to the original form

#### Scenario: Inspect before confirming
- **WHEN** the player selects different Ancestries and features in the module without confirming
- **THEN** each selection shows its complete feature text and the sheet behind it keeps its saved form

#### Scenario: Confirm an assumed form
- **WHEN** the player chooses an Ancestry feature and confirms
- **THEN** the module closes, focus returns to Change Shape, the Shapeshifter card names the assumed Ancestry and feature, and the birth Ancestry card marks its features as suspended

#### Scenario: Cancel the module
- **WHEN** the player presses Escape with a different feature highlighted
- **THEN** the module closes and the form in effect is unchanged

#### Scenario: Return from the module
- **WHEN** a Shapeshifter in an assumed form chooses to return to the original form
- **THEN** the card states the original form and the birth Ancestry's features are no longer marked as suspended
