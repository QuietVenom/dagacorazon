## 1. Sheet resilience

- [x] 1.1 Add a failing test: Sheet card panel for a Seraph without Traits, a Thorn Skin token pool and a Banish roll, and confirm the three passive-modifier cards project without throwing
- [x] 1.2 Return an explicit unresolved result from the display-value resolvers when the only failure is missing character context
- [x] 1.3 Render the unresolved state in the card state and action controls with localized copy and the link to Traits, keeping valid corrections
- [x] 1.4 Add the per-card error boundary and, after reading the Next.js docs for error files, the Sheet route error screen
- [x] 1.5 Verify in the browser: Seraph without Traits, then with Traits, in Spanish and Portuguese

## 2. Level Up regression coverage

- [x] 2.1 Add component tests for the Multiclass Companion steps, the capacity maximum reason and a full render in Spanish and Portuguese

## 3. Level Up polish

- [x] 3.1 List each Advancement option once with one choice per source Tier and a subdued unavailable state
- [x] 3.2 Replace the stacked Level list with compact Level navigation and label the current Level and the edited Level apart
- [x] 3.3 Remove the duplicated slot heading, number the Companion steps and group Domain Card choices by Domain
- [x] 3.4 Update the component tests for the new structure
- [x] 3.5 Verify in the browser at 390 px and desktop width in English, Spanish and Portuguese, and share before/after screenshots for review

## 4. Class guide audit

- [x] 4.1 Check the retained extraction for the nine guide pages and stop with a report if any layer is missing
- [x] 4.2 Extract and reconcile the guide facts from both text layers and the recognition output
- [x] 4.3 Validate the reconciled facts against the page renders and rule on every recognition difference
- [x] 4.4 Add the verified guide facts to the mapping and extend the catalog check
- [x] 4.5 Write the audit report with every difference from the catalog and the SRD, applying none

## 5. Close

- [x] 5.1 Run lint, type check, the full test suite and the production build
