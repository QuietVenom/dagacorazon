# Character Card Feature Runtime

## Purpose

Define the validated runtime boundary for executing card feature operations, managing advanced state and lifecycle, exchanging roll data, and preserving source provenance.
## Requirements
### Requirement: Runtime executes declared card operations atomically
The card runtime SHALL validate activation on Sheet-owned state, resources, usage, declared state, and selections before applying a feature command. It SHALL NOT validate a trigger context or the presence of a roll as a precondition. A rejected command SHALL NOT return partial character, card-state, usage, roll, or lifecycle mutations.

#### Scenario: State operation cannot be completed
- **WHEN** a feature command attempts to spend more stored dice or resources than the character owns
- **THEN** the runtime rejects the command and preserves all pre-command state

#### Scenario: No trigger context is supplied
- **WHEN** a command for an action with a declared trigger arrives with no trigger context
- **THEN** the runtime applies the action's player-owned steps as one atomic change

### Requirement: Runtime manages declared advanced card state
The card runtime SHALL support typed operations required by curated features to set, clear, increment, decrement, spend, roll, and store declared counters, tokens, stored results, dice pools, step dice, toggles, modes, selected values, usages, and validated canonical auxiliary-definition selections. Operations SHALL address a card instance and declared state key rather than an arbitrary object path, and auxiliary selections SHALL resolve against their catalog before mutation. Usage limits and owned die sizes SHALL be evaluated from active cards so a sourced Specialization or Mastery amplification (such as Devout raising Sparing Touch to 2 uses per Long Rest, Reliable Backup raising Contacts Everywhere to 3 uses per session, or Epic Poetry raising the Rally Die to a d10) applies while its card is active and never produces negative remaining uses when deactivated. Stored-result states SHALL accept bounded player corrections: each corrected value SHALL stay within the declared die's face range.

#### Scenario: Prayer Dice are generated
- **WHEN** a session-start operation rolls the declared Prayer Dice pool
- **THEN** each result is stored on the Seraph card instance under its declared state key

#### Scenario: Undeclared state is targeted
- **WHEN** a command targets a state key or operation not declared by the feature definition
- **THEN** the runtime rejects the command without modifying the card instance

#### Scenario: Unknown Beastform is selected
- **WHEN** a command stores a Beastform ID absent from the auxiliary catalog
- **THEN** the runtime rejects the command without spending resources or changing active state

#### Scenario: Player corrects a stored Prayer Die
- **WHEN** the player replaces a stored Prayer Die value with another value within the d4 face range
- **THEN** the stored results update, and a value outside the face range is rejected without changes

#### Scenario: Amplified usage limit deactivates safely
- **WHEN** Sparing Touch has 2 marked uses and the Devout card becomes inactive
- **THEN** the resolved limit returns to 1 and consumption is rejected without producing negative availability

### Requirement: Card actions exchange typed roll requests and results
A card feature SHALL be able to request a supported roll and SHALL reference completed roll results by immutable ID. Before transforming a linked result the runtime SHALL check that it belongs to the character and is of the roll kind the mechanic declares. A result that does not match SHALL be treated as no linked roll: the action SHALL still apply its player-owned cost and SHALL report the roll change for the player to apply. The runtime SHALL NOT validate the roll's outcome.

#### Scenario: Feature requests a Spellcast Roll
- **WHEN** Minor Illusion is activated
- **THEN** the runtime returns a Spellcast Roll request with its source feature and Difficulty 10

#### Scenario: Damage reroll uses an unrelated result
- **WHEN** Volatile Magic references a roll result that is not the character's qualifying magic attack damage roll
- **THEN** the runtime spends the Hope, leaves that result untouched, and reports the reroll for the player to apply

### Requirement: Roll transformations preserve provenance
Rerolls, added dice, selected-die replacements, and result bonuses SHALL return a new resolved roll result that references the prior result and the source card feature. A transformation that is consumable SHALL NOT be applied to the same triggering opportunity more than once.

#### Scenario: Damage dice are rerolled
- **WHEN** a valid Volatile Magic command selects damage dice from a qualifying result
- **THEN** the runtime returns a new damage result with the selected dice rerolled and identifies Volatile Magic as its source

### Requirement: Runtime applies explicit lifecycle transitions
The runtime SHALL apply declared state resets and expirations for session start, session end, scene end, Short Rest completion, Long Rest completion, next rest, and supported next-event triggers. A lifecycle event SHALL only affect matching card instance state and sourced modifiers.

#### Scenario: A new session begins after Rally was used
- **WHEN** the session-start lifecycle event is applied
- **THEN** the Bard's correctable once-per-session Rally use refreshes without storing or clearing a separate die pool

#### Scenario: Scene ends while Unstoppable
- **WHEN** the scene-end lifecycle event is applied while Unstoppable is active
- **THEN** its mode and step die are cleared without changing unrelated card state

### Requirement: Runtime returns typed partial external instructions
When a feature affects an ally, GM-owned resource, position, visibility, or other non-adversary state not owned by the Character Sheet, the runtime MAY return a typed unresolved instruction and SHALL NOT persist that consequence as applied. Adversary effects SHALL NOT produce an executable target or instruction; their official rules text remains the sole Character Sheet representation and the GM resolves the consequence externally.

#### Scenario: Bard distracts an adversary
- **WHEN** Make a Scene successfully spends its Hope cost
- **THEN** the Character Sheet records only the player's Hope spend and leaves the temporary adversary Difficulty consequence in the visible official rules text

### Requirement: Derived effects include source provenance
Every modifier, action result, stored die, and external instruction produced by a card feature SHALL identify its card definition and feature. Temporary modifiers SHALL also identify their expiration or triggering condition.

#### Scenario: Warrior attack bonus is displayed
- **WHEN** No Mercy is active until the next rest
- **THEN** the resolved attack modifier identifies the Warrior card, No Mercy feature, value, and expiration

### Requirement: Runtime derives alternate attacks and access restrictions
The card runtime SHALL derive an active Beastform's attack and the access restrictions of active curated features. It SHALL NOT derive an alternate attack profile from a card feature: a feature that works as a weapon is described only by the rolls it declares. It SHALL preserve Equipment definitions, changing the range a weapon is shown with only through a declared attack-range rule, SHALL reject restricted actions before consuming costs or uses, and SHALL remove the form's attack and the restrictions when their source state clears.

#### Scenario: Beastform replaces available attack controls
- **WHEN** a Druid has an active Beastform
- **THEN** the runtime exposes the form attack, blocks weapon and Domain spell actions, and leaves unrelated card features available

#### Scenario: A card feature that works as a weapon
- **WHEN** a character holds an active card whose feature works as a weapon, such as Elemental Breath or Ice Spike
- **THEN** the runtime resolves no alternate attack for it, and the feature's Attack Roll or Spellcast Roll (Attack) and its Damage Roll are its only attack controls

#### Scenario: Spirit Weapon
- **WHEN** a Divine Wielder has a Melee weapon equipped
- **THEN** the weapon resolves with its own Melee range and no second attack is derived from Spirit Weapon

### Requirement: Runtime processes qualifying character-owned events
The character-state boundary SHALL pass supported resource, rest, scene, and session events through pure card runtime processing so declared automatic expirations and reactions apply exactly once after their qualifying event. Rejected or unrelated events SHALL preserve current card state. The runtime SHALL NOT define an event for the severity of incoming damage: whether a hit was Minor, Major, or Severe is a table fact the Sheet does not hold. A state whose rule ends it on a kind of damage SHALL be cleared by the player with that state's own control, and no declaration SHALL name such an event.

#### Scenario: Severe damage ends a declared mode
- **WHEN** a character with an active mode whose rule ends on Severe damage marks three Hit Points
- **THEN** the mode stays as it is until the player clears it or a declared rest clears it

### Requirement: Dice results require explicit feature confirmation
The runtime SHALL treat dice results as non-authoritative input. A completed roll with Hope, Fear, or any qualifying value SHALL NOT by itself gain or spend resources, activate a feature, or mutate card state. A player or GM SHALL explicitly invoke the applicable action; that invocation is the confirmation, and the runtime SHALL NOT require the roll or its values in order to apply player-owned effects.

#### Scenario: Accidental roll with Fear
- **WHEN** a player completes a roll with Fear but does not invoke any card action
- **THEN** Hope, Stress, card state, and feature usages remain unchanged

#### Scenario: The player invokes the action after rolling physical dice
- **WHEN** the player invokes a feature that applies on a roll with Fear and no roll exists in the app
- **THEN** the feature's player-owned effect is applied

### Requirement: Player resource operations use global bounds
Every card and Beastform action SHALL use the same atomic resource rules. Spending Hope with insufficient Hope or marking Stress, Hit Points, or Armor Slots beyond resolved capacity SHALL fail without applying any other action step. Resource gains and clears SHALL clamp to their resolved maximum or zero.

#### Scenario: Stress is already full
- **WHEN** a confirmed feature attempts to mark Stress while all resolved Stress slots are marked
- **THEN** no additional Stress or companion action effect is applied

### Requirement: Character Sheet never owns adversary state
The Character Sheet card runtime SHALL NOT model an adversary target or store or mutate adversary Hit Points, Stress, Difficulty, conditions, position, attacks, or damage resolution. Official rules that affect an adversary SHALL remain visible guidance. A confirmed action MAY apply only its player-owned cost or state; the player reports the declared result and the GM determines the external consequence.

#### Scenario: Player damages a Goblin
- **WHEN** the player reports a successful attack and damage total against a Goblin
- **THEN** the Character Sheet preserves the player's roll and resources without creating or mutating a Goblin record, and the GM resolves the consequence outside the sheet

#### Scenario: Card forces an adversary consequence
- **WHEN** official card text says an adversary marks a Hit Point, gains Stress, changes condition, moves, rerolls, or takes damage
- **THEN** the rule remains readable but the card contract exposes no executable adversary target or mutation

### Requirement: Runtime applies Ranger Companion commands atomically
The character-state runtime SHALL validate Companion ownership, configuration, Training allowance, resolved capacities, availability, action usage, linked rolls, and player resource costs before applying a Companion command. It SHALL reuse shared player resource operations and return one immutable owner-and-companion result; rejected commands SHALL preserve both states.

#### Scenario: Companion command fails after a player cost is invalid
- **WHEN** a Companion command requires Hope or an Armor Slot the owner cannot provide
- **THEN** neither owner resources, Companion Stress, action usage, nor linked roll state changes

### Requirement: Runtime derives Companion state rather than duplicating definitions
The runtime SHALL resolve Companion Evasion, Stress capacity, attack, Experiences, Training effects, and action availability from canonical option definitions plus mutable record state. It SHALL NOT add Companion-specific copies of global resource rules or persist derived totals.

#### Scenario: Resilient selection is removed
- **WHEN** one valid Resilient Training selection is removed and marked Stress remains within the reduced capacity
- **THEN** the resolved Stress capacity decreases by one without rewriting the Companion base definition

### Requirement: Class audit actions require authoritative confirmation
Corrected Class actions SHALL treat rolls and entered trigger data as non-authoritative until the player invokes the feature; invoking it is the confirmation, and the Sheet asks for no qualifying context. Player-owned stored dice and linked roll transformations SHALL retain source provenance, while narrative, ally, and adversary consequences SHALL not become executable state.

#### Scenario: Unrelated roll matches a Class trigger
- **WHEN** a completed roll appears to qualify for Ranger's Focus, Strange Patterns, or Unstoppable but no feature action is invoked
- **THEN** player resources, Class card state, Companion state, and roll history remain unchanged

### Requirement: Runtime validates executable mechanic reachability
Catalog validation SHALL reject every executable resource, roll, state, roll transformation, card movement, trigger mutation, or external-instruction mechanic that is not referenced by an action or another explicitly supported execution path. Actionless passive stat modifiers and usage-limit bonuses SHALL remain valid derived mechanics.

#### Scenario: Domain roll has no action
- **WHEN** a Domain feature declares a roll mechanic that no action or supported derived path references
- **THEN** validation fails with the card, feature, and mechanic identifiers

### Requirement: Runtime keeps separate rule-window commands independent
The runtime SHALL permit a feature to expose independent confirmed commands for costs, sourced rolls, and later state changes when the SRD places them in different decision windows. Executing one command SHALL NOT imply, execute, or consume another command unless both are declared as steps of the same atomic action.

#### Scenario: Ground Pound Hope is spent
- **WHEN** the player invokes only Ground Pound's Hope-cost action
- **THEN** exactly 2 Hope is spent and no Attack Roll, Reaction Roll, Damage Roll, target consequence, or additional state mutation occurs

### Requirement: Runtime centralizes equivalent card state mutations
All generic card state corrections and mechanic-driven mutations SHALL pass through one validated state mutation boundary that resolves minimum, maximum, capacity, die faces, usage limits, and lifecycle restrictions from the active catalog. Compatibility helpers that duplicate this behavior SHALL NOT remain production mutation paths.

#### Scenario: Token capacity is exceeded
- **WHEN** a generic Domain token control or action attempts to exceed its resolved capacity
- **THEN** the shared runtime rejects the mutation without changing any card or character state

### Requirement: Runtime distinguishes sourced roll purposes
The runtime SHALL represent Spellcast, Feature, and Damage Roll requests as distinct sourced purposes. Spellcast requests SHALL preserve the selected available Spellcast trait and Duality context; Feature requests SHALL preserve their canonical dice expression and derived summary such as a highest face; Damage requests SHALL preserve their canonical dice and damage type. Completing any request SHALL NOT automatically invoke another request or apply an external consequence.

#### Scenario: Banish Feature Roll completes
- **WHEN** Banish completes its explicitly invoked Feature Roll
- **THEN** the result preserves every d20 and its highest face without making a Reaction Roll, applying Banished, or decrementing future Difficulty automatically

#### Scenario: Banish has a non-positive highest Spellcast trait
- **WHEN** every available Spellcast trait value is 0 or lower and the player invokes Banish's Feature Roll
- **THEN** the runtime requests `1d20` and can produce a highest-result Difficulty

### Requirement: Runtime supports correctable external-effect reminders without adversary state
The runtime SHALL permit a feature-owned toggle or scalar to act as a player-correctable table reminder when it stores no target identity and performs no adversary mutation. Such a reminder SHALL remain sourced to the card feature and SHALL NOT be reported as authoritative external state.

#### Scenario: Player marks Banish as active
- **WHEN** the player enables Banish's reminder and sets its current Difficulty
- **THEN** only the feature-owned reminder changes and no adversary identifier, condition, Stress, Difficulty, or Reaction Roll record is created

### Requirement: Transient action input is not persistent card state
Values collected only to calculate a current confirmed action SHALL remain transient unless the SRD requires them to persist. The runtime SHALL validate the resulting atomic player-owned mutation and SHALL NOT serialize transient target counts or external selections into the card instance.

#### Scenario: Disintegration Wave marks Stress
- **WHEN** the player confirms a target count for the current Disintegration Wave action
- **THEN** the runtime marks the same amount of Stress within capacity without storing that count or any targets after the command completes

### Requirement: Runtime stages Feature Rolls from confirmed token spending
The runtime SHALL support a shared action pattern that validates a transient selected amount, atomically spends that amount from a bounded token state, and returns a sourced Feature Roll request whose dice count equals the spent amount. Completing or rerolling that request SHALL NOT spend the tokens again, and a rejected token spend SHALL return no roll request.

#### Scenario: Thorn Skin prepares its dice
- **WHEN** the player confirms spending 3 of Thorn Skin's available tokens
- **THEN** exactly 3 tokens are spent and one sourced `3d6` Feature Roll request is prepared without applying incoming-damage reduction

### Requirement: Feature Rolls do not imply result processing
The runtime SHALL treat a Feature Roll as sourced dice evidence unless an independently approved persistent intermediate value is required. It SHALL NOT create pending/result modes, require a narrative trigger to already be represented by sheet state, or mutate player resources from the result merely to restate the official feature text.

#### Scenario: Honed Expertise rolls
- **WHEN** the player invokes Honed Expertise while using an Experience
- **THEN** the runtime requests `1d6` and neither tracks a pending check nor decides whether Hope is spent

#### Scenario: Bonded rolls before an HP mark is recorded
- **WHEN** Bonded is selected, the companion has unmarked Stress slots, and the owner's last Hit Point is not recorded as marked
- **THEN** the runtime still requests one d6 per unmarked Companion Stress slot and does not mark Companion Stress or clear an owner Hit Point

#### Scenario: Rally Die is used
- **WHEN** the Bard invokes their Rally Die, with the once-per-session use marked or not
- **THEN** the runtime requests the level/card-upgraded die, leaves the use as the player marked it, and neither transforms another roll nor clears Stress

### Requirement: Runtime supports bounded player reminder text
The shared card-state boundary SHALL support a bounded, editable, clearable text-note state for player reminders. It SHALL treat the value as opaque non-authoritative text and SHALL NOT parse it into identifiers, selections, mechanics, targets, or cross-character state.

#### Scenario: Copycat note is edited
- **WHEN** the player replaces Copycat's mimicked-feature note with another value within the configured length bound
- **THEN** only the sourced note state changes and no card definition or action is copied

### Requirement: Runtime resolves highest available Spellcast trait expressions
For reviewed non-roll references to “your Spellcast trait,” the runtime SHALL resolve the highest canonical Spellcast trait value available to the character independently of Foundation Card order and SHALL apply only the per-feature minimum declared by the curated definition. Spellcast Rolls SHALL continue to use the trait the player selected for that roll.

#### Scenario: Restoration resolves a multiclass capacity
- **WHEN** the available Spellcast trait values are 1 and 4
- **THEN** Restoration's Long Rest token reset resolves to 4 regardless of acquisition order

### Requirement: Runtime restricts explicit rerolls to declared eligible faces
A selected-die reroll mechanic SHALL be able to declare the canonical faces eligible for selection. The runtime SHALL validate every selected die against the immutable completed roll and SHALL reject the entire transformation if any selected face is not eligible, without mutating or replacing the original result.

#### Scenario: Not Good Enough selects a 2 and a 4
- **WHEN** Not Good Enough declares faces 1 and 2 eligible and the player submits dice showing 2 and 4
- **THEN** the reroll is rejected and the completed Damage Roll remains unchanged

### Requirement: Runtime resolves acyclic derived-stat card expressions
When a card statistic is derived from another character statistic, the runtime SHALL evaluate the source from the resolved value that includes applicable direct card and Equipment modifiers. It SHALL apply the resulting modifier without persisting the derived value and SHALL reject self-referential or cyclic derived-stat dependencies. Fractional results SHALL follow the expression's declared rounding, including the SRD default of rounding up where specified by the curated feature.

#### Scenario: Untouchable combines with Bone-Touched
- **WHEN** base Agility is 2 and active Bone-Touched contributes +1 Agility
- **THEN** Untouchable resolves half of 3 rounded up and contributes +2 Evasion

### Requirement: Runtime conditions passive card effects on equipped placement
A card mechanic SHALL be able to declare a reusable equipped-placement condition sourced from canonical active Loadout versus Vault state. Its declared passive modifiers SHALL apply automatically while the card is equipped and SHALL stop automatically while it is in the Vault. The runtime SHALL NOT create or persist a toggle, mode, usage, or duplicate active flag for this condition and SHALL NOT depend on a card identifier.

#### Scenario: Equipped passive becomes inactive in the Vault
- **WHEN** a card with an equipped-placement passive moves from the active Loadout to the Vault
- **THEN** the runtime recomputes derived statistics without that passive and does not mutate any feature-owned state

### Requirement: Runtime conditions passive effects on equipped Armor
A card mechanic SHALL be able to require that the current character has an Armor item equipped. The condition SHALL resolve from canonical Equipment state, SHALL NOT depend on a card identifier, and SHALL update derived statistics when Armor is equipped or unequipped without persisting a duplicate flag.

#### Scenario: Fortified Armor loses its equipment condition
- **WHEN** the character unequips their Armor
- **THEN** Fortified Armor's +2 Major and Severe threshold modifiers cease to apply

### Requirement: Runtime applies correctable mode-conditioned effects
A card feature SHALL be able to declare a correctable Boolean mode toggle and condition modifiers or current-character resource restrictions directly on its active value. The runtime SHALL recompute derived statistics and operation eligibility immediately when the player changes the mode, SHALL reject prohibited operations atomically with sourced context, and SHALL NOT persist duplicate derived totals. A separate usage tracker SHALL remain unchanged when the mode is turned off or corrected unless the feature explicitly declares an atomic operation that changes both.

#### Scenario: Frenzied character attempts to use Armor
- **WHEN** Frenzied is active and an operation attempts to mark an Armor Slot
- **THEN** the operation is rejected without changing resources, damage, card state, or usage

#### Scenario: Frenzied mode is turned off
- **WHEN** the player changes the Frenzied mode toggle from active to inactive
- **THEN** its declared Damage Roll and Severe threshold modifiers no longer resolve, Armor Slot operations become eligible immediately, and the Long Rest usage mark is unchanged

### Requirement: Runtime supports owned permanent-Vault card effects
A card SHALL be able to declare a reusable permanent-Vault disposition. An owned card with this disposition SHALL remain in the Vault, SHALL be excluded from normal recall and Loadout movement, and SHALL contribute only its explicitly declared ownership-scoped effects to global character statistics. The runtime SHALL reject an invalid movement atomically and SHALL derive totals from canonical card state rather than persist duplicated totals.

#### Scenario: Permanent-Vault movement is rejected
- **WHEN** a normal recall or Loadout operation targets an owned permanent-Vault card
- **THEN** the operation fails without changing the card location, card state, or resolved statistics

### Requirement: Runtime confirms bounded permanent choices atomically
A card state SHALL be able to declare canonical selectable options and an exact required selection count. The runtime SHALL persist a confirmed selection only when it contains the required number of distinct allowed option identifiers, SHALL atomically replace a prior confirmed selection during correction, and SHALL apply option-conditioned modifiers only from a complete confirmed selection. An unconfigured card SHALL contribute no option-conditioned benefits until a valid selection is confirmed.

#### Scenario: A third permanent option is rejected
- **WHEN** an exactly-two selection state receives three distinct option identifiers
- **THEN** the operation is rejected and the prior confirmed selection and all derived statistics remain unchanged

#### Scenario: A permanent selection is corrected
- **WHEN** the player atomically replaces one valid pair of canonical option identifiers with another valid pair
- **THEN** the runtime persists only the replacement pair and recomputes the declared ownership-scoped modifiers without moving the card from the Vault

### Requirement: Runtime resolves selected quantities against owned resource bounds
A numeric card-action input SHALL be able to derive its maximum from the current character's available Hope or remaining Stress capacity. The runtime SHALL resolve the bound again when executing the action, SHALL accept only safe nonnegative integers within the resolved range, and SHALL reject the complete command before changing resources, usage, state, or rolls when the input is invalid. The UI and catalog SHALL NOT substitute an invented fixed gameplay maximum.

#### Scenario: Arcane Barrage spends available Hope
- **WHEN** the character has 3 Hope and confirms Arcane Barrage with a selected amount of 3
- **THEN** exactly 3 Hope is spent, the correctable rest use is marked, and one sourced `3d6` magic Damage Roll is requested

#### Scenario: Disintegration Wave exceeds remaining Stress
- **WHEN** the character can mark only 2 additional Stress and confirms a target count of 3
- **THEN** the command is rejected without marking Stress or consuming the Long Rest use

### Requirement: Runtime supports correctable nonnegative trackers with reviewed capacities
A card tracker SHALL accept only safe nonnegative integers. When the SRD defines no maximum, the state SHALL omit a gameplay capacity while retaining increment, decrement, clear, and spend operations. When a reviewed project adjudication supplies a temporary capacity, the runtime SHALL enforce it. Every spend SHALL reject underflow atomically.

#### Scenario: Twilight Toll accumulates beyond character Level
- **WHEN** the player corrects Twilight Toll from 9 to 10 tokens while the character is Level 6
- **THEN** the runtime accepts the value because the SRD declares no Level capacity and preserves decrement, clear, and spend correction paths

#### Scenario: Never Upstaged has no capacity
- **WHEN** Never Upstaged has 25 current tokens and an increment is requested
- **THEN** the runtime accepts the increment and the card holds 26 tokens, because the SRD declares no maximum and the earlier project cap of 25 is removed

### Requirement: Runtime derives ownership-active feature presentation from card provenance
A Domain Card SHALL be able to declare that its feature presentation belongs in the always-active Features collection while its canonical Domain Card ownership and placement rules remain authoritative. The projection SHALL retain source card and feature identifiers, SHALL expose the feature's approved actions, and SHALL NOT copy the feature into the character's persisted feature array.

#### Scenario: Owned Notorious is presented
- **WHEN** the character owns Notorious
- **THEN** its canonical text and Mark 1 Stress action resolve as an ownership-active Feature, it does not count against the Domain Loadout maximum, and no duplicate persisted character feature is created

### Requirement: Runtime exposes typed immunity declarations without inventing damage resolution
A card feature SHALL be able to declare physical or magic immunity conditioned on a correctable Boolean state owned by the current character. The declaration SHALL expose its source, type, active state, and lifecycle for UI warnings and future consumers. This increment SHALL NOT reject generic Hit Point, Stress, or Armor Slot operations because those operations do not carry an authoritative damage type or prove that the mark represents damage.

#### Scenario: Magic Immunity reaches a rest
- **WHEN** the character completes the next Short or Long Rest while Magic Immunity is active
- **THEN** its magic-immunity declaration clears and the prior Hope spend is not restored

#### Scenario: Spectral mode is corrected
- **WHEN** the player turns Spectral mode off after its narrative ending or to correct an accidental activation
- **THEN** the physical-immunity declaration becomes inactive and the prior Stress mark is not automatically cleared

`TODO(character-sheet-typed-damage-immunity)`: the future authoritative typed-damage workflow SHALL consult active immunity declarations before applying matching damage.

### Requirement: Runtime resolves owned Domain Card counts across canonical locations
A card numeric expression SHALL be able to resolve the number of owned cards for one canonical Domain across both Loadout and Vault. The count SHALL derive from validated card instances rather than persisted totals, SHALL count each owned definition once, and SHALL remain unchanged when an owned card moves between canonical locations.

#### Scenario: Fane counts Loadout and Vault cards
- **WHEN** the character owns 3 Sage cards in the Loadout and 2 Sage cards in the Vault
- **THEN** `ownedDomainCount(Sage)` resolves to 5

#### Scenario: An owned Sage card moves to the Vault
- **WHEN** one owned Sage card moves from Loadout to Vault
- **THEN** `ownedDomainCount(Sage)` remains unchanged

### Requirement: Runtime conditions effects on Armor absence and resolved resource capacity
The card condition contract SHALL derive whether no Armor is equipped from canonical Equipment state and whether a current player resource equals its resolved maximum. These conditions SHALL be reevaluated from current character state, SHALL NOT persist duplicate Boolean facts, and SHALL remove their sourced effects immediately when the condition stops matching.

#### Scenario: Bare Bones observes Armor absence
- **WHEN** the last equipped Armor is unequipped
- **THEN** `armorUnequipped` becomes true and Bare Bones can project its sourced Armor Score and threshold replacements without a state mutation

#### Scenario: Voice of Reason observes maximum Stress
- **WHEN** marked Stress equals resolved maximum Stress
- **THEN** `resourceAtCapacity("stress")` becomes true, including after another card changes maximum Stress

### Requirement: Runtime scopes Proficiency modifiers to canonical Damage Roll dice counts
A card feature SHALL be able to add to resolved Proficiency only while evaluating a Damage Roll expression that canonically derives its dice count from Proficiency. The scoped value SHALL NOT change the character's global Proficiency, fixed Damage Roll expressions, Feature Rolls, usages, token capacities, or other Proficiency-derived values.

#### Scenario: Voice of Reason modifies Proficiency-scaled damage
- **WHEN** Voice of Reason is active at maximum Stress, base Proficiency is 3, and Bolt Beacon requests its `d8+2 using Proficiency` Damage Roll
- **THEN** the runtime requests `4d8+2` magic damage and identifies Voice of Reason as the additional-die source

#### Scenario: Voice of Reason does not modify fixed Tempest damage
- **WHEN** Voice of Reason is active at maximum Stress and Tempest requests Blizzard damage
- **THEN** the runtime requests the unchanged fixed `2d20+8` expression

#### Scenario: Voice of Reason does not modify a Feature Roll
- **WHEN** Voice of Reason is active at maximum Stress and Unyielding Armor requests its Proficiency-scaled Feature Roll
- **THEN** the Feature Roll uses base Proficiency without the Damage-Roll-only bonus

### Requirement: Runtime resolves effective instance features centrally
The runtime SHALL use one effective-feature resolver whenever it initializes, validates, enumerates, looks up, executes, refreshes, or presents features belonging to a card instance. An ordinary instance SHALL resolve its canonical definition features. A composed Mixed Ancestry instance SHALL resolve only its selected canonical top and bottom features and SHALL retain the source definition, feature ID, and position in all derived provenance.

#### Scenario: Execute a selected Mixed Ancestry action
- **WHEN** the player confirms an action declared by the selected bottom source feature
- **THEN** runtime resolves and executes that canonical feature against the composed instance state with its original source provenance

#### Scenario: Unselected source feature declares an action
- **WHEN** either source ancestry contains another feature that was not selected by the composition
- **THEN** that action is absent from lookup, reachability, and presentation

### Requirement: Composed features participate in every generic runtime path
Selected Mixed Ancestry features SHALL use the same declared state, bounds, actions, modifiers, declared rolls, lifecycle transitions, placement conditions, resource operations, and automation boundary as their source features. Runtime SHALL NOT add ancestry-name or source-definition branches to approximate selected-feature behavior.

#### Scenario: Selected feature refreshes on rest
- **WHEN** a selected source feature declares a per-rest usage and the applicable rest completes
- **THEN** the composed instance refreshes that usage through the generic lifecycle transition

#### Scenario: Selected feature contributes a modifier
- **WHEN** a valid selected source feature declares a deterministic always-active player modifier
- **THEN** projection includes the modifier once with composed-instance and source-feature provenance

### Requirement: Composed state excludes obsolete source mechanics
Creating or correcting a Mixed Ancestry SHALL initialize and validate state only for its current selected features. Replacing one source SHALL preserve state that remains compatible with an unchanged selected feature, remove state owned exclusively by the replaced feature, and initialize state required by the replacement in one atomic transition.

#### Scenario: Correct the bottom source
- **WHEN** a Mixed Ancestry retains its top feature and replaces its bottom feature
- **THEN** compatible top state remains, obsolete bottom state is removed, and required replacement state is initialized

### Requirement: A card action is never blocked by context the Sheet cannot know
The Character Sheet is a tabletop aid. A card action SHALL be executable whenever the card is active and its player-owned requirements are met. The runtime SHALL NOT reject an action, and the interface SHALL NOT disable it, because of anything the Sheet cannot authoritatively know: that a roll, an attack, or damage happened; the result or dice of a roll; whether a roll succeeded or was with Hope or Fear; a damage type, a range, or a number of marks from an event outside the Sheet; or a narrative precondition. The trigger and the trigger-reading conditions declared on an action SHALL describe when the rule applies and SHALL NOT gate it. Invoking the action is the player's confirmation; the GM may allow a use by narrative and the player may have rolled physical dice. Where any other requirement says an effect applies "after the player confirms" an event, on a "qualifying" or "confirmed" roll, attack, or damage, or to a "linked" roll, this requirement governs: invoking the action is that confirmation, and a linked roll is optional.

The only reasons an action MAY be unavailable are player-owned state the Sheet holds: the card is not active; a Hope cost exceeds current Hope or a Stress, Hit Point, or Armor Slot mark exceeds the resolved capacity; a limited use is spent; a card or value the action asks the player to choose is missing or out of bounds; a requirement on state the Sheet owns is not met (the Loadout count of a Touched card, a mode or toggle of the same feature, an active resource restriction, the Beastform restriction on Domain actions). Each of these SHALL stay correctable by the player where the project rules make the state correctable.

#### Scenario: Strange Patterns with physical dice
- **WHEN** a Wizard who rolled their Strange Patterns number on physical dice opens Resolve Strange Pattern, with no roll made in the app
- **THEN** the action is available, and confirming Gain Hope gains 1 Hope within the Hope maximum

#### Scenario: A rule tied to a roll with Hope or Fear
- **WHEN** a Call of the Slayer Warrior confirms Store Slayer Die, or a Call of the Brave Warrior confirms Courage, with no roll made in the app
- **THEN** the die is stored within the pool's capacity, or the Hope is gained, without the Sheet asking what the roll showed

#### Scenario: A rule tied to an attack
- **WHEN** a Ranger confirms Hold Them Off or Ranger's Focus, or a Guardian confirms Revenge, with no attack recorded in the app
- **THEN** the declared Hope or Stress cost is applied and the declared owned state is set, without the Sheet asking whether the attack succeeded or at what range

#### Scenario: A rule tied to damage
- **WHEN** a Guardian confirms Iron Will or Valor-Touched's armor recovery, with no damage recorded in the app
- **THEN** the declared mark or clear is applied within its bounds, without the Sheet asking for the damage type or the marks taken

#### Scenario: The GM allows a use by narrative
- **WHEN** the declared trigger did not happen as written and the GM lets the player use the feature
- **THEN** the action is available and applies its player-owned effect

#### Scenario: An owned cost cannot be paid
- **WHEN** a triggered action costs 3 Hope and the character has 2
- **THEN** the action is unavailable, the reason names the Hope cost, and nothing is applied

#### Scenario: A Touched card below its Loadout count
- **WHEN** a Touched card has fewer than four cards of its Domain in the Loadout
- **THEN** its action is unavailable and the reason names the Loadout requirement

#### Scenario: Nothing happens by itself
- **WHEN** a roll that would qualify for a feature is made and the player invokes no action
- **THEN** no resource, card state, or use changes

### Requirement: Roll-linked effects apply to a linked roll or are left to the player
An action step that changes a roll (a bonus to a roll, a reroll, an added or doubled die, a swap of the Duality Dice) SHALL be applied to a roll made in the app when one of the declared kind is linked to the action. When no such roll is linked, the action SHALL still apply its player-owned costs, uses, and state, and SHALL report the roll change as an instruction for the player to apply to their own roll; it SHALL NOT fail. A linked roll of another kind SHALL be treated as no linked roll.

A limited use whose effect depends on an amount from an outside event (the Hit Points about to be marked) SHALL be offered as an editable use mark: confirming the action marks the use and reports the rule for the player to apply by hand with the Sheet's ordinary controls. The action SHALL NOT ask for the amount, SHALL NOT require a trigger context, and SHALL NOT apply the resource change itself. The use SHALL refresh on the window its official text names.

A limited use that changes how the character's own roll is built, before it is rolled, MAY instead prepare that roll from the card: the player makes the choice the rule offers, and the card opens the shared dice interface with the roll prepared and its source recorded, marking the use. The Sheet SHALL NOT interpret the result.

#### Scenario: Slayer Die on an attack rolled outside the card
- **WHEN** a Warrior spends a Slayer Die on an attack that was not rolled from a card
- **THEN** the die leaves the pool and the action reports the die to roll and add to the attack roll

#### Scenario: A linked roll exists
- **WHEN** a Slayer Die is spent on a damage roll that was made in the app and is linked to the action
- **THEN** the die is added to that roll as before

#### Scenario: A reroll with physical dice
- **WHEN** a Sorcerer confirms Volatile Magic with no linked damage roll
- **THEN** 3 Hope is spent and the action reports that the damage dice are rerolled by the player

#### Scenario: Swapping the Duality Dice
- **WHEN** a character confirms Arcana-Touched's swap, Stealth Expertise, or Nemesis with no linked roll
- **THEN** the declared cost and use are applied and the action reports the swap for the player to apply

#### Scenario: Splendor-Touched's substitution is a use the player applies
- **WHEN** a character with four Splendor cards in the Loadout confirms Splendor-Touched's damage substitution
- **THEN** its once-per-Long-Rest use is marked, no Stress, Hope, or Hit Point changes, and the player marks the Stress or spends the Hope with the Sheet's own controls

#### Scenario: Sage-Touched prepares a roll with the doubled trait
- **WHEN** a character with four Sage cards in the Loadout and Agility +2 picks Agility on Sage-Touched and confirms
- **THEN** the dice interface opens with a Duality Roll prepared at +4, sourced to Sage-Touched, and the once-per-rest use is marked

#### Scenario: Sage-Touched with Instinct
- **WHEN** the same character picks Instinct instead
- **THEN** the prepared roll uses double the character's resolved Instinct

#### Scenario: The prepared roll resolves nothing
- **WHEN** the prepared Sage-Touched roll is completed
- **THEN** no resource, card state, or use changes because of its result

#### Scenario: The Sage-Touched use is spent
- **WHEN** the once-per-rest use is marked
- **THEN** the action is unavailable, the reason names the spent use, and the player can clear the mark to correct it

#### Scenario: The uses refresh on their own windows
- **WHEN** a Short Rest is completed
- **THEN** the Sage-Touched use is refreshed and the Splendor-Touched use is not; a Long Rest refreshes both

#### Scenario: The passive benefits stay automatic
- **WHEN** the Loadout holds four cards of the Domain
- **THEN** Splendor-Touched adds 3 to the Severe threshold, and Sage-Touched adds 2 to Spellcast Rolls while the player has its Natural Environment toggle on

### Requirement: A feature that works as a weapon offers its Damage Roll
A card feature whose rule deals a stated die of damage using the character's Proficiency SHALL declare that damage as a Damage Roll of the card, with the die, modifier, and damage type the rule states, and the Sheet SHALL offer it on the card. Its attack SHALL be offered beside the damage as a roll of the card, as the roll bonuses capability defines: an Attack Roll with the trait the card states or lets the player choose, or the spell's own Spellcast Roll (Attack). Those rolls SHALL be the only description of the feature's attack: no card feature SHALL declare an attack profile. The Damage Roll SHALL take the bonuses the Sheet adds to damage of its type, SHALL be named in the dice interface by the card and the feature as written on the card, and SHALL NOT establish a hit, choose a target, or apply damage. The catalog SHALL fail verification when a feature's official text deals a die of damage using the character's Proficiency and the feature declares no Damage Roll for it; the check SHALL read the card's text, not another declaration.

#### Scenario: Roll the damage of Fangs
- **WHEN** a Level 10 Warrior with the Vampire transformation and Proficiency 4 uses the Damage Roll of Fangs
- **THEN** the dice interface opens named "Vampire · Fangs" with 4d6 and the Level added by Combat Training, and no mark on the Sheet changes

#### Scenario: Roll the damage of Elemental Breath
- **WHEN** a Drakona with Proficiency 2 uses the Damage Roll of Elemental Breath
- **THEN** the dice interface opens with 2d8 magic damage and no bonus that applies only to physical damage

#### Scenario: The attack is offered beside the damage
- **WHEN** a Vampire's Fangs or a Drakona's Elemental Breath is shown
- **THEN** the card offers the feature's Attack Roll and its Damage Roll, and nothing else describes the attack

#### Scenario: A text with damage and no Damage Roll
- **WHEN** a card's text deals a die of damage using Proficiency and its feature declares no Damage Roll
- **THEN** the catalog verification fails and names the feature

### Requirement: A state mechanic may change a state another card holds
A state mechanic SHALL be able to name the card and the feature that hold the state it changes, instead of a state of its own feature. The runtime SHALL apply the change to the character's active instance of that card, atomically with the other steps of the action. When that card is not active, the action SHALL be unavailable with the inactive card as its specific reason and SHALL apply no cost. The feature that declares the mechanic SHALL keep no copy of the state; the state's bounds, lifecycle transitions, and control SHALL remain those of the card that holds it. The runtime SHALL resolve this from the declaration and SHALL NOT branch on a card's identity.

#### Scenario: Two cards turn on the Rogue's Cloaked
- **WHEN** a Nightwalker Rogue invokes Shadow Stepper or Vanishing Act with the Rogue class card active and a free Stress slot
- **THEN** 1 Stress is marked and the class card's Cloaked mark is on, and neither subclass card holds a Cloaked state

#### Scenario: A rest clears the one mark
- **WHEN** the character rests after either card turned Cloaked on
- **THEN** the class card's Cloaked mark is cleared by its own transition

#### Scenario: The holder is not active
- **WHEN** the action is invoked and the card that holds the state is not active
- **THEN** the runtime rejects the action as an inactive card and marks no Stress

### Requirement: An action may take several distinct alternatives
An action SHALL be able to declare that it takes several of its alternatives at once. The runtime SHALL then accept one or more distinct alternative IDs, SHALL run the action's own steps once for each alternative taken and each taken alternative's steps once, and SHALL apply everything atomically. It SHALL reject the action without any change when no alternative is given, when one is repeated or unknown, or when the character cannot pay the total, naming the resource. An action that does not declare this SHALL keep taking exactly one alternative.

#### Scenario: Champion's Edge with two options
- **WHEN** a character with 3 Hope submits Champion's Edge with two distinct alternatives
- **THEN** its 1 Hope cost is applied twice and both alternatives' effects are applied

#### Scenario: Not enough Hope for the pick
- **WHEN** a character with 1 Hope submits two alternatives
- **THEN** the action is rejected for insufficient Hope and no alternative is applied

#### Scenario: None or a repeat
- **WHEN** the action is submitted with no alternative or with one alternative twice
- **THEN** the action is rejected as an invalid alternative and nothing changes

### Requirement: An action may prepare a chosen Experience's roll
An action SHALL be able to declare a selection of one of the character's Experiences and a mechanic that adds that Experience, at a declared multiple of its modifier, to the Duality Roll being prepared in the shared dice interface, named with the Experience. The mechanic SHALL spend no Hope by itself: the action's declared costs are its only costs. The request SHALL join the roll being prepared as pressing an Experience on the Sheet does, and SHALL NOT resolve the roll. The runtime SHALL reject the action without any change when no Experience is selected or the selected one is not the character's.

#### Scenario: Adept
- **WHEN** a Wizard submits Adept with an Experience of +2 selected and a free Stress slot
- **THEN** 1 Stress is marked, Hope is unchanged, and a bonus of +4 named with that Experience is requested for the roll being prepared

#### Scenario: No Experience selected
- **WHEN** Adept is submitted with no Experience
- **THEN** the action is rejected as an invalid selection and no Stress is marked

### Requirement: An action may place its own card in the Vault
An action SHALL be able to declare, as one of its steps, that its card is placed in the Vault when its text says so without condition. The runtime SHALL move the card atomically with the action's other steps and SHALL NOT read a roll result to decide it. A placement that depends on a roll's result SHALL NOT be declared this way and stays in the official text.

#### Scenario: Unbreakable
- **WHEN** the player invokes Unbreakable's Feature Roll from the Loadout
- **THEN** one `1d6` Feature Roll is requested and the card is in the Vault, with no Hit Point cleared and the result not interpreted

### Requirement: Dice added to another roll are a Feature Roll
When a curated feature adds dice to another roll, with or without spending persistent tokens, the runtime SHALL request those dice as a sourced Feature Roll and SHALL never request them as a Damage Roll. They SHALL receive no bonus. The tabletop aid rolls those dice separately and the player adds them; the runtime SHALL NOT infer the qualifying attack, store a target, or apply external damage.

#### Scenario: Spellcharge spends tokens
- **WHEN** Spellcharge has 3 Current Tokens and the player confirms `Spend Tokens and Roll` with 2 selected
- **THEN** exactly 2 tokens are removed, one sourced `2d6` Feature Roll is requested, the transient selection returns to zero, and no Damage Roll is created

#### Scenario: Chokehold
- **WHEN** a character with +1 to damage rolls invokes Chokehold's roll
- **THEN** one sourced `2d6` Feature Roll is requested with no bonus

### Requirement: Runtime composes selected token spending with a dynamic roll
A feature SHALL be able to declare a transient `spendTokens` amount bounded by its current token tracker and use that same amount as the dice count of one sourced roll of the kind the feature declares. A confirmed command SHALL subtract exactly the selected tokens, request exactly that many declared dice, and reset the transient input to zero without creating persistent pending-roll state. Invalid or excessive spending SHALL change neither tokens nor rolls. Dice the rule adds to another roll SHALL be requested as a Feature Roll, as Spellcharge and Twilight Toll do. Spellcharge SHALL use a correctable Current Tokens tracker bounded from zero through the higher of 1 or the highest available Spellcast trait value; gains from incoming magic damage remain explicit player corrections.

#### Scenario: Spellcharge spends three tokens
- **WHEN** Spellcharge has 4 current tokens and the player confirms `Spend Tokens and Roll` with 3 selected
- **THEN** one sourced `3d6` Feature Roll is requested, current tokens become 1, and the transient selection returns to zero

#### Scenario: Twilight Toll overspends
- **WHEN** Twilight Toll has 3 current tokens and the player attempts to spend 4
- **THEN** the command is rejected without changing tokens or producing a roll

### Requirement: An action may give advantage or disadvantage to a roll
An action SHALL be able to declare a step that gives advantage or disadvantage to a Duality Roll. Invoking the action SHALL apply its player-owned cost, use, and state atomically and SHALL return the step as a named source. When a Duality Roll of the character is being prepared, the source SHALL be added to it. When none is, the dice interface SHALL open holding the source alone, and the Duality Roll prepared next SHALL take it. The action SHALL NOT be unavailable, and SHALL NOT fail, because no roll is being prepared, and the Sheet SHALL NOT refuse the source for the kind of Duality Roll it joins. Only player-owned state SHALL make the action unavailable.

#### Scenario: Reckless with an attack being prepared
- **WHEN** the player has pressed a weapon's attack and then presses Reckless
- **THEN** 1 Stress is marked and the prepared attack has advantage, named with Reckless

#### Scenario: Reckless with nothing prepared
- **WHEN** the player presses Reckless with no roll being prepared
- **THEN** 1 Stress is marked and the dice interface opens with advantage set and named with Reckless, waiting for a roll

#### Scenario: The waiting advantage is taken
- **WHEN** advantage from Reckless is waiting and the player presses a weapon's attack
- **THEN** the attack is prepared with that advantage

#### Scenario: Quick Reactions without Stress to mark
- **WHEN** the Elf's Stress is full and the player looks at Quick Reactions
- **THEN** the action is unavailable and names the Stress as the reason

#### Scenario: Deft Deceiver
- **WHEN** the player presses Deft Deceiver while a Presence roll is being prepared
- **THEN** 1 Hope is spent and the roll has advantage

#### Scenario: Advantage meets a prepared disadvantage
- **WHEN** a Vampire with 0 Feed tokens prepares an attack and presses Boost
- **THEN** 1 Stress is marked, the roll names Feed and Boost, and the control is on none

### Requirement: Strategic Approach offers its three options as one choice
Strategic Approach SHALL offer one action that spends one Strategy Token and asks for one of its three options. The option to attack with advantage SHALL give advantage to a roll as any such action does. The other two options SHALL change nothing but the token and SHALL leave their effect to the official text.

#### Scenario: Attack with advantage is picked
- **WHEN** the player holds 2 Strategy Tokens, picks the attack option, and applies it
- **THEN** 1 token is spent and advantage is added to the roll being prepared, or waits for the next one

#### Scenario: Another option is picked
- **WHEN** the player picks the option that adds a d8 to the damage
- **THEN** 1 token is spent and no roll is changed

#### Scenario: No tokens
- **WHEN** the card holds 0 Strategy Tokens
- **THEN** the action is unavailable and names the tokens as the reason

