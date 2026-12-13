---
name: daggerheart-localization
description: Use when translating or reviewing Daggerheart terms between English, Spanish, and Brazilian Portuguese in JSON resources, UI labels, dropdowns, filters, docs, or game text. Defines canonical equivalents for ranges, adversary roles, scene types, and recurring mechanical terms so translations stay consistent and enum-backed UI does not drift.
---

# Daggerheart Localization

## Overview

This skill is the canonical glossary for Daggerheart localization in this repository.
Use it to keep translations stable across resources, UI copy, and enum-backed controls.

## When To Use

Use this skill when any task involves:

- translating Daggerheart JSON resources or SRD-derived text
- localizing UI labels, dropdown options, filters, chips, or tables
- reviewing terminology drift in `en`, `es`, and `pt-BR`
- deciding how to render ranges, adversary roles, scene types, or core mechanics
- translating or validating card text, feature rules, or guides, where meaning depends on the game setting
- checking whether a term should stay in English because it is an internal enum

## Workflow

1. Preserve schema and storage values.
   If code or persisted data uses English enum values such as `Melee`, `Very Close`, `Bruiser`, or `Minion`, keep those raw values in English unless the schema is explicitly being migrated.
   Localize the user-facing label only.

2. Read [references/glossary.md](references/glossary.md) before translating.
   It is the source of truth for canonical equivalents.

3. Use glossary terms exactly.
   Do not improvise variants such as `cuerpo-a-cuerpo` vs `melee`, `bravucón` vs `bruto`, or `atirador` vs `à distância` unless the glossary explicitly allows it.

4. Preserve Daggerheart tone.
   Favor editorial fantasy language, but do not replace canonical mechanical terms with looser prose.

5. Keep project conventions stable.
   If an older file uses a conflicting translation, prefer the glossary going forward and flag the file for cleanup instead of spreading the inconsistency.

## Translation Rules

- For UI selects and filters:
  Keep the internal option value in English.
  Translate only the displayed label per locale.

- For JSON resource keys:
  Preserve structural keys such as `tier`, `features`, `difficulty`, `name`, `description`.
  Translate only the string values those keys hold.

- For proper nouns and named stat blocks:
  Prefer existing project-localized names from the repository when they already exist.

- For missing terms:
  Preserve the English source term and add it to the glossary instead of inventing an ad hoc translation in one file.

## Translating Game Text

Translating sentences (card text, features, guides, stat blocks) is more than mapping terms. Before translating or validating any Daggerheart text:

1. Read [references/translation-context.md](references/translation-context.md). The text belongs to a fantasy tabletop RPG; resolve what each word refers to in that setting before translating it ("magazine" on a weapon is `cargador`, not `revista`), keep the mechanics identical, and report doubt instead of guessing.
2. Classify every non-trivial choice with [references/decision-levels.md](references/decision-levels.md) (D0–D3). Owner decisions never stop the work: they are grouped in one temporary decisions document per batch, in Spanish.
3. For card content, follow [references/translation-pipeline.md](references/translation-pipeline.md): a script and a sense scout build one context pack per batch, Spanish is translated and validated first, Portuguese follows from the English source with the validated Spanish as reference, and only the orchestrator writes files.

Mechanics are never translated or duplicated: they live once in `resources/cards/definitions/`, and each language version holds text only, linked by card ID and feature ID.

## References

- Canonical term mappings: [references/glossary.md](references/glossary.md)
- Translation rules in fantasy TTRPG context and the false-friends register: [references/translation-context.md](references/translation-context.md)
- Decision levels and the decisions-document template: [references/decision-levels.md](references/decision-levels.md)
- Batch pipeline, context pack, findings format, stage task template: [references/translation-pipeline.md](references/translation-pipeline.md)
- Role briefs for the sense scout, translators, and validator: [references/roles/](references/roles/)
- Machine-checked glossary terms: [references/required-renderings.json](references/required-renderings.json)
- What each stage taught and what changed: [references/lessons.md](references/lessons.md)
