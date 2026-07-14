# Starting Equipment source audit

Checked against Darrington Press's [Character Sheets and Guides, May 21, 2025](https://www.daggerheart.com/wp-content/uploads/2025/05/Character-Sheets-and-Guides-Daggerheart-May212025.pdf) and the repository's English Daggerheart SRD v1.0 (`02-character-creation.md`, `equipment/weapons.md`, `equipment/armor.md`, `equipment/consumables.md`, `equipment/loot.md`, and the nine class chapters).

| Class (guide page) | Suggested primary | Suggested secondary | Suggested armor | Class Item choices |
| --- | --- | --- | --- | --- |
| Bard (2) | Rapier | Small Dagger | Gambeson | Romance novel / letter never opened |
| Druid (6) | Shortstaff | Round Shield | Leather | Bag of rocks and bones / strange pendant found in the dirt |
| Guardian (8) | Battleaxe | — | Chainmail | Mentor's totem / secret key |
| Ranger (11) | Shortbow | — | Leather | Trophy from first kill / seemingly broken compass |
| Rogue (13) | Dagger | Small Dagger | Gambeson | Forgery tools / grappling hook |
| Seraph (15) | Hallowed Axe | Round Shield | Chainmail | Bundle of offerings / sigil of your god |
| Sorcerer (17) | Dualstaff | — | Gambeson | Whispering orb / family heirloom |
| Warrior (19) | Longsword | — | Chainmail | Drawing of a lover / sharpening stone |
| Wizard (21) | Greatstaff | — | Leather | Book to translate / tiny harmless elemental pet |

All nine recommendation IDs in `definitions.json` resolve to the named Tier 1 English SRD items and valid one-/two-handed starting configurations. The 18 class-item IDs correspond to the SRD class chapters. Every guide grants a torch, 50 feet of rope, basic supplies, one handful of gold, and a choice of Minor Health Potion or Minor Stamina Potion. Only Bard and Wizard prompt the player to describe what carries their spells.

**Known guide/SRD difference:** the Warrior guide prints Longsword damage as `d8+3`, but the English SRD's Tier 1 Longsword is `d10+3`. The preset intentionally stores only the Longsword ID; displayed and projected statistics resolve from the SRD. The SRD gives Minor Health Potion `clear 1d4 HP` and Minor Stamina Potion `clear 1d4 Stress`. Gold is tracked as handfuls, bags, and chests, not coins.
