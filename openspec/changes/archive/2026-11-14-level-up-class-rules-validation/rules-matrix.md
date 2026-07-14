# Level Up rules verification matrix

The preceding audit ran 77 existing tests successfully and reproduced the failures below without modifying application code. The "Result" columns record what the implementation now verifies; see verification.md for the commands and counts.

## Sources

Start with `content/daggerheart-srd/v1.0/index.md`.
- `core-mechanics/leveling-multiclassing.md`: Tier achievements, two Advancements, Trait clearing, Domain cards and Multiclass half-Level ceiling.
- `core-mechanics/combat-and-attacking.md`: maximum 12 HP and Stress, thresholds.
- `core-materials/classes/{bard,druid,guardian,ranger,rogue,seraph,sorcerer,warrior,wizard}.md`: source for each corresponding row below.
- Official confirmation: https://www.daggerheart.com/wp-content/uploads/2025/09/Daggerheart-SRD-9-09-25.pdf (HP/Stress maximums).
- Class-sheet checkbox counts: **established.** Source: "Character Sheets and Guides" PDF dated Aug 25, 2026 (22 pages, SHA-256 `419c805c…5e6a60f`), guide pages 2, 6, 8, 11, 13, 15, 17, 19, 21. Audited in `class-sheet-source-audit` through two text-layer extractions, two OCR engines, a vector census of the checkbox shapes, three blind vision reads per class, two independent adversarial validators, and a lead sweep. All nine classes print the same limits, and they equal the catalog: Traits 3, Hit Points 2, Stress 2, Experiences 1, Domain Card 1, Evasion 1 per Tier; Subclass 1, and Proficiency and Multiclass as one two-slot choice each, in Tiers 3 and 4 only. The verified facts are kept in `resources/character-creation/class-sheet-audit.json` and `pnpm cards:check` now compares the catalog against them. Full evidence: `openspec/changes/class-sheet-source-audit/audit-report.md`.
- The same audit found three places where the sheets' wording differs from the SRD prose (a per-option Level cap on the additional Domain Card, "any from the previous tier", and what Multiclass crosses out). They are reported there for a decision and are not applied here.

## SRD references used

| Rule | Source in `content/daggerheart-srd/v1.0/` |
| --- | --- |
| Tiers 1 / 2–4 / 5–7 / 8–10 | `core-mechanics/leveling-multiclassing.md`, "Leveling Up" |
| Experience +2 and Proficiency +1 at 2/5/8; clear marked Traits at 5/8 | same, "Step One — Tier Achievements" |
| Two Advancements from the Tier or below; Trait marks last "until the next tier" | same, "Step Two — Advancements" |
| Experience Advancement targets "two Experiences on your character sheet" | same, "Step Two — Advancements" |
| +1 to all damage thresholds per Level | same, "Step Three — Damage Thresholds" |
| One Domain Card at Level or lower; Multiclass Domain at half Level | same, "Step Four — Domain Cards" and "Multiclassing" |
| Multiclass from Level 5, two Advancement slots, once | same, "Step Two" and "Multiclassing" |
| Prepared / Accomplished / Brilliant: "Take an additional domain card of your level or lower from a domain you have access to" | `core-materials/classes/wizard.md`, "School of Knowledge" |
| Companion training per Level; Expert/Advanced Training; Companion Experience | `core-materials/classes/ranger.md`, "Beastbound" and "Leveling Up Your Companion" |
| Hit Point and Stress maximum of 12 | `core-mechanics/combat-and-attacking.md`; official SRD PDF linked above |

## Shared acceptance matrix

Apply to all nine classes at Levels 1, 2, 4, 5, 7, 8, and 10, with both Subclass branches. Test ordinary acquisition, valid Multiclass access, and editing a Level before its Multiclass acquisition. Include raising/lowering/reloading and primary-class corrections.

| Rule | Expected | Prior audit | Result |
| --- | --- | --- | --- |
| Tier achievements | Experiences +2 and Proficiency +1 at 2/5/8; clear Trait marks at 5/8 | Trait mark window fails | Pass (all 18 branches × 7 Levels) |
| Advancement budget | Two points, source-specific remaining checkboxes, two-point Proficiency/Multiclass | Existing tests pass; verify published counts | Pass; catalog confirmed against the published sheets |
| Trait reset | Reuse Agility/Strength at L5 with leftover Tier 2 option | Rejected incorrectly | Pass (Levels 5 and 8) |
| Trait protection | L5 Tier 2 and Tier 3 options cannot both increase same Traits | Both accepted incorrectly | Pass (rejected atomically) |
| Experience chronology | L2 cannot improve Experiences acquired at L5/L8; same-Level Experience eligible | Future references accepted | Pass (selector, command, assessment, projection) |
| Normal Domain slot | Multiclass domain available up to ceil(acquisition Level / 2) | Missing from selector | Pass (selector and command; not retroactive) |
| Automatic statistics | Thresholds increase by Level; optional Proficiency totals at most 6 absent special effects | Existing projection reviewed | Pass (thresholds and automatic Proficiency per Level) |
| Capacities | HP/Stress at most 12, including modifiers and resource operations | Guardian/Seraph reach 13 HP | Pass (base 7 classes, passive ancestry modifiers, legacy overflow) |
| Persistence | All corrections atomic, reloadable, reversible; invalid legacy choices remain correctable | New cases required | Pass (JSON round trip, migration, hide/restore Level, Class change) |

## Class-specific acceptance matrix

| Class | Specific checks beyond shared rules | Status before implementation | Result |
| --- | --- | --- | --- |
| Bard | Rally d6 to d8 at L5; Wordsmith Mastery d10; both upgrade sequences | Definitions reviewed, targeted verification required | Rally d6 → d8 at Level 5 verified; Wordsmith Mastery d10 covered by the existing subclass test; both upgrade sequences pass |
| Druid | Beastform available Tier updates at 2/5/8; both Warden branches retain deterministic upgrades | Tier guard reviewed, boundary verification required | Beastform options grow at each Tier and never exceed the Tier; both upgrade sequences pass |
| Guardian | Unstoppable d4 to d6 at L5; both branches; 7 base HP cannot grow to 13 | HP failure reproduced | Unstoppable d4 → d6 at Level 5 verified; 13th Hit Point rejected; both sequences pass |
| Ranger | Beastbound training per gained Level, Expert +1/Advanced +2 at source acquisition, Experiences at 2/5/8; Wayfinder has no Companion requirements | Ordinary Beastbound tests pass; Multiclass ambiguity below | Beastbound requirements present at every Level, absent for Wayfinder; bonus training covered by the guided Level Up tests. Multiclass case unresolved, see below |
| Rogue | Sneak Attack dice scale with Tier as visible manual guidance; both upgrade branches | Manual coverage is intentional, not a missing auto-roll | Sneak Attack confirmed manual with a rationale and no automatic roll; both sequences pass |
| Seraph | Spellcast-derived Prayer Dice; Devout deterministic use increment and manual extra-die rule; 7 base HP cap | HP failure reproduced | Prayer Dice capacity references the Spellcast trait; 13th Hit Point rejected; Devout's extra die stays manual text; both sequences pass |
| Sorcerer | Elemental Origin/Primal Origin Foundation → Specialization → Mastery eligibility and retained feature definitions | No special extra Level choice found; verify sequences | Both Foundation → Specialization → Mastery sequences pass; out-of-order and cross-branch upgrades rejected |
| Warrior | Combat Training references Level; both upgrade branches and Proficiency-dependent Slayer capacity | Definition reviewed, targeted verification required | Combat Training references the character's Level; both sequences pass. Slayer capacity not separately re-verified here |
| Wizard | School of War upgrades; Prepared/Accomplished/Brilliant each grant one independent eligible card, including Multiclass Prepared | Missing grant requirements confirmed | Prepared, Accomplished, and Brilliant each grant one independent card, including Prepared through Multiclass; School of War declares none |

## Ambiguity requiring explicit resolution

The current Companion budget and requirements use attained character Levels even when Beastbound is acquired later through Multiclass. The prior review did not establish whether official rules intend retrospective training/Experiences. Obtain authoritative clarification or record a project adjudication before changing this behavior. Do not add new assumptions to the five confirmed corrections.

**Status: unresolved, behavior unchanged.** The SRD says only "When your character levels up, choose one available option for your companion" and "Whenever you gain a new Experience, your companion also gains one"; it does not say what a Companion gained at Level 5 or later receives for earlier Levels. No authoritative clarification was obtained. This change therefore leaves the existing policy in place (budget and requirements counted from attained Levels) and does not test or claim either interpretation for a Multiclass Beastbound. A project adjudication is needed before changing it.
