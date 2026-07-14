## 1. Storage isolation

- [x] 1.1 Add failing tests: a collection with one damaged character returns the valid ones and a damaged entry; a save beside it keeps its raw value in place
- [x] 1.2 Return per-record results from the storage read and keep the collection-level recovery state for payloads that are not JSON or not an array
- [x] 1.3 Rebuild writes from valid records and untouched damaged raw values; stop blocking saves when another entry is damaged
- [x] 1.4 Add repository delete for valid records by ID and damaged entries by position, with tests
- [x] 1.5 Update the Sheet and Builder containers to explain a damaged character instead of reporting it as missing

## 2. Character transfer core

- [x] 2.1 Check whether a card owned by the record and referenced by no slot passes structural validation, and record the finding in the design
- [x] 2.2 Add the envelope serializer, the character template and detection of envelope and bare records, with round-trip tests
- [x] 2.3 Add `clonePlayerCharacter` with the localized `[Clon]` tag, the tagged-name check across languages and the typed rejection, with tests for independence, the blocked clone, rename unlocking and the numeric suffix
- [x] 2.4 Give the repair pass its own table of allowed fields, kept aligned with the validator by tests
- [x] 2.5 Add the repair pass with one test per repairable case, a rejection test per non-repairable case, and a rule-conflict file that imports unchanged

## 3. Resource Hub

- [x] 3.1 Extend detection and import planning with the character kind, including the repair report
- [x] 3.2 Add the confirmation state to the Hub controller and the report panel with import and cancel
- [x] 3.3 List stored characters with downloads and add the character template to the templates
- [x] 3.4 Add `characters` to the full backup export and restore, with tests for a backup without the field and one holding an invalid character
- [x] 3.5 Add localized result, failure and info copy in English, Spanish and Portuguese

## 4. Lobby, Builder and Sheet

- [x] 4.1 Add Clone, download and delete with confirmation to the lobby character card, with Clone disabled and explained while the name carries the tag
- [x] 4.2 Add the damaged character card with description, error path, raw download and delete
- [x] 4.3 Show build status on the lobby card: neutral progress for pending, error mark for invalid
- [x] 4.4 Add the download action to the Builder and the invalid-choices notice with a Builder link to the Sheet
- [x] 4.5 Add component tests for the lobby states and the Sheet notice

## 5. Close

- [x] 5.1 Verify in the browser at 390 px and desktop width, in English, Spanish and Portuguese: clone, the blocked clone and rename, download, load a clean file, load a file needing repair, cancel, a damaged stored character, backup export and restore
- [x] 5.2 Run lint, type check, tests and build
