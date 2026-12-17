## ADDED Requirements

### Requirement: A bonus may be a multiple of a card's own tokens
A stat modifier SHALL be able to take its value from the current count of a token tracker of its own feature, times a declared amount. While the tracker holds tokens the bonus SHALL be added to every roll of its kind the Sheet prepares or shows and named with the card as its source; with no token nothing SHALL be added or shown. The Sheet SHALL NOT remove tokens because a roll was prepared or made: the player clears them with the tracker's own controls.

#### Scenario: Never Upstaged
- **WHEN** a character with 2 Never Upstaged tokens presses a weapon's damage or a card's Damage Roll
- **THEN** the roll adds 10 and names Never Upstaged, and the tokens stay at 2

#### Scenario: No tokens
- **WHEN** Never Upstaged holds no token
- **THEN** damage rolls are prepared as without the card and nothing names it
