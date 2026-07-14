## ADDED Requirements

### Requirement: Initial Domain options resolve from the canonical Class and card catalogs
The Builder reference layer SHALL derive each primary Class's two Domains from its canonical Class definition and SHALL offer only distinct Level 1 Domain Card definitions from those Domains for initial selection. Catalog validation SHALL cover all nine Classes and confirm that each resolves six eligible Level 1 cards, three per Domain, with a canonical ID, Domain, Level, type, Recall Cost, and nonempty official feature text. Stored IDs and mechanical rules SHALL remain English and locale-independent. Until localized Domain Card documents exist, Spanish and Brazilian Portuguese presentation SHALL use the available English card name and official rules text as a visible fallback rather than fabricate translations.

#### Scenario: Resolve Ranger's initial choices
- **WHEN** Ranger is selected for initial Domain Cards
- **THEN** the eligible catalog contains exactly three distinct Level 1 Bone cards and three distinct Level 1 Sage cards, and no cards from other Domains or levels

#### Scenario: Validate every primary Class
- **WHEN** the character-creation reference catalog is checked
- **THEN** Bard, Druid, Guardian, Ranger, Rogue, Seraph, Sorcerer, Warrior, and Wizard each resolve their canonical two-Domain pair and six complete Level 1 card references

#### Scenario: Review a card in Spanish before localized card content exists
- **WHEN** the interface language is Spanish and a player inspects a Level 1 Domain Card
- **THEN** surrounding labels and guidance are Spanish, the card's English name and complete official English feature text remain visible as fallback, and its canonical ID is unchanged

### Requirement: Creation guidance is localized and grounded in the English SRD
Equipment and Domain Card guide content SHALL be available in English, Spanish, and Brazilian Portuguese. The English SRD's character-creation, Domain, weapon, and armor rules SHALL be the canonical mechanical source; translated guidance SHALL preserve those rules and the project's glossary terms without introducing competing item statistics or altering stored enum values. Advice about coordinating shared-Domain picks with other players SHALL be identified as optional table guidance and SHALL NOT become a card-eligibility rule.

#### Scenario: Review Equipment guidance
- **WHEN** a player opens the Equipment rules guide in any supported language
- **THEN** they can read the starting-weapon shape, Spellcast access, Proficiency dice, armor thresholds and Armor Slots, and starting inventory guidance without item-specific statistics copied into a second catalog

#### Scenario: Review shared-Domain advice
- **WHEN** two players could choose the same card from a shared Domain
- **THEN** the guide may encourage table coordination, while neither the catalog nor initial selection rejects an otherwise eligible card because another character owns it
