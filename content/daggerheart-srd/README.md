# Daggerheart SRD Reference

This directory contains a linked Markdown reference derived from the official
**Daggerheart System Reference Document 1.0**. It is stored in the repository
for rules-aware development and may later serve as the content source for an
in-app rules reference.

## Provenance

- **System:** Daggerheart
- **SRD version:** 1.0
- **Language:** English
- **Repository path:** `content/daggerheart-srd/v1.0/`
- **Added to this repository:** 2026-07-13
- **Official source:** <https://www.daggerheart.com/srd/>
- **License:** Darrington Press Community Gaming License
- **License source:** <https://darringtonpress.com/license/>

The Markdown collection reorganizes the source document into smaller linked
references for navigation and focused lookup. The official SRD remains the
authoritative source when exact wording or a possible rules discrepancy must be
verified.

## How to use this reference

Start at [`v1.0/index.md`](v1.0/index.md). The index maps the collection by
rules area and should be used to open only the documents relevant to a task.

Each document includes YAML frontmatter with a stable `id`, title, content
type, tags, source pages, and related documents. Internal links use wikilink
syntax:

```md
[[document-id]]
[[document-id|display-label]]
```

Links resolve against frontmatter `id` values rather than filesystem-relative
paths. A future web renderer must transform these wikilinks into application
URLs before displaying the documents.

## Localization

English is the canonical SRD language currently stored here. Do not translate
mechanical terms ad hoc. Any Spanish or Brazilian Portuguese UI or content
derived from the SRD must follow the canonical terminology in
`.codex/skills/daggerheart-localization/references/glossary.md`.

If localized SRD editions are added later, preserve the stable document IDs so
equivalent sections can be matched across languages.

## License and attribution

This repository reference includes materials from the Daggerheart System
Reference Document 1.0, © Critical Role, LLC, under the terms of the Darrington
Press Community Gaming License.

Only material identified as Public Game Content by the applicable license
should be added here. Do not add material from the full core rulebook, official
artwork, logos, or other protected sources unless their terms explicitly permit
that use.

Structural splitting, navigation metadata, link normalization, transcription
corrections, or other repository-specific modifications should be documented
and must not be presented as changes made by Darrington Press or Critical Role.
