# app-installation Specification

## Purpose
What makes Dagacorazón installable on a device: its manifest and icons, the install page with its button and its guide, how the install state is decided, and what the page says about characters kept in the browser.

## Requirements
### Requirement: The app can be installed from the browser
The app SHALL publish a web app manifest with a stable identity, the whole site as its scope, the home page as its start page, a standalone window, the app's dark background and theme colour, and its name "Dagacorazón". It SHALL publish icons of 192 and 512 pixels, a separate maskable icon of 512 pixels whose mark stays inside the central 80 percent, and an Apple icon of 180 pixels. Installing SHALL NOT require a service worker, and the app SHALL register none.

#### Scenario: A phone browser reads the manifest
- **WHEN** a browser requests the app's manifest
- **THEN** it receives the name, the standalone display, the start page, and icons of 192 and 512 pixels and a maskable one

#### Scenario: The installed app is opened
- **WHEN** the player opens the app from its icon
- **THEN** it opens in its own window, without the browser's address bar, on the home page

#### Scenario: The device has a notch or a status bar
- **WHEN** the installed app is open on a phone whose status bar overlaps the page
- **THEN** the top bar sits below the status bar and no control is covered

### Requirement: The app's icon is the dagger mark from one geometry
The navigation logo, the browser icon, the Apple icon, and the installed app's icons SHALL be drawn from one declared geometry of the dagger mark, in gold on the app's dark background. No icon SHALL hold its own copy of the shape.

#### Scenario: The mark is redrawn
- **WHEN** the geometry of the mark changes
- **THEN** the navigation logo and every app icon change with it, and no other file is edited

### Requirement: An install page offers the button and the guide
The app SHALL have an "Install the app" page in English, Spanish, and Brazilian Portuguese. While the browser has offered an install prompt, the page SHALL show one install button; pressing it SHALL open the browser's prompt, and the page SHALL NOT open the prompt by itself. The page SHALL always show the manual steps for iOS and for Android, with the steps of the device in use shown first and the other selectable. The page SHALL say that an internet connection is required.

#### Scenario: The browser offers to install
- **WHEN** the browser has offered an install prompt and the player opens the page
- **THEN** the install button is shown above the steps, and nothing opens until it is pressed

#### Scenario: The browser offers nothing
- **WHEN** the page is opened in Safari on an iPhone
- **THEN** no install button is shown and the iOS steps are shown: open in Safari, Share, Add to Home Screen, open the app

#### Scenario: Another device's steps
- **WHEN** the player on an iPhone selects Android
- **THEN** the Android steps are shown

### Requirement: Install state is decided by what the browser reports
The app SHALL hold one install state with exactly these values: installed, a prompt is ready, a prompt is open, or manual. It SHALL be installed only when the browser reports the app installed or the window is standalone; accepting the prompt SHALL NOT by itself count as installed. A dismissed or failed prompt SHALL return to manual and say so, with the steps still shown. One module SHALL listen to the browser's install events.

#### Scenario: The player accepts the prompt
- **WHEN** the player accepts the browser's prompt and the browser has not yet reported the app installed
- **THEN** the page does not say the app is installed

#### Scenario: The player dismisses the prompt
- **WHEN** the player dismisses the browser's prompt
- **THEN** the page says the installation was not completed and keeps the manual steps

#### Scenario: The app is already installed
- **WHEN** the page is opened inside the installed app
- **THEN** it says the app is installed and shows no install button

### Requirement: The install page says where characters are kept
The install page SHALL say, before the steps, that characters are kept on the device in the browser where they were made, and that to see them in the installed app the player downloads them and loads them there. It SHALL link to the existing controls for that. Installing SHALL NOT change, move, or copy any stored document.

#### Scenario: A player with characters installs on an iPhone
- **WHEN** the player reads the install page
- **THEN** the page tells them to download their characters first and to load them in the installed app

#### Scenario: Stored documents after installing
- **WHEN** the app is installed
- **THEN** every stored character, Workshop resource, and Canvas session in the browser is unchanged

