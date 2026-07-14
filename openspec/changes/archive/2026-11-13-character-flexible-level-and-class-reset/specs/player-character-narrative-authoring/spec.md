## MODIFIED Requirements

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
