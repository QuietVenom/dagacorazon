# responsive-layout Specification

## Purpose
The widths at which every screen changes its structure: two layouts, phone and desktop, and the one frontier that separates them. A tablet receives the phone layout; height never chooses the layout.

## Requirements
### Requirement: The app has two layouts and one frontier
Every screen SHALL have a phone layout and a desktop layout and no other. The desktop layout SHALL apply from 1366 pixels of window width and the phone layout below that, on every screen, the site navigation included. The height of the window SHALL NOT choose the layout. A tablet SHALL receive the phone layout. The phone layout SHALL be the base and the desktop layout SHALL be what the frontier adds.

#### Scenario: Tablet in landscape
- **WHEN** any screen is opened at 1024 or 1180 pixels wide
- **THEN** it shows its phone layout

#### Scenario: Tablet in landscape, 1280 pixels wide
- **WHEN** any screen is opened at 1280 by 620 pixels
- **THEN** it shows its phone layout

#### Scenario: Tablet in portrait
- **WHEN** any screen is opened at 800 by 1100 pixels
- **THEN** it shows its phone layout and the navigation is as wide as the content under it

#### Scenario: The frontier
- **WHEN** a screen is opened at 1365 pixels wide and then at 1366
- **THEN** it shows its phone layout at 1365 and its desktop layout at 1366

#### Scenario: A short desktop window
- **WHEN** a screen is opened at 1440 by 700 pixels
- **THEN** it shows its desktop layout

### Requirement: The frontier is declared once
The width of the frontier SHALL be declared in one place and read from it by style rules and by scripts. A component SHALL NOT use another width breakpoint to change its structure. A smaller breakpoint MAY refine the phone layout (columns, spacing, text size) and SHALL NOT show a structure or a label that belongs to the desktop layout. An automated check SHALL fail, naming the file, when a component uses a width breakpoint other than the frontier and the phone refinement.

#### Scenario: A stray breakpoint
- **WHEN** a component is given a layout class for 1024 pixels
- **THEN** the check fails and names the file

#### Scenario: A script asks which layout applies
- **WHEN** a script needs to know whether the phone layout is shown
- **THEN** it reads the shared declaration and holds no width of its own

### Requirement: The page never overflows sideways
At any window width from 320 pixels, the page SHALL NOT scroll horizontally. Only a region that owns a horizontal scroll (a carousel track) MAY be wider than the window. The site navigation SHALL fit at every width: below the frontier its section links SHALL be icons with their accessible names, and the language selector and the sign-in link SHALL remain reachable.

#### Scenario: Navigation on a tablet
- **WHEN** any screen is opened at 768 pixels wide
- **THEN** the page is exactly as wide as the window and the language selector and the sign-in link are visible

#### Scenario: Navigation on a desktop
- **WHEN** any screen is opened at 1366 pixels wide
- **THEN** the navigation shows the wordmark and the section names

### Requirement: Text is not squeezed by the layout
At every width, a name or a value a screen shows SHALL be readable: it SHALL NOT be broken inside a word by a column too narrow for it, and SHALL NOT overlap another control. A phone layout shown in a wide window SHALL keep its content under a maximum measure, centred, instead of stretching one column across the window.

#### Scenario: Builder header on a tablet
- **WHEN** the Builder is opened at 1024 pixels wide for a character with a long subclass name
- **THEN** the Level, Class, Subclass, Heritage and Domains are each read on whole words

#### Scenario: Weapon names
- **WHEN** the Sheet is opened at 1180 pixels wide
- **THEN** each weapon's name is complete and does not touch its roll plates

