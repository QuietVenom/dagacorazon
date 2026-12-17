## MODIFIED Requirements

### Requirement: The page never overflows sideways
At any window width from 320 pixels, the page SHALL NOT scroll horizontally. Only a region that owns a horizontal scroll (a carousel track) MAY be wider than the window. The site navigation SHALL fit at every width. Below the frontier it SHALL show the logo, its section links as icons with their accessible names, and one menu button; the menu SHALL hold the language selector, the install page, Donate, and Sign in, and every control of the bar and of the menu SHALL be at least 44 pixels in each direction. From the frontier the navigation SHALL show every entry in the bar and no menu button. An entry of the navigation SHALL be declared once and read by both layouts.

#### Scenario: Navigation on a narrow phone
- **WHEN** any screen is opened at 320 pixels wide
- **THEN** the navigation is exactly as wide as the window and shows the logo, the four section icons, and the menu button

#### Scenario: Navigation on a tablet
- **WHEN** any screen is opened at 768 pixels wide
- **THEN** the page is exactly as wide as the window, and the language selector and the sign-in link are in the menu the menu button opens

#### Scenario: The phone menu
- **WHEN** the player presses the menu button on a phone
- **THEN** a floating module lists the language selector, "Install the app", Donate, and Sign in, and closing it returns focus to the menu button

#### Scenario: Navigation on a desktop
- **WHEN** any screen is opened at 1366 pixels wide
- **THEN** the navigation shows the wordmark, the section names, the language selector, the install link, Donate, and Sign in, and no menu button
