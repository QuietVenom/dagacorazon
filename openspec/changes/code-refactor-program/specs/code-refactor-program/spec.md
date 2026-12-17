## ADDED Requirements

### Requirement: A refactor is done in a child change of its own
Each refactor of an area of the code SHALL be carried out in its own OpenSpec change, named in the tasks of the program's mother change. The mother change SHALL hold the program's tasks and order and SHALL change no code.

#### Scenario: A new area is refactored
- **WHEN** the refactor of the dice module starts
- **THEN** a child change exists for it with its own proposal, design, and tasks, and the mother change names it

### Requirement: A refactor preserves behaviour
A child change of the program SHALL NOT change what the player sees or what a stored record holds. It SHALL carry no feature and no bug fix. It SHALL state how it proves that behaviour is unchanged: the test suite passing before the first edit and after the last, and a validation list of the area walked in the app.

#### Scenario: A bug is found during a refactor
- **WHEN** a defect is found while refactoring
- **THEN** it is reported and fixed in a separate change, and the refactor does not include the fix

#### Scenario: A behaviour has no test
- **WHEN** code to be refactored has a behaviour that no test covers
- **THEN** a test of that behaviour is added and passes before the code is changed

### Requirement: A refactor names and resolves its tests
Each child change SHALL list, in its tasks, the test files that belong to the area it refactors, and SHALL resolve them in the same change: grouped by the module they test, renamed where a name changed, and merged where two files test the same thing. No test SHALL be deleted or weakened to make the refactor pass.

#### Scenario: A module is renamed
- **WHEN** a child change renames a module that has tests
- **THEN** its tasks name those test files, and the tests are moved and renamed with the module in the same change

#### Scenario: Two files test one thing
- **WHEN** two test files of the area cover the same module after the refactor
- **THEN** they are grouped into one, and every case they held still runs

### Requirement: A refactor covers the project's own code only
A child change SHALL cover all the code this project wrote for its area, wherever it lives. It SHALL NOT modify a library the project downloads; it changes how the project's code uses that library.

#### Scenario: The dice use a physics library
- **WHEN** the dice module is refactored
- **THEN** the project's own dice code is in scope, including the code that drives the physics library, and the library's files are unchanged

### Requirement: The pilot comes first and the skills learn from it
The dice module SHALL be the first area refactored. Before any other area is refactored, what the pilot taught SHALL be reviewed and applied to the `dagacorazon-code-architecture` and `dagacorazon-code-review` skills.

#### Scenario: The pilot is finished
- **WHEN** the dice module's child change is closed
- **THEN** the two skills are reviewed against what it taught before the next child change is opened

### Requirement: The Sheet and the Builder are analysed before they are refactored
The Character Sheet and the Character Builder SHALL be reviewed with the code review skill, without changing code, and the result SHALL be a list of high-level refactor tasks added to the mother change. Each of those tasks SHALL become a child change, in an order the owner approves.

#### Scenario: The analysis is delivered
- **WHEN** the analysis of the Character Sheet is finished
- **THEN** the mother change lists its refactor tasks, no code has changed, and the owner decides their order
