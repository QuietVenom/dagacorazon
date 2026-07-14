## MODIFIED Requirements

### Requirement: Getting Started supports partial advanced characters
The Builder SHALL allow identity fields to be edited in any order and SHALL allow a target Level from 1 through 10. Changing the Level SHALL normalize the canonical ledger to exactly Levels 2 through the selected Level without inventing Tier Experiences, Advancements, or Domain Cards. Name, pronouns, and description MAY remain empty and SHALL NOT block mechanical navigation or Sheet access. The Description control SHALL guide the player with five optional, independently saved phrase prompts (clothes, eyes, body, color, attitude), each with a persistent visible label and class-agnostic example ideas presented as suggestions rather than presets, plus a generously sized, labelled freeform writing area and visible save feedback. Every prompt and the freeform area MAY remain empty; the Builder SHALL preserve the player's exact authored text without deriving mechanics from it or rejecting wording outside the examples.

#### Scenario: Begin directly at Level 6
- **WHEN** the player selects Level 6 before making the other initial choices
- **THEN** the record gains empty ledger entries for Levels 2–6 and remains usable in Builder and Sheet

#### Scenario: Complete one guided description phrase
- **WHEN** the player completes only the "Eyes like" prompt with their own words and leaves the other prompts empty
- **THEN** that phrase alone saves, the other prompts and the freeform description are unchanged, and the Sheet shows the phrase with its prompt

#### Scenario: Write a description before choosing a Class
- **WHEN** the player writes a Character Description and navigates away from Getting Started
- **THEN** the text saves, reappears on return and on the Sheet, and does not require choosing a Class or accepting suggested wording

### Requirement: Background and Connections use Class-specific SRD prompts
The Builder SHALL present Background and Connections as separate narrative sections. After a primary Class is selected, each section SHALL display the three prompts defined for that Class by the canonical English SRD, localized for the active language, with an optional answer field immediately associated with each prompt. A player SHALL be able to skip, adapt, or replace a prompt and add freeform writing. Prompt responses SHALL remain player-authored narrative, not required completion fields or executable mechanics. A Class change SHALL update the suggested prompts without erasing previously authored answers. Before a Class is selected, the sections SHALL remain reachable and SHALL retain custom writing while explaining that Class-specific prompts require a Class.

#### Scenario: Open Background before choosing a Class
- **WHEN** the player opens Background without a selected primary Class
- **THEN** the section remains navigable, asks the player to choose a Class to reveal its prompts, preserves freeform writing, and does not show generic prompts

#### Scenario: Choose Bard and open Connections
- **WHEN** Bard is the selected primary Class and the player opens Connections
- **THEN** the Builder displays the three Bard Connection prompts in the active language with separate optional answer fields and preserves any player-authored Connections independently

#### Scenario: Change the selected Class
- **WHEN** the player changes the primary Class after authoring Background or Connections
- **THEN** the displayed suggestions change to the newly selected Class while earlier answers remain visibly available under their original Class for correction

#### Scenario: Replace a prompt
- **WHEN** a player writes their own Background or Connection question instead of a suggested one
- **THEN** the custom question and its answer persist without altering the canonical SRD question catalog

### Requirement: Experiences are player-authored canonical entries
The Builder SHALL provide exactly two initial Experience slots whose player-authored names are stored as canonical Experience entries with modifier `+2`. Replacing or clearing one slot SHALL update that slot and its referenced Experience atomically without changing the other Experience or interpreting the text as executable mechanics. Each slot SHALL visibly identify its number and `+2` value. The Builder SHALL explain that an Experience is a specific player-authored phrase, that a relevant Experience can modify an action or reaction roll after spending Hope, and that an Experience does not grant spells or other abilities. It SHALL show compact official v1.0 SRD examples as inspiration, not selectable presets or automatic word-level validity rules; players and GMs SHALL retain judgment over suitability.

#### Scenario: Enter one Experience
- **WHEN** the player commits a name in the first Experience slot and leaves the second empty
- **THEN** the first canonical Experience exists at `+2` and assessment reports only the second slot pending

#### Scenario: Review examples without changing a choice
- **WHEN** the player opens the Experience examples or rules guide while two Experiences are already saved
- **THEN** both saved names and modifiers remain unchanged and the examples are clearly presented as suggestions

## ADDED Requirements

### Requirement: Narrative rules remain available in the floating guide
Background, Experiences, and Connections SHALL each offer the existing accessible, floating Rules & guidance module. Its localized content SHALL cover the applicable v1.0 SRD rules: flexible and nonmechanical Background; two starting `+2` Experiences, Hope cost, specificity, prohibition on invented abilities, and the official example categories; and collaborative, rejectable Connections. The main forms SHALL use short contextual summaries instead of full inline rule essays. Opening, scrolling, or dismissing a guide SHALL NOT mutate character data or lose unsaved input.

#### Scenario: Read Experience rules on a phone
- **WHEN** a player opens the Experience guide at a narrow viewport
- **THEN** the guide is scrollable, retains visible close and keyboard Escape paths, shows all official example categories, and does not create horizontal overflow or change the two Experience slots

#### Scenario: Read Connections guidance
- **WHEN** a player opens the Connections guide
- **THEN** it explains sharing character details, collaborating with fellow players, and the ability to decline or discover a relationship later without requiring a stored Connection

### Requirement: Narrative writing controls remain accessible and responsive
Description, Background, Experience, and Connection writing SHALL use persistent visible labels, clear optional/required distinctions, visible keyboard focus and save feedback, and touch targets of at least 44 CSS pixels. Prompt cards and writing controls SHALL use available width without horizontal overflow at phone, tablet, or desktop sizes. Localized UI labels and guidance SHALL be available in English, Spanish, and Brazilian Portuguese using the repository glossary; stored identifiers and player text SHALL not be translated on locale change.

#### Scenario: Edit a long answer on mobile
- **WHEN** a player writes and revisits a multiline Background answer at a 390-pixel viewport
- **THEN** the prompt, textarea, save state, and guide control remain usable without horizontal scrolling or clipping the text

#### Scenario: Switch language after writing
- **WHEN** the player changes the UI locale after entering a description, prompt answer, and Experience
- **THEN** labels and canonical prompt text change locale while the player's authored text, saved IDs, and Experience `+2` values remain unchanged
