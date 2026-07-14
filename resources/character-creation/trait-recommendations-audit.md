# Class Trait Recommendation Audit

Verified against Daggerheart's official **Character Sheets and Guides (Core)**
PDF on 2026-11-10:

- Source page: https://www.daggerheart.com/downloads/
- Source PDF: https://www.daggerheart.com/wp-content/uploads/2025/05/Character-Sheets-and-Guides-Daggerheart-May212025.pdf
- Publisher: Darrington Press
- PDF revision: May 21, 2025

The values below use the canonical order Agility, Strength, Finesse, Instinct,
Presence, Knowledge.

| Class | Guide page | Agility | Strength | Finesse | Instinct | Presence | Knowledge | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Bard | 2 | +0 | -1 | +1 | +0 | +2 | +1 | Matches |
| Druid | 6 | +1 | +0 | +1 | +2 | -1 | +0 | Matches |
| Guardian | 8 | +1 | +2 | -1 | +0 | +1 | +0 | Matches |
| Ranger | 11 | +2 | +0 | +1 | +1 | -1 | +0 | Matches |
| Rogue | 13 | +1 | -1 | +2 | +0 | +1 | +0 | Matches |
| Seraph | 15 | +0 | +2 | +0 | +1 | +1 | -1 | Matches |
| Sorcerer | 17 | +0 | -1 | +1 | +2 | +1 | +0 | Matches |
| Warrior | 19 | +2 | +1 | +0 | +1 | -1 | +0 | Matches |
| Wizard | 21 | -1 | +0 | +0 | +1 | +1 | +2 | Matches |

All nine recommendations in `definitions.json` matched the official guide and
each is one permutation of `+2, +1, +1, +0, +0, -1`. No canonical data changes
were required by this audit.
