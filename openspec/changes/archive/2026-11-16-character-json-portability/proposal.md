## Why

A player character lives only in one browser's local storage. The parse and serialize contract exists, but no screen uses it: a player cannot download a character, keep a second version, or load one back, and the full backup leaves characters out. Reading is also all-or-nothing: one damaged record puts every character into recovery. Rule problems are already derived by assessment, but only the Builder shows them.

## What Changes

- Clone a character from the lobby as an independent copy with its own ID, named with a visible `[Clon]` tag. A character that still carries the tag cannot be cloned.
- Download one character as JSON from the lobby and from the Builder.
- Load character files in the Resource Hub, always as a new copy.
- Download an empty character template from the Resource Hub.
- Include characters in the full backup and restore them from it.
- Delete a character from the lobby after confirmation, so clones and loaded copies can be removed.
- Isolate a damaged stored character: the others keep working, the damaged one is shown in red with its problem, a raw download and a delete action.
- Show each character's build status in the lobby and on the Sheet: pending choices as normal progress, rule conflicts in red with a link to the Builder.
- When a loaded file carries content the app cannot accept, list it and ask before importing without it. Nothing is discarded silently and the source file is never changed.

Homebrew acceptance of that extra content is out of scope and stays a later change.

## Capabilities

### New Capabilities

- `player-character-portability`: cloning, downloading, loading and deleting characters, the portable character file, the repair report on load, and build-status marks outside the Builder.

### Modified Capabilities

- `character-card-persistence`: storage reads isolate damaged records instead of failing the whole collection.
- `workshop-resource-flows`: the Resource Hub detects and routes character files, offers the character template, and the full backup carries characters.

## Impact

- `lib/character-storage.ts`: per-record read results, raw preservation of damaged entries, delete.
- `lib/player-character-record-validation.ts`: shared shape tables reused by a new repair pass.
- New `lib/player-character-transfer.ts` (envelope, detection, repair report, clone, template).
- `lib/resource-transfer/` (detection, backups, contracts) and `lib/resource-import-planning.ts`.
- `components/character-lobby/`, `components/resources/`, the Builder shell and the Sheet container.
- No record schema change: version 14 stays. The backup format stays version 1 with an optional `characters` field.
