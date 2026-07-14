# player-character-narrative-authoring Specification

## Purpose
Define how optional, player-authored Background and Connection writing is stored, preserved across migration, Class and locale changes, and shown on the Character Sheet as inert narrative.
## Requirements
### Requirement: Prompt responses are optional, independent player-authored records
The canonical character record SHALL support independently editable optional Background and Connection responses associated with a source Class and official prompt position, or a bounded player-authored replacement question. Official question text SHALL resolve from the localized Class-question catalog rather than be persisted as an English snapshot. An empty answer SHALL NOT count as a completed narrative response, block navigation, or alter mechanical assessment. The Builder SHALL save each committed response without overwriting other responses or freeform legacy prose.

#### Scenario: Answer only one Ranger Background prompt
- **WHEN** a Ranger answers the second Background question and leaves the other two blank
- **THEN** only that answer is saved with Ranger/second-question provenance and the character remains navigable

#### Scenario: Answer a custom Connection question
- **WHEN** the player replaces a suggested Connection question with their own and writes an answer
- **THEN** the custom prompt and answer are saved as plain narrative text without creating a link to another character or altering any mechanic

#### Scenario: Correct one answer
- **WHEN** a player edits or clears one saved prompt response
- **THEN** that response changes or is removed without changing other answers, Experiences, or Class choices

### Requirement: Narrative survives Class changes and locale changes
Background and Connection writing SHALL be Class-bound. A confirmed primary Class change SHALL clear every prompt response, the freeform Background, and the Connections, and the newly selected Class's prompts SHALL start empty; canceling the change SHALL keep all of it. A record that already holds responses written for a Class other than the current one SHALL keep showing them for review and correction with their source Class identified, never attached to the current Class's questions. Switching language SHALL re-resolve official prompts for display while retaining all player-authored answers and custom questions exactly as written.

#### Scenario: Change Ranger to Wizard
- **WHEN** a Ranger with a saved Background answer confirms changing the primary Class to Wizard
- **THEN** Wizard questions become the current suggestions with empty answers and the Ranger answer, freeform Background, and Connections are cleared

#### Scenario: Cancel the Class change
- **WHEN** that Ranger selects Wizard and cancels the confirmation
- **THEN** the Ranger answer and every other narrative entry remain exactly as written

#### Scenario: Open a record holding an earlier Class's answer
- **WHEN** a Wizard record saved before this change still contains a Ranger Background answer
- **THEN** the answer is shown with Ranger provenance, remains editable and removable, and is not attached to a Wizard question

#### Scenario: Change locale
- **WHEN** a saved official-question response is opened in Spanish or Brazilian Portuguese
- **THEN** the canonical question uses that locale when available while the player's response is unchanged

### Requirement: Existing narrative data migrates without interpretation or loss
Older character records SHALL migrate to the new narrative response schema without parsing, rewording, dropping, or attaching existing `identity.description`, `creation.background`, or `creation.connections` to guessed prompt positions. Guided Description phrases SHALL begin empty; existing description prose SHALL NOT be split into them. Legacy Background text and Connection lines SHALL remain editable as freeform writing and visible on the Sheet. Malformed newer narrative records SHALL follow the existing recovery path rather than silently replacing the character with empty writing.

#### Scenario: Open a pre-change record
- **WHEN** a character saved before prompt responses existed contains a description, Background paragraph, and two Connection lines
- **THEN** all three original fields retain their exact text, prompt responses begin empty, and the player can still edit the legacy writing

#### Scenario: Reload a partial draft
- **WHEN** the player saves one prompt answer and a separate freeform note, then reloads
- **THEN** both values reappear in their respective controls without duplication or inference

### Requirement: Character Sheet displays narrative without executing it
The Character Sheet SHALL present authored description, Background, and Connections in a legible Details area alongside the existing mechanical Experience display. It SHALL distinguish prompt answers from freeform writing and identify prior-Class prompt provenance where applicable. All prose SHALL render as inert player text; it SHALL NOT create an Experience, relationship, condition, modifier, roll, or GM decision.

#### Scenario: Review a narrative character
- **WHEN** a character has a description, one Background response, one freeform Background note, and a Connection response
- **THEN** the Sheet shows each distinct entry without duplicating it or changing its wording

#### Scenario: Write a mechanically suggestive phrase
- **WHEN** a player writes “Take Flight” in a Background or Connection answer
- **THEN** the Sheet shows the phrase only as narrative text and grants no movement or other ability

