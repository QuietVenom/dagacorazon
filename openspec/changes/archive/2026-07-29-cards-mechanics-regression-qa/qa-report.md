# Cards Mechanics Regression QA Report

## Scope and Baseline

This regression protects the stable card catalog, runtime, persistence, and
reusable card-control contracts. It does not accept the provisional Character
Sheet as final and does not replace
`TODO(player-character-sheet-final-regression-qa)`.

Baseline before this change:

- `pnpm cards:check`: 279 card definitions and 24 Beastforms verified.
- `pnpm test`: 71 files and 395 tests passed.
- Catalog coverage: 353 card features (`39 structured`, `259 partial`,
  `55 manual`) plus 44 Beastform features (`7 structured`, `37 partial`).

## Curated Block Inventory

| Block | Cards | Features |
| --- | ---: | ---: |
| Ancestry | 18 | 36 |
| Class | 9 | 24 |
| Community | 9 | 9 |
| Foundation | 18 | 27 |
| Specialization | 18 | 24 |
| Mastery | 18 | 24 |
| Arcana | 21 | 21 |
| Blade | 21 | 21 |
| Bone | 21 | 21 |
| Codex | 21 | 41 |
| Grace | 21 | 21 |
| Midnight | 21 | 21 |
| Sage | 21 | 21 |
| Splendor | 21 | 21 |
| Valor | 21 | 21 |
| Beastform | 24 | 44 |
| Ranger Companion training | 1 | 8 |

`lib/card-mechanics-regression.test.ts` derives these totals from the canonical
definitions and fails on missing, extra, unaudited, incorrectly classified, or
unrationalized manual features. It also verifies the canonical source files
used by card, Beastform, and Ranger Companion content.

## Executable Coverage Matrix

The matrix in `lib/card-mechanics-regression.test.ts` inventories every
currently emitted:

- mechanic kind, mutable state kind, state operation, and lifecycle event;
- roll purpose, action trigger, condition kind, expression kind, and expression
  reference;
- action capability and placement policy.

Each inventory entry points to an existing regression suite. Exact comparison
against the emitted catalog means a new contract cannot be introduced silently:
the test fails until its shared behavior and matrix ownership are reviewed.

| Layer | Shared contract coverage | Targeted exceptions |
| --- | --- | --- |
| Catalog | block manifests, source provenance, feature coverage and manual rationale | Foundation, Specialization, Mastery, nine Domains, Beastforms, Ranger Companion |
| Runtime | mechanics, actions, bounds, conditions, expressions, lifecycle and player correction operations | dynamic Spellcast bounds, composed token spends, `vaultPermanent`, placement conditions and result-neutral rolls |
| Persistence | every emitted mutable state shape with non-default canonical round-trip | invalid definitions, versions, state, auxiliary references and recoverable storage |
| UI | actions, bounded state corrections, lifecycle, roll purposes, placement and disabled reasons | permanent Vault choices, Beastform, Companion and special panels |

## Gaps Closed

The audit found three missing cross-cutting protections:

1. Catalog suites had exact family and domain checks, but no single executable
   inventory that rejected a newly emitted contract without matrix ownership.
   The new catalog regression adds that boundary and a Foundation allowlist.
2. Runtime correction tests did not directly exercise all reusable
   player-correction operations for stored results, step dice, and dice pools.
   Directed positive and rollback cases now cover them within runtime bounds.
3. Full-record persistence did not round-trip non-default `stepDie` and
   `dicePool` values together with every other emitted state kind, and reusable
   card controls lacked a transversal DOM/keyboard check. Both gaps are now
   covered.

Equivalent cards remain covered through their shared primitive. Card-name
tests are retained only when the reviewed contract is an exception.

## Directed Verification

| Verification | Result |
| --- | --- |
| `pnpm cards:check` | Pass — 279 definitions and 24 Beastforms |
| Directed catalog suite | Pass — 6 files, 48 tests |
| Directed runtime, Companion, record, and storage suite | Pass — 10 files, 118 tests |
| Directed card UI and dice bridge suite | Pass — 10 files, 51 tests |

## Responsive Card-Control Review

The live `/personaje` card panel was reviewed at 390 × 844 px and
1440 × 1000 px:

- Neither the page nor the card section produced horizontal overflow.
- Card text, three-column desktop placement, stacked mobile placement, disabled
  explanations, and correction paths remained legible and reachable.
- Keyboard focus rendered a 2 px solid gold outline at both widths.
- All 37 rendered card controls had at least a 44 px interactive target. The two
  13 px native radio indicators were each wrapped by labels measuring 44 px or
  taller, so their effective targets satisfy the requirement.
- No browser console warnings or errors were reported.

This evidence accepts only reusable card controls, not the final Character
Sheet composition.

## Final Gates

| Gate | Result |
| --- | --- |
| `pnpm cards:check` | Pass — 279 definitions and 24 Beastforms |
| `pnpm test` | Pass — 72 files, 402 tests |
| `pnpm lint` | Pass |
| `pnpm exec tsc --noEmit` | Pass |
| `pnpm build` | Pass — 30 static pages generated |
| `openspec validate --all --strict` | Pass — 20 items |
| `git diff --check` | Pass |

The final diff contains only regression tests, this change's planning/evidence
artifacts, and the cards README status update. No production runtime, schema,
generated catalog, or provisional/final Character Sheet behavior changed.
