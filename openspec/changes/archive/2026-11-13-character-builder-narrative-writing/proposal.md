## Why

The Builder currently presents character description as an unframed text box and shows Class-specific Background and Connection questions separately from a single freeform answer. Experience guidance is similarly terse. This makes the narrative steps harder to understand and write in, even though the SRD treats them as flexible, player-authored parts of character creation.

## What Changes

- Give Description, Background, Experiences, and Connections a coherent mobile-first writing layout with useful in-context prompts, clear saved/editing states, and no mandatory narrative completion gate.
- Let players answer Class-specific Background and Connection prompts individually, skip or adapt them, and add their own freeform writing. Preserve existing authored text through a versioned, lossless migration and when the primary Class changes.
- Keep exactly two initial Experiences at `+2`; show compact SRD examples beside the inputs and put full rules, examples, Hope cost, and GM guidance in the existing floating Rules & guidance module.
- Put the longer SRD-grounded Background and Connection explanations in the same accessible floating module instead of long inline paragraphs. Treat the screenshots and supplied Demiplane text as UX/copy references; the repository's English SRD v1.0 remains the rules authority.
- Reflect the authored narrative coherently on the Character Sheet without treating prose as executable mechanics.

## Capabilities

### New Capabilities

- `player-character-narrative-authoring`: Optional, individually editable Background and Connection responses, custom narrative entries, persistence/migration, and Sheet presentation.

### Modified Capabilities

- `player-character-initial-builder`: Description guidance, narrative-section presentation, Experience guidance and examples, and accessible floating rules modules.

## Impact

Builder identity and narrative sections, Experience UI, localized copy, the existing RulesGuide component, Class narrative question content, canonical character record migration/validation, Character Sheet narrative display, and targeted tests. No new route, backend service, or automatic interpretation of player-authored text is required.
