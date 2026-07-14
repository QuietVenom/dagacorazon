## MODIFIED Requirements

### Requirement: Class and Subclass selections use canonical card instances
The Builder SHALL list canonical Classes and label the initial subclass choice as `Subclass`, offering exactly the two Foundation cards belonging to the selected Class. Before selection, each Subclass choice SHALL present its name without the tier suffix, official playstyle description, Spellcast Trait when declared, and complete Foundation feature names and rules resolved from the card catalog. The player SHALL be able to inspect each choice's detail, identify the current selection, and replace it without acquiring its Specialization or Mastery card. A confirmed selection SHALL materialize or replace the corresponding always-active canonical Foundation card instance. Changing the Class SHALL clear the initial Subclass selection and its owned Foundation instance because that choice depends on the previous Class. Domain and later progression selections SHALL remain available for correction, and assessment SHALL mark incompatible references invalid instead of silently deleting them. After a Class is selected, the Builder SHALL continue to present its complete SRD guide content, including Class and Hope features, all Subclass tiers, Background Questions, Connections, and any Class-specific appendix contained in the canonical Class document.

#### Scenario: Compare Ranger Subclasses
- **WHEN** Ranger is selected and no initial Subclass is owned
- **THEN** the Builder offers only Beastbound and Wayfinder and exposes each one's playstyle, Agility Spellcast Trait, and complete Foundation feature rules before confirmation

#### Scenario: Choose a Sorcerer Subclass
- **WHEN** Sorcerer is selected and the player confirms one displayed Subclass
- **THEN** only that Subclass's Foundation card becomes an owned always-active instance and its Specialization and Mastery remain unowned progression options

#### Scenario: Review a Class before choosing its Subclass
- **WHEN** the player selects Druid and has not selected a Subclass
- **THEN** the Builder presents both Druid Foundation choices and the complete Druid guide, including Beastform Options, without requiring a Subclass choice

#### Scenario: Replace the selected Subclass
- **WHEN** the player replaces Ranger Beastbound with Ranger Wayfinder
- **THEN** the initial Foundation slot references one Wayfinder instance, the unreferenced Beastbound instance is removed, and unrelated character choices remain unchanged

#### Scenario: Change Class after choosing a Subclass
- **WHEN** the player changes the primary Class after choosing its initial Subclass
- **THEN** the Subclass choice returns to an unselected state and the previous Foundation instance is removed

#### Scenario: Change Class after choosing Domains
- **WHEN** the player changes the primary Class after selecting initial Domain Cards
- **THEN** the Domain instances remain assigned and assessment marks any inaccessible Domains invalid until corrected

### Requirement: Traits support guided manual and suggested assignment
The Builder SHALL place Traits immediately after Class and before Heritage in its section navigation. The Builder SHALL explain the six canonical Traits using their localized names, SRD action examples, and descriptions, and SHALL present the required `+2, +1, +1, +0, +0, -1` distribution. The Traits section SHALL present a localized live summary of all six canonical values derived from the current record, showing pending values explicitly and updating after suggested or manual assignment. Manual authoring SHALL provide one `+2` slot, two `+1` slots, and one `-1` slot; each slot SHALL reference a distinct Trait, and the two remaining Traits SHALL resolve to `+0` when all four slots are assigned. Partial manual authoring SHALL remain saved and navigable with unassigned Traits pending. When a primary Class exists, the Builder SHALL present an optional `Use suggested Traits` switch. Turning it on SHALL atomically apply that Class's complete recommendation and disable the manual controls for the current interaction. Turning it off SHALL preserve the applied values and re-enable manual correction. The switch state SHALL NOT be canonical record data, and changing Class SHALL NOT automatically replace existing Traits. Complete, pending, and invalid status SHALL derive from canonical assessment.

#### Scenario: Follow the Builder section order
- **WHEN** the player reviews the Builder navigation
- **THEN** Traits appears immediately after Class and before Heritage

#### Scenario: Follow a partial Trait assignment
- **WHEN** the player assigns one or more manual modifier slots
- **THEN** the six-Trait summary immediately displays every saved modifier and keeps each unassigned Trait visibly pending

#### Scenario: Review Trait meanings before assigning values
- **WHEN** the player opens Traits with no primary Class or assigned modifiers
- **THEN** all six localized Trait explanations and the required modifier distribution remain available, manual assignment is enabled, and no Class recommendation is fabricated

#### Scenario: Apply the Ranger recommendation
- **WHEN** Ranger is selected and the player enables `Use suggested Traits`
- **THEN** Agility is `+2`, Finesse and Instinct are `+1`, Presence is `-1`, Strength and Knowledge are `+0`, and manual controls are disabled

#### Scenario: Customize an applied recommendation
- **WHEN** the player disables `Use suggested Traits` after applying the Class recommendation
- **THEN** all six current values remain saved and the four manual modifier slots become editable

#### Scenario: Complete a custom distribution
- **WHEN** the player assigns four distinct Traits to `+2`, `+1`, `+1`, and `-1`
- **THEN** the two remaining Traits resolve to `+0`, the live summary displays the complete six-value distribution, and assessment marks the initial Trait distribution complete

#### Scenario: Save a partial manual distribution
- **WHEN** the player assigns only the `+2` slot and leaves the other manual slots empty
- **THEN** the chosen Trait value remains saved, unassigned Traits remain pending, and every other Builder section remains reachable

#### Scenario: Prevent duplicate manual Trait assignment
- **WHEN** one Trait is already assigned to a manual modifier slot
- **THEN** that Trait is unavailable from the other modifier slots and the Builder cannot author two manual slots for the same Trait

#### Scenario: Recover a previously invalid distribution
- **WHEN** a stored record contains a structurally valid but mechanically invalid initial Trait distribution
- **THEN** the Builder preserves the values, reports the derived invalid state, and offers an explicit manual correction path without silently normalizing the record

#### Scenario: Change Class after assigning Traits
- **WHEN** the player changes the primary Class after saving a valid custom or suggested Trait distribution
- **THEN** the existing Trait values remain unchanged and the new Class's recommendation is available only through a new explicit opt-in
