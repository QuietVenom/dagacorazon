## ADDED Requirements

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
- **WHEN** a Guardian confirms Iron Will, Advance Unstoppable, or Valor-Touched's armor recovery, with no damage recorded in the app
- **THEN** the declared mark, die step, or clear is applied within its bounds, without the Sheet asking for the damage type or the marks taken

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

## MODIFIED Requirements

### Requirement: Runtime executes declared card operations atomically
The card runtime SHALL validate activation on Sheet-owned state, resources, usage, declared state, and selections before applying a feature command. It SHALL NOT validate a trigger context or the presence of a roll as a precondition. A rejected command SHALL NOT return partial character, card-state, usage, roll, or lifecycle mutations.

#### Scenario: State operation cannot be completed
- **WHEN** a feature command attempts to spend more stored dice or resources than the character owns
- **THEN** the runtime rejects the command and preserves all pre-command state

#### Scenario: No trigger context is supplied
- **WHEN** a command for an action with a declared trigger arrives with no trigger context
- **THEN** the runtime applies the action's player-owned steps as one atomic change

### Requirement: Dice results require explicit feature confirmation
The runtime SHALL treat dice results as non-authoritative input. A completed roll with Hope, Fear, or any qualifying value SHALL NOT by itself gain or spend resources, activate a feature, or mutate card state. A player or GM SHALL explicitly invoke the applicable action; that invocation is the confirmation, and the runtime SHALL NOT require the roll or its values in order to apply player-owned effects.

#### Scenario: Accidental roll with Fear
- **WHEN** a player completes a roll with Fear but does not invoke any card action
- **THEN** Hope, Stress, card state, and feature usages remain unchanged

#### Scenario: The player invokes the action after rolling physical dice
- **WHEN** the player invokes a feature that applies on a roll with Fear and no roll exists in the app
- **THEN** the feature's player-owned effect is applied

### Requirement: Card actions exchange typed roll requests and results
A card feature SHALL be able to request a supported roll and SHALL reference completed roll results by immutable ID. Before transforming a linked result the runtime SHALL check that it belongs to the character and is of the roll kind the mechanic declares. A result that does not match SHALL be treated as no linked roll: the action SHALL still apply its player-owned cost and SHALL report the roll change for the player to apply. The runtime SHALL NOT validate the roll's outcome.

#### Scenario: Feature requests a Spellcast Roll
- **WHEN** Minor Illusion is activated
- **THEN** the runtime returns a Spellcast Roll request with its source feature and Difficulty 10

#### Scenario: Damage reroll uses an unrelated result
- **WHEN** Volatile Magic references a roll result that is not the character's qualifying magic attack damage roll
- **THEN** the runtime spends the Hope, leaves that result untouched, and reports the reroll for the player to apply

### Requirement: Class audit actions require authoritative confirmation
Corrected Class actions SHALL treat rolls and entered trigger data as non-authoritative until the player invokes the feature; invoking it is the confirmation, and the Sheet asks for no qualifying context. Player-owned stored dice and linked roll transformations SHALL retain source provenance, while narrative, ally, and adversary consequences SHALL not become executable state.

#### Scenario: Unrelated roll matches a Class trigger
- **WHEN** a completed roll appears to qualify for Ranger's Focus, Strange Patterns, or Unstoppable but no feature action is invoked
- **THEN** player resources, Class card state, Companion state, and roll history remain unchanged
