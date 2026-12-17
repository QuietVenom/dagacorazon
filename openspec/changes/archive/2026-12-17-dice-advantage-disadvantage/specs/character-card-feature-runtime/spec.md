## ADDED Requirements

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
