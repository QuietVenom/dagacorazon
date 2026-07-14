# Class sheet audit report

Status: complete. The three differences from current rules were decided by the user (see "Decisions").

## Source document

| Field | Value |
| --- | --- |
| File name | `Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf` |
| SHA-256 | `419c805cac68deb507134da25aed624668028ce91fe97a689b322b1955a6e60f` |
| Pages | 22, US Letter |
| PDF creator | Adobe InDesign 20.0 (Macintosh) |
| Created / modified (PDF metadata) | 2025-05-19 / 2026-08-25 |
| Classes present | The nine SRD core classes; no additional class |
| Tools | macOS 26.6.2 (PDFKit, Vision, Core Graphics), poppler 26.11.0, tesseract 5.5.4 (English data) |

The PDF and all working files live in a gitignored directory and are not committed.

Page map: guide pages 2 Bard, 6 Druid, 8 Guardian, 11 Ranger, 13 Rogue, 15 Seraph, 17 Sorcerer, 19 Warrior, 21 Wizard; class sheets 1, 3, 7, 9, 12, 14, 16, 18, 20; Druid Beastform pages 4–5 (not audited); Ranger Companion sheet 10; generic sheet 22 (not audited).

## Rounds

| Round | Who | What | Result |
| --- | --- | --- | --- |
| 0 | Sonnet | Tooling; text layer ×2, renders ×2, crops, OCR ×2, vector census | 224 option lines found; census assigned all 40 boxes on each guide page |
| 1 | Haiku ×27 | Three blind reads per class: whole page, per-Tier crops, per-option crops | All 216 box counts matched the census |
| 1b | Haiku ×5 | Companion page (2 reads) and class sheets (1 read per class) | Counts, Evasion, and Domains read; no printed Hit Point number found |
| 2 | Sonnet | Assembled 789 cells into an agreement matrix | 640 all-agree; 149 with a dissenting source; no box-count dissent |
| 3 | Haiku ×1 | Re-read the four Warrior frame cells | Frames present |
| 3b | Haiku ×3 | Counted solid and dashed Hit Point and Stress slots | Identical counts in all three reads |
| 4 | Opus ×2 | Independent adversarial check against the images | 0 rejected, 0 unsure on level-up cells |
| 5 | Lead | Full read of the level-up area of all nine classes, Companion training, and the Hit Point rows | Matches |

Extractors and validators were never given catalog values, SRD limits, or each other's answers. The lead compared with the catalog only after its own read.

## Level-up section

All nine classes print the same level-up section: same options, order, wording, box counts, and frames. Evidence: identical text-layer wording at every position; validator 2's per-class check; and seven of the nine level-up areas render to byte-identical images (Wizard differs only by sub-pixel antialiasing; Warrior is on a different page size and was read separately).

| # | Option | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| 1 | +1 to two unmarked character traits | 3 boxes | 3 | 3 |
| 2 | One Hit Point slot | 2 | 2 | 2 |
| 3 | One Stress slot | 2 | 2 | 2 |
| 4 | +1 to two Experiences | 1 | 1 | 1 |
| 5 | Additional domain card | 1, "(up to level 4)" | 1, "(up to level 7)" | 1, no cap printed |
| 6 | +1 Evasion | 1 | 1 | 1 |
| 7 | Upgraded subclass card | not printed | 1 | 1 |
| 8 | Increase Proficiency | not printed | 2 boxes in one frame | 2 boxes in one frame |
| 9 | Multiclass | not printed | 2 boxes in one frame | 2 boxes in one frame |

A framed pair is read as one choice that spends both of the Level's two options. That reading rests on the SRD ("you must spend two advancements and mark both level-up slots"); the sheet itself only draws the frame.

Other printed text relevant to rules:

- Tier 2 intro: "Choose two options from the list below and mark them." Tiers 3 and 4: "Choose two options from the list below or any from the previous tier and mark them."
- Tier Achievement banners: Level 2 Experience +2 and Proficiency +1; Levels 5 and 8 add "clear all marks on character traits".
- Upgraded subclass card: "Then cross out the multiclass option for this tier."
- Multiclass: "then cross out an unused 'Take an upgraded subclass card' and the other multiclass option on this sheet."

### Agreement

| Fact | Cells | Verified | How |
| --- | --- | --- | --- |
| Box count | 216 | 216 | Census, three vision reads, two validators, lead: no dissent anywhere |
| Framed | 216 | 216 | Same; 4 Warrior cells had one dissenting whole-page read, overruled by the census, two other reads, the targeted re-read, both validators, and the lead |
| Wording | 216 | 216 | Two text layers and three vision reads identical; both validators confirmed; OCR differences ruled recognition errors |

OCR differences, all ruled recognition errors by validator 1 against the crops: dropped final periods; "evel" for "level"; "uparaded" for "upgraded"; "unusec"; "qains" for "gains"; "toa" for "to a"; "a6," for "a 6,"; checkbox squares read as "•LL", "]o•", "l|", "1", "|"; truncated Multiclass and Subclass lines in the Vision output.

Cosmetic differences that are not disputes: the page prints "TIER N:" in capitals with an en dash and curly quotes; the text layer carries mixed case, a hyphen, and straight quotes.

One extractor output file (`sorcerer-tiers.json`) had two stray trailing characters; the first complete JSON value was used and nothing else discarded.

## Companion sheet (page 10)

Instruction printed above the list: "When your character levels up, choose one available option for your companion from the following list and mark it here."

| Option | Boxes |
| --- | --- |
| Intelligent | 3 |
| Light in the Dark | 1 |
| Creature Comfort | 1 |
| Armored | 1 |
| Vicious | 3 |
| Resilient | 3 |
| Bonded | 1 |
| Aware | 3 |

All eight verified (census, two vision reads, two validators, lead). The text layer mis-split option 2's name and description because its description sits beside a Hope-slot graphic; both validators and both vision reads give the printed text, and no count is affected. Three shapes the census left unassigned are margin markers, not checkboxes. The page also shows Companion Evasion "Start at 10" and a Stress row of 3 solid and 3 dashed slots.

## Class sheets

| Class | Domains | Evasion | Solid Hit Point slots |
| --- | --- | --- | --- |
| Bard | Grace, Codex | 10 | 5 |
| Druid | Sage, Arcana | 10 | 6 |
| Guardian | Valor, Blade | 9 | 7 |
| Ranger | Bone, Sage | 12 | 6 |
| Rogue | Midnight, Grace | 12 | 6 |
| Seraph | Splendor, Valor | 9 | 7 |
| Sorcerer | Arcana, Midnight | 10 | 6 |
| Warrior | Blade, Bone | 11 | 6 |
| Wizard | Codex, Splendor | 11 | 5 |

Evasion is printed as "Start at N". No sheet prints a Hit Point number: each Hit Point row draws 12 slots, the first N with a solid outline and the rest dashed. N is recorded as starting Hit Points; that is a reading of the drawing, agreed by three vision reads, both validators, and the lead. Every sheet's Stress row draws 6 solid and 6 dashed slots.

The lead read the Hit Point rows but not the rest of the class sheet pages; Evasion and Domains rest on the two text layers, one vision read, and both validators.

## Comparison with the catalog

Run after verification. `pnpm cards:check` reports 243 facts matching and none skipped.

| Catalog value | Sheets | Result |
| --- | --- | --- |
| Marks per source Tier: Traits 3, Hit Points 2, Stress 2, Experiences 1, Domain Card 1, Evasion 1 | Same in Tiers 2, 3, 4 | Match |
| Subclass 1, Proficiency 1, Multiclass 1 in Tiers 3 and 4 only | Same; absent from Tier 2 | Match |
| Proficiency and Multiclass cost both Advancement slots | Two boxes in one frame | Match |
| Starting Evasion, Hit Points, Domains per class | Same for all nine | Match |
| Companion training maximums (`lib/ranger-companion.ts`) | Same for all eight | Match |
| Hit Point and Stress maximum of 12 | Both rows draw 12 slots | Consistent |

Task 1.1 of `level-up-class-rules-validation` asked whether the catalog's checkbox limits match the published sheets. They do.

## Differences from current rules

Each was put to the user; the outcomes are under "Decisions".

1. **Additional Domain Card Level cap.** The Tier 2 option prints "(up to level 4)" and the Tier 3 option "(up to level 7)"; Tier 4 prints none. Current rules limit the card only by the Level at which the Advancement is taken. They differ when a later Level spends a leftover lower-Tier option: for example a Level 6 character using an unused Tier 2 option may take a Level 6 card today, while the sheet limits that option to Level 4. The SRD prose says "at or below your level" with no per-option cap. Evidence: both text layers, three vision reads, both validators, the lead, all nine classes.
2. **Which earlier options a Tier may use.** The sheets say Tiers 3 and 4 may choose "any from the previous tier". The SRD says "from your tier or below". Read literally, the sheet would not let a Tier 4 Level use a leftover Tier 2 option. Current rules follow the SRD.
3. **What Multiclass crosses out.** The sheet says to cross out "an unused 'Take an upgraded subclass card'" and "the other multiclass option on this sheet". The SRD says to cross out the upgraded subclass option "in this tier" and all other Multiclass options. The catalog excludes Subclass and Multiclass within the same source Tier, following the SRD. The sheet's "an unused" does not name the Tier.

Not resolved by the sheets: what a Companion gained through a Multiclass at Level 5 or later receives for earlier Levels. The Companion sheet's instruction says only that an option is chosen when the character levels up.

## Decisions

- **Difference 2 ("any from the previous tier"): keep the SRD reading, no change.** Decided by the user with evidence from the official Demiplane character builder: its Advancement counters are cumulative across Tiers. With one Trait Advancement taken at Level 2, Level 5 shows Traits 1/6 and Level 8 shows 1/9, so an unused Tier 2 box remains spendable in Tier 4. That is the SRD's "from your tier or below" and what the Builder already does. The sheet's "previous tier" is not read as excluding earlier Tiers.
- **Difference 1 (additional Domain Card Level cap): apply the sheet's cap.** Approved by the user. The Tier 2 option takes cards up to Level 4 and the Tier 3 option up to Level 7; Tier 4 has no cap of its own. The cap is an additional limit: the card must still be at the character's Level or lower. Implemented as `cardLevelCapBySourceTier` in the creation catalog, enforced by assessment (reason `domain-card-above-tier-cap`), applied in the selector, and compared with the mapping by `pnpm cards:check`. A saved card above the cap stays owned and is reported for correction.
- **Difference 3 (what Multiclass crosses out): same rule, keep the SRD, no change.** Decided by the user. The sheet's "cross out an unused 'Take an upgraded subclass card'" and the SRD's "in this tier" describe one rule at different precision: the sheet does not say which unused box, and the SRD names the one in the Tier where Multiclass was taken. The Builder already applies the SRD wording.

Observed in the same Demiplane screens, relevant to difference 1: the additional Domain Card is not pooled like the other options. It appears as a separate entry per Tier, each 0/1 with its own range label and cap ("Levels 2–4 … up to Level 4", "Levels 5–7 … up to Level 7", "Levels 8–10" with no cap).

## Confirmations after the audit

- **Starting Hit Points:** the user confirmed that the solid-outlined slots are the starting Hit Points. The counts also equal the "Starting Hit Points" line of each SRD class document.
- **Framed pair:** the user confirmed that a framed pair must be spent together, using both of a Level's options.
- **Evasion and Domains:** compared with "Starting Evasion" and "Domains" in the nine SRD class documents (`content/daggerheart-srd/v1.0/core-materials/classes/`); all nine match the sheets, in the same Domain order.
- **Source removed:** the user deleted the PDF after the mapping was verified. `pnpm cards:check` still reports 243 matching facts from the committed mapping alone.

## Residual risk

- All layers read the same source file; an error in the published PDF itself would not be detected.
- Beastform pages, the generic sheet, and class feature text were out of scope.
