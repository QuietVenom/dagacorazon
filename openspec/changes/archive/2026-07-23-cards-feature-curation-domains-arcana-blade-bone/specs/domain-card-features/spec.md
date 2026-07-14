## ADDED Requirements

### Requirement: Arcana manifest completely curates its canonical features
The Arcana manifest SHALL exactly cover all 21 canonical Arcana features and SHALL classify every feature against the tabletop-aid boundary. It SHALL represent approved Spellcast and Damage Rolls, explicit player resources, correctable tokens/usages/reminders, and lifecycle changes without storing targets, locations, summoned entities, adversary state, or inferred roll outcomes. Counterspell SHALL expose only its sourced Spellcast Roll; successful interruption, avoided consequences, and Vault movement SHALL remain official guidance and SHALL NOT be inferred from the roll.

#### Scenario: Unleash Chaos begins a session
- **WHEN** a session begins and the highest available Spellcast trait value is 3
- **THEN** Unleash Chaos resets its correctable token state to 3 without making a Spellcast Roll or selecting a target

#### Scenario: Unleash Chaos spends two tokens
- **WHEN** the player confirms spending 2 available tokens after reaching the damage window
- **THEN** exactly 2 tokens are removed and a sourced `2d10` magic Damage Roll is requested without applying damage externally

#### Scenario: Flight is activated
- **WHEN** the player confirms a successful Flight Spellcast Roll and resolved Agility is 0
- **THEN** Flight initializes its correctable token state to the canonical minimum of 1 and does not record a creature or position

#### Scenario: Arcane Reflection rolls selected Hope dice
- **WHEN** the player confirms spending 3 Hope
- **THEN** exactly 3 Hope is spent and one sourced `3d6` Feature Roll is requested without deciding whether a 6 was rolled or reflecting damage

#### Scenario: Counterspell is rolled
- **WHEN** the player invokes Counterspell from its active card
- **THEN** the feature requests only its sourced Spellcast Roll and does not add a separate Reaction Roll, determine success, stop an effect, or move the card to the Vault

#### Scenario: Falling Sky marks variable Stress
- **WHEN** the player confirms marking 2 Stress after its Spellcast attack window
- **THEN** exactly 2 Stress is marked and the feature requests its sourced `2d20+4` magic Damage Roll without storing targets

#### Scenario: Arcana is declared audited
- **WHEN** Arcana is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a rationale

### Requirement: Blade manifest completely curates its canonical features
The Blade manifest SHALL exactly cover all 21 canonical Blade features. It SHALL represent confirmed current-character costs, resource recovery, usages, eligible damage-die rerolls, equipment-aware persistent thresholds, correctable Frenzy state, and permanent-Vault selected benefits while leaving contextual advantage, temporary one-action bonuses, ally effects, external damage, adversary marks, and ordinary weapon attacks in official guidance. Vitality SHALL declare a reusable permanent-Vault disposition and exactly two distinct choices among one additional maximum Stress slot, one additional maximum Hit Point slot, and +2 Major and Severe damage thresholds.

#### Scenario: Not Good Enough rerolls damage dice
- **WHEN** the player explicitly selects results of 1 or 2 from their own completed Damage Roll
- **THEN** the runtime returns a sourced immutable reroll result and rejects selected faces outside 1 or 2

#### Scenario: Fortified Armor resolves without armor
- **WHEN** Fortified Armor is active but no Armor is equipped
- **THEN** it contributes no Major or Severe threshold bonus

#### Scenario: Frenzy is active
- **WHEN** the player turns the correctable Frenzied mode toggle on
- **THEN** it immediately contributes +10 Damage Rolls and +8 Severe threshold and prevents Armor Slot use without resolving sight or adversary conditions

#### Scenario: Frenzy ends
- **WHEN** the player turns the Frenzied mode toggle off after its narrative ending or to correct the active state
- **THEN** its Damage Roll modifier, Severe threshold modifier, and Armor Slot restriction stop immediately while its Long Rest usage mark remains unchanged and independently correctable

#### Scenario: Battle-Hardened is confirmed
- **WHEN** the player invokes Battle-Hardened with sufficient Hope and a marked Hit Point
- **THEN** exactly 1 Hope is spent, exactly 1 Hit Point is cleared, and the correctable Long Rest use is consumed without making or resolving a Death Move

#### Scenario: Vitality confirms two permanent benefits
- **WHEN** the player confirms `hit-point-slot` and `damage-thresholds` for an owned unconfigured Vitality card
- **THEN** the card remains permanently in the Vault, maximum Hit Points increases by 1, Major and Severe damage thresholds each increase by 2, maximum Stress is unchanged, and only the two canonical option identifiers are persisted

#### Scenario: Vitality rejects an invalid replacement
- **WHEN** the player attempts to confirm fewer than two choices, more than two choices, a duplicate choice, or an unknown choice
- **THEN** the entire replacement is rejected and the previously confirmed benefits remain unchanged

#### Scenario: Vitality cannot enter the Loadout
- **WHEN** an operation attempts to recall or move owned Vitality from the Vault into the active Loadout
- **THEN** the operation is rejected without changing its location, selected benefits, or derived character statistics

#### Scenario: Blade is declared audited
- **WHEN** Blade is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers, Vitality uses the reusable permanent-Vault choice contract, and every remaining manual feature has a rationale

### Requirement: Bone manifest completely curates its canonical features
The Bone manifest SHALL exactly cover all 21 canonical Bone features. It SHALL represent persistent resolved-stat effects, Long Rest token resets, sourced auxiliary Feature Rolls, explicit current-character resources, usages, and bounded alternatives while keeping ordinary Trait/weapon rolls, contextual combat bonuses, ally effects, target linkage, movement, and external damage in official guidance.

#### Scenario: Untouchable derives Evasion
- **WHEN** Untouchable is equipped in the active domain Loadout and resolved Agility is 3 after applicable card modifiers
- **THEN** Untouchable automatically contributes +2 Evasion using the SRD's round-up rule without requiring a toggle or persisting a duplicate Agility or active value

#### Scenario: Untouchable moves to the Vault
- **WHEN** equipped Untouchable is moved from the active domain Loadout to the Vault
- **THEN** its Evasion bonus stops automatically without changing any toggle, usage, or feature-owned state

#### Scenario: Strategic Approach completes a Long Rest
- **WHEN** resolved Knowledge is 4 and a Long Rest completes
- **THEN** its correctable tokens reset to 4 rather than adding to or preserving the prior amount

#### Scenario: I See It Coming is invoked
- **WHEN** the player confirms I See It Coming with available Stress capacity
- **THEN** exactly 1 Stress is marked and a sourced `1d4` Feature Roll is requested without applying its face to Evasion automatically

#### Scenario: Redirect rolls proficiency dice
- **WHEN** Proficiency is 3 and the player invokes Redirect's Feature Roll
- **THEN** the feature requests `3d6` without deciding whether a 6 occurred, marking Stress, choosing another adversary, or applying damage

#### Scenario: Swift Step cannot clear Stress
- **WHEN** no Stress is marked and the player confirms Swift Step after the narrative trigger
- **THEN** the Gain 1 Hope alternative is available and the Clear Stress alternative cannot produce a resource change

#### Scenario: Bone is declared audited
- **WHEN** Bone is added to the audited-domain set
- **THEN** generation fails unless its manifest contains exactly the 21 SRD feature identifiers and every manual feature has a rationale
