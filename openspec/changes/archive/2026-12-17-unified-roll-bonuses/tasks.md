## 1. Pin today's behaviour

- [x] 1.1 The existing suite pins the requests that must not change (1513 tests before the change, all kept or updated by a ruling); no separate characterization file
- [x] 1.2 Source check, seen failing first: no member access to the five roll stats outside the module and the projection

## 2. Resolved stats

- [x] 2.1 Failing tests: Overwhelming Aura on resolves stats; every catalog card with each toggle and mode on resolves stats; Deadly Focus on makes Bolt Beacon roll one more die
- [x] 2.2 Stat resolution defers modifiers that reference a derived value; card expressions read Level, Proficiency, and tier from the card-aware stats
- [x] 2.3 A numeric expression reads the current value of a step die of its feature

## 3. The module, totals unchanged

- [x] 3.1 `lib/roll-bonuses.ts`, a leaf: Duality and damage answers with named, valued parts; unit tests
- [x] 3.2 Weapon-scoped attack effects honor their switch; range and value stat on an attack effect stay dormant (no equipment declares one)
- [x] 3.3 Move the producers: Traits; weapon, Beastform, and unarmed; card rolls; the Companion (delete the D10 copy); the Beastform feature roll
- [x] 3.4 1.1 equal; 1.2 passes

## 4. What a roll declares

- [x] 4.1 Types and validation: required `attack` on a Spellcast Roll; card `attack` rolls with a stated or free trait; weapon scope, range, and trait value on a card's `damageRolls` modifier
- [x] 4.2 Curation: the 76 Spellcast Rolls per `decisiones.md` 2; second roll for Telekinesis and Ice Spike; Chokehold, Spellcharge, Twilight Toll, and Create Construct's damage as Feature Rolls; Attack Rolls for Elemental Breath, Long Tongue, Fangs, Ground Pound; Body Basher, Cruel Precision; Force of Nature; Unstoppable; Wild Surge re-declared; regenerate and `pnpm cards:check`
- [x] 4.3 Labels in en, es, pt-BR for "Spellcast Roll (Attack)", the new rolls, and Wild Surge's states; restamp translations
- [x] 4.4 `lib/card-declared-rules.test.ts`: text that adds dice to another damage roll declares no Damage Roll

## 5. The bonuses that were missing, each with a test that fails first

- [x] 5.1 A Spellcast Roll (Attack) and a card Attack Roll take the bonus to attack rolls
- [x] 5.2 Companion Attack takes the bonus to attack rolls; Companion damage is a Damage Roll of its type with Proficiency for damage
- [x] 5.3 A Beastform's bonus to damage rolls is a projected damage bonus while the form lasts; the form's plate total unchanged
- [x] 5.4 Body Basher and Cruel Precision on the weapon's damage; Force of Nature, Unstoppable, Wild Surge
- [x] 5.5 The unarmed Attack Roll and the free-trait choice in the dice interface
- [x] 5.6 The matrix test: one character with +1 from every source, every producer asserted

## 6. What the Sheet shows

- [x] 6.1 Card preview from the runtime's dry run; `action-control.tsx` computes nothing
- [x] 6.2 Breakdown rolls section by kind from the module's parts; unarmed and Companion rows
- [x] 6.3 Companion panel with numbers and named bonuses
- [x] 6.4 Copy in en, es, pt; component tests; the UI skill's component reference

## 7. Documents and checks

- [x] 7.1 `AGENTS.md` names the module; `findings.md` D12 to D15 closed
- [x] 7.2 Types, lint, tests, build, `pnpm cards:check`, `openspec validate --strict`

## 8. Review

- [x] 8.1 In the app at 1440, 1024, 768, and 390 px
- [x] 8.2 Owner reviews in the app (closed by the owner's instruction of 2026-12-16 to complete the tasks and archive)
