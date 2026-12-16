## MODIFIED Requirements

### Requirement: The page does not scroll at desktop sizes
In a window at least 800 pixels tall, or an upright window (taller than wide) at least 620 pixels tall, the Sheet SHALL fill the window below the site navigation and the page SHALL NOT scroll vertically or horizontally, in the desktop layout from the app's frontier of 1366 pixels wide and in the phone layout below that. In a shorter window the page SHALL scroll vertically, a card SHALL keep its minimum height, and no module SHALL be squeezed to fit. Content that does not fit SHALL scroll inside its own region: the State module, a carousel track horizontally, a card's body text, the gold sub-module, a Details column, and the Companion tab. Nothing that belongs to the Sheet SHALL be reachable only by scrolling the page.

#### Scenario: Reference window
- **WHEN** a Level 10 character is opened at 1440 by 900 pixels on any tab
- **THEN** the page has no vertical scroll and every module is visible

#### Scenario: Short window
- **WHEN** the window is 1440 by 800 pixels
- **THEN** the State module scrolls inside its frame, a card is at least 300 pixels tall, and the page does not scroll

#### Scenario: Window too short to hold the Sheet
- **WHEN** the window is 1440 by 700 pixels
- **THEN** the Sheet shows its desktop layout, the page scrolls, and a card is at its minimum height

#### Scenario: Long card text
- **WHEN** a feature's text is taller than its card
- **THEN** the text scrolls inside the card and the card's controls and footer stay visible

### Requirement: The Sheet has a phone layout that avoids scrolling
Below the app's frontier of 1366 pixels wide, the Sheet SHALL use a phone layout that, in a window at least 800 pixels tall or an upright window at least 620 pixels tall, fills the window below the site navigation without scrolling the page: a compact State block fixed at the top, one view at a time below it, and a bar of views fixed at the bottom. The compact State block SHALL show the character's name, the identity control, the Level, the "Edit character" link, the rest control, Hope, Hit Points, Stress, and Armor Slots each with its count, pips, and clear and mark controls, and the damage thresholds, and SHALL show the assessment notice; the results of actions are toasts, as on a desktop. The views SHALL be Action, Cards, Inventory, Vault, and More. Action SHALL be the view shown when no tab is requested and SHALL hold the six Traits, Evasion, the Armor Score, Proficiency, the active attacks, and the Experiences. Cards, Inventory, and Vault SHALL hold the same carousels, selectors, filters, and controls as on a desktop, showing one card at a time with a hint of the next; gold SHALL be a row of three counters above the Inventory carousel. More SHALL hold Details and, for a character with a Beastbound Companion, the Companion, and SHALL be the only view that scrolls as a whole, inside its frame. Every control of the desktop layout SHALL be available in the phone layout. The Sheet SHALL NOT overflow horizontally at 390 pixels outside a carousel's own track, and the global dice control SHALL sit above the bar of views.

#### Scenario: Open the Sheet on a phone
- **WHEN** the Sheet is opened at 390 by 844 pixels with no tab in the URL
- **THEN** the Action view is shown under the State block, the bar of views is at the bottom, and the page does not scroll

#### Scenario: Mark a vital from any view
- **WHEN** the player is on the Inventory view and takes Stress
- **THEN** one press of the Stress mark control in the State block marks it without leaving the view

#### Scenario: One card at a time
- **WHEN** the Cards view is shown at 390 pixels
- **THEN** one card fills most of the track, the next one shows at its edge, and the previous and next controls move one card

#### Scenario: Details on a phone
- **WHEN** the player opens More
- **THEN** Details is shown, the view scrolls inside its frame, and the State block and the bar of views stay in place

#### Scenario: Open the Sheet on a tablet
- **WHEN** the Sheet is opened at 800 by 1100 pixels
- **THEN** it shows the phone layout, with the State block at the top and the bar of views at the bottom, and the page does not scroll

#### Scenario: A tablet 1280 pixels wide in landscape
- **WHEN** the Sheet is opened at 1280 by 620 pixels
- **THEN** it shows the phone layout, the page scrolls, the bar of views stays at the bottom, and a card is at its minimum height

#### Scenario: An upright phone shorter than 800 pixels
- **WHEN** the Sheet is opened at 390 by 700 pixels
- **THEN** the page does not scroll and the bar of views is at the bottom

#### Scenario: The footer is never shown
- **WHEN** the Sheet is opened at any window size
- **THEN** the site footer is not shown, whether the page scrolls or not

#### Scenario: Short window
- **WHEN** the window is wider than tall and less than 800 pixels tall, or upright and less than 620 pixels tall
- **THEN** the page scrolls and every control remains reachable
