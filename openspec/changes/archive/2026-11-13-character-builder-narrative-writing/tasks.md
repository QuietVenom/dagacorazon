## 1. Source and content audit

- [x] 1.1 Compare supplied Description, Background, Experience, and Connection guidance with `content/daggerheart-srd/v1.0/02-character-creation.md`; record rule/copy differences and use the English SRD for mechanics and official examples.
- [x] 1.2 Check all nine Classes' Background and Connection question sets and en/es/pt-BR fallbacks against the existing question catalog and Class SRD; keep prompt order stable and glossary terms consistent.
- [x] 1.3 Prepare concise inline guidance and complete localized floating-guide content for Background, Experiences, and Connections, including Hope cost, two initial `+2` Experiences, optional narrative answers, and official example categories.

## 2. Narrative record and migration

- [x] 2.1 Add typed optional prompt-response records with Class/prompt provenance and bounded custom-question/answer text; validate and provide atomic update, clear, and correction commands without changing Experience mechanics.
- [x] 2.2 Version and migrate older character records without parsing or dropping existing description, Background, or Connection prose; retain recovery behavior for malformed records.
- [x] 2.3 Preserve and surface prior-Class answers after a Class change and re-resolve official prompt labels on locale change; test reload and independent edits.

## 3. Builder writing flow

- [x] 3.1 Improve Getting Started Description with a generous labelled textarea, brief optional inspiration, and visible save state without making Description required.
- [x] 3.1a Guide Description with five optional, independently saved phrase prompts and class-agnostic example ideas (record v10), keeping the freeform description and showing the phrases on the Sheet.
- [x] 3.2 Present Background's three Class questions as optional answer cards plus custom writing, including prompt replacement, earlier-Class responses, and a no-Class state.
- [x] 3.3 Present Connections as optional collaborative prompt-answer cards plus custom writing, including explicit freedom to decline/rewrite prompts and earlier-Class responses.
- [x] 3.4 Improve the two Experience slots with visible `+2` values, compact official example groups, specific-name guidance, and the existing atomic save/clear behavior; do not auto-reject broad wording or infer abilities.
- [x] 3.5 Reuse `RulesGuide` for long Background, Experience, and Connection guidance; keep the main forms concise and verify modal dismissal, focus return, scrolling, and no state mutation.

## 4. Sheet and verification

- [x] 4.1 Show description, prompt responses, legacy/freeform Background, and Connections in the Sheet Details area without duplication or executable interpretation; leave Experiences in their mechanical section.
- [x] 4.2 Add regression tests for migration, Class/locale changes, partial answers, corrections, Experience `+2` preservation, guide behavior, and Sheet projection.
- [x] 4.3 Verify real Builder → save/reload → Sheet flows for Ranger and another Class in en/es/pt-BR, including keyboard and 390/1024/1440-pixel layouts, 44-pixel controls, long writing, and no horizontal overflow.
- [x] 4.4 Run repository tests, lint, typecheck, production build, and `openspec validate character-builder-narrative-writing --strict`; review the final diff without staging unrelated changes.
