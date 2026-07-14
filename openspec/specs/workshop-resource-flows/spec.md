# workshop-resource-flows Specification

## Purpose

Define the stable Workshop and Resource Hub boundaries, canonical draft and identity semantics, portable resource compatibility, focused browser workflows, and regression guarantees for creating, importing, exporting, and restoring player-authored resources.
## Requirements
### Requirement: Stable workshop and resource facades

The system SHALL preserve `components/brew-creator.tsx`,
`components/resource-hub.tsx`, and `lib/resource-transfer.ts` as stable public
entry points while their implementations are divided into focused modules.

#### Scenario: Existing consumer imports the creator

- **WHEN** a route imports `BrewCreator` from its existing public module
- **THEN** the route receives the same supported creator component contract
- **AND** the route does not need to import an internal Workshop module

#### Scenario: Existing consumer imports transfer helpers

- **WHEN** application code imports an existing public resource-transfer type,
  constant, parser, serializer, template, backup helper, Canvas helper, or
  detector
- **THEN** the import remains available from `lib/resource-transfer.ts`
- **AND** its public behavior remains compatible

### Requirement: Canonical Workshop draft ownership

The system SHALL maintain one canonical typed draft for all editable Workshop
data, content language, validation, saved identity, and derived output.

#### Scenario: User edits specialized and generic fields

- **WHEN** the user edits generic fields, Traits, Equipment Effects, Colossus
  Segments, trackers, or other supported structured values
- **THEN** every change updates the same canonical draft
- **AND** preview, validation, save, export, and Canvas output derive from that
  draft

#### Scenario: Conditional field becomes hidden

- **WHEN** a field becomes temporarily hidden because the user changes a
  category or another display condition
- **THEN** its current value remains in the draft
- **UNLESS** an existing explicit resource rule requires the value to be
  cleared

#### Scenario: User changes content language

- **WHEN** the user changes the resource content language
- **THEN** the draft records that content language independently from the
  interface locale
- **AND** canonical enum-backed values remain stored in English

### Requirement: Explicit creator identity transitions

The system SHALL distinguish updating an existing saved Brew from starting a
new Brew based on another source.

#### Scenario: Load existing saved Brew

- **WHEN** the user loads an existing saved Brew in the Workshop
- **THEN** the draft retains that Brew's ID
- **AND** a subsequent save updates the Brew with that ID

#### Scenario: Start from official resource

- **WHEN** the user starts a draft from an official resource
- **THEN** the draft copies the editable resource content
- **AND** it does not retain an ID that would overwrite a saved Brew

#### Scenario: Import portable resource into creator

- **WHEN** the user imports a supported portable resource into the Workshop
- **THEN** the draft copies the sanitized editable resource content
- **AND** it starts as a new Brew without the imported saved identity

### Requirement: Focused Workshop workflows

The system SHALL present saved-resource selection, official-resource selection,
generic fields, specialized editors, preview, and creator actions through
focused interfaces without duplicating persistence ownership.

#### Scenario: Select saved resource

- **WHEN** the user searches or filters the saved-resource library and chooses a
  Brew
- **THEN** the saved-resource workflow requests the explicit saved-load
  transition
- **AND** it does not independently mutate local storage

#### Scenario: Select official resource

- **WHEN** the user searches or filters official resources and chooses one
- **THEN** the official-resource workflow requests the explicit new-draft
  transition
- **AND** localized labels do not replace canonical stored enum values

#### Scenario: Edit specialized structures

- **WHEN** the current creator type exposes Traits, Equipment Effects,
  Colossus Segments, damage, or trackers
- **THEN** the corresponding focused editor preserves its existing validation
  and editing affordances
- **AND** it emits a typed update to the canonical draft

### Requirement: Creator outputs use one validated draft

The system SHALL derive save, portable JSON export, image export, and Canvas
handoff from the same validated Workshop draft.

#### Scenario: Save valid draft

- **WHEN** the user confirms save for a valid draft
- **THEN** the action stores the canonical payload through the existing Brew
  storage contract
- **AND** the user receives accessible completion feedback

#### Scenario: Attempt action with invalid draft

- **WHEN** the user requests an output that requires a valid draft and current
  validation fails
- **THEN** the action does not persist or export an invalid payload
- **AND** the user receives accessible validation feedback

#### Scenario: Export creator image

- **WHEN** the user requests image export
- **THEN** the system loads the image-export implementation on demand
- **AND** the exported image continues to use the current preview content

#### Scenario: Duplicate creator action

- **WHEN** an asynchronous creator action is already running
- **THEN** conflicting duplicate actions are unavailable until it completes
- **AND** unrelated draft correction remains available where safe

### Requirement: Portable individual-resource compatibility

The system SHALL preserve the current individual-resource format and every
currently accepted compatibility input.

#### Scenario: Export individual Brew

- **WHEN** the system exports an individual portable resource
- **THEN** it emits the `dagacorazon-brew` version 3 contract
- **AND** the payload retains the current canonical sanitization behavior

#### Scenario: Import current portable Brew

- **WHEN** the system receives a valid `dagacorazon-brew` version 3 document
- **THEN** it returns the same canonical resource represented before the
  refactor

#### Scenario: Import supported legacy resource

- **WHEN** the system receives a supported version 1 wrapper, version 2
  resource, or unversioned Colossus resource
- **THEN** it converts that input to the current canonical resource
- **AND** it preserves the existing compatibility and error semantics

#### Scenario: Reject unsupported resource

- **WHEN** the system receives a malformed or unsupported individual resource
- **THEN** it returns the existing typed validation or version error
- **AND** it does not partially import the resource

### Requirement: Portable Canvas and backup compatibility

The system SHALL preserve the current Canvas and full-backup formats, parsing,
embedded-resource inspection, and missing-image reporting.

#### Scenario: Inspect Canvas resources

- **WHEN** the system parses a valid `dagacorazon-lienzo` version 1 document
- **THEN** it exposes the same sanitized Canvas snapshot and embedded resources
- **AND** it reports the same missing image references

#### Scenario: Export full backup

- **WHEN** the user exports a full backup
- **THEN** the system emits the `dagacorazon-backup` version 1 contract
- **AND** it includes the same Brew and Canvas data supported before the
  refactor

#### Scenario: Parse full backup

- **WHEN** the system receives a valid `dagacorazon-backup` version 1 document
- **THEN** it returns the same canonical backup payload
- **AND** it rejects unsupported versions using the existing error contract

### Requirement: Resource Hub detection and routing

The system SHALL detect each supported portable file once and route it to a
focused Resource Hub workflow.

#### Scenario: Drop supported file

- **WHEN** the user drops or chooses a supported individual resource, Canvas,
  or backup file
- **THEN** the system detects its kind using the canonical focused parsers
- **AND** it presents or performs the matching import workflow

#### Scenario: Choose unsupported file

- **WHEN** detection cannot match a supported portable contract
- **THEN** no storage mutation occurs
- **AND** the Resource Hub presents an accessible typed failure message

#### Scenario: Import operation fails

- **WHEN** parsing succeeds but a storage operation fails
- **THEN** the Resource Hub stops reporting the operation as busy
- **AND** it reports failure without claiming that prior successful backup
  operations were rolled back

### Requirement: Resource identity and collision behavior

The system SHALL preserve the distinct identity and collision rules for
individual Resource Hub imports, Canvas extraction, and backup restore.

#### Scenario: Import colliding individual Brew

- **WHEN** the Resource Hub imports an individual Brew whose name already
  exists for the same resource type
- **THEN** it creates a new Brew copy
- **AND** it applies the existing case-insensitive copy suffix behavior

#### Scenario: Extract Canvas embedded resources

- **WHEN** the user imports resources embedded in a Canvas
- **THEN** the system adds only resources whose type and name are not already
  present
- **AND** it does not rename or duplicate matching embedded resources

#### Scenario: Restore backup Brew

- **WHEN** a valid backup contains a Brew with an existing Brew ID
- **THEN** restoring the backup replaces the Brew with that ID using the
  existing storage behavior

#### Scenario: Restore backup Canvas

- **WHEN** a valid backup contains a Canvas session
- **THEN** restoring the backup imports that session through the existing
  Canvas copy behavior

### Requirement: Resource Hub workflow feedback

The system SHALL expose explicit busy, success, and failure state for individual
imports, Canvas imports, backup operations, template downloads, and library
operations.

#### Scenario: Workflow is busy

- **WHEN** a Resource Hub workflow is performing an asynchronous operation
- **THEN** its conflicting controls communicate and enforce the busy state
- **AND** other non-conflicting Resource Hub information remains available

#### Scenario: Workflow completes

- **WHEN** a Resource Hub operation succeeds or fails
- **THEN** the user receives a visible accessible result
- **AND** the result identifies the operation rather than presenting an
  ambiguous global status

#### Scenario: Use Resource Hub on a narrow viewport

- **WHEN** the Resource Hub is used on a supported mobile viewport
- **THEN** file, library, Canvas, backup, and template controls remain readable
  and operable without horizontal page overflow

### Requirement: Safe browser downloads

The system SHALL clean up temporary browser objects used for resource,
template, and backup downloads.

#### Scenario: Download JSON document

- **WHEN** a workflow downloads a generated JSON document
- **THEN** the browser receives the owning workflow's filename and serialized
  payload
- **AND** the temporary anchor and object URL are cleaned up after the attempt

#### Scenario: Download dispatch throws

- **WHEN** browser download dispatch fails after an object URL is created
- **THEN** the temporary object URL is still revoked
- **AND** the owning workflow receives a typed failure

### Requirement: Intentional Next.js client boundaries

The system SHALL retain Server Component route boundaries and isolate
interactive browser behavior inside explicit Client Components and pure
helpers.

#### Scenario: Render Workshop route

- **WHEN** a Workshop route chooses a creator schema
- **THEN** the route passes serializable creator configuration to the Client
  Component
- **AND** the client graph does not require a runtime import of every creator
  schema solely to render one creator

#### Scenario: Render primary workflows

- **WHEN** the Workshop or Resource Hub initially renders
- **THEN** its primary interactive UI remains server-renderable through the
  normal Client Component boundary
- **AND** it does not depend on `ssr: false` to conceal browser-only code

### Requirement: Behavior-focused regression coverage

The system SHALL verify the refactor through pure, component, integration, and
browser-level regression coverage.

#### Scenario: Verify transfer modules

- **WHEN** the transfer test suites run
- **THEN** they cover current and legacy individual resources, templates,
  Canvas inspection, missing images, backups, detection, and public facade
  exports

#### Scenario: Verify Workshop interactions

- **WHEN** Workshop component and integration tests run
- **THEN** they cover canonical draft editing, saved and new identity,
  specialized editors, validation, save, export, image export orchestration,
  and Canvas handoff

#### Scenario: Verify Resource Hub interactions

- **WHEN** Resource Hub component and integration tests run
- **THEN** they cover file selection, detection, identity collisions, library,
  Canvas, backup, templates, busy state, and error feedback

#### Scenario: Verify representative browser flows

- **WHEN** browser regression runs at supported desktop and mobile viewports
- **THEN** representative adversary, equipment, Colossus, and Resource Hub
  flows remain functional and visually usable

### Requirement: Resource Hub detects and routes character files
The Resource Hub SHALL detect a portable character file, in its `dagacorazon-character` envelope or as a bare canonical record, using the canonical focused parsers, and SHALL route it to the character import workflow. Detection SHALL remain a classification without storage mutation. A character file that needs no repair SHALL import immediately as a new copy; one that needs repair SHALL wait for the player's confirmation before any storage mutation.

#### Scenario: Drop a clean character file
- **WHEN** the user drops a structurally valid character file
- **THEN** the Hub adds it as a new character and reports its name as imported

#### Scenario: Drop a character file that needs repair
- **WHEN** the user drops a character file whose repair report is not empty
- **THEN** the Hub shows the report with import and cancel actions and changes no storage until the user chooses

#### Scenario: Drop a character file that cannot be repaired
- **WHEN** the user drops a character file that is rejected
- **THEN** no storage mutation occurs and the Hub presents an accessible typed failure message that points to the character template

### Requirement: Resource Hub exports characters and the character template
The Resource Hub SHALL list stored characters with a download for each, and SHALL offer an empty character template alongside the other templates. The template SHALL be the portable envelope around an empty canonical record and SHALL import without a repair report.

#### Scenario: Download the character template and load it back
- **WHEN** the user downloads the character template and drops the unchanged file
- **THEN** the Hub imports an empty character without a repair report

### Requirement: Full backup carries characters
The full backup SHALL include stored characters in an optional `characters` field of the `dagacorazon-backup` version 1 contract, with damaged stored entries included as their raw values. A backup without that field SHALL restore as before. Restoring SHALL replace a stored character that has the same ID, add the others, apply strict structural validation without repair, and report characters that fail through the existing partial-failure result without rolling back earlier restores.

#### Scenario: Export and restore a backup with characters
- **WHEN** the user exports a full backup holding two characters and restores it in an empty browser
- **THEN** both characters exist with their original IDs, selections and marks

#### Scenario: Restore a backup without characters
- **WHEN** the user restores a `dagacorazon-backup` version 1 document that has no `characters` field
- **THEN** Workshop items and Canvas sessions restore as before and stored characters are unchanged

#### Scenario: Restore a backup holding an invalid character
- **WHEN** a backup holds one valid character and one that fails structural validation
- **THEN** the valid character is restored and the result reports one failed character

