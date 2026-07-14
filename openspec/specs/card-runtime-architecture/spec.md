# card-runtime-architecture Specification

## Purpose

Define the stable public facades, internal module boundaries, authoritative rule paths, and compatibility guarantees of the Character Card engine.

## Requirements

### Requirement: Card runtime exposes a stable compatibility facade
The card engine SHALL preserve `lib/card-runtime.ts`,
`lib/card-validation.ts`, and `lib/card-types.ts` as the supported import
facades while their implementations are divided into focused internal modules.
Existing exported names, parameter and result contracts, error codes, source
provenance, and observable behavior SHALL remain compatible throughout the
refactor.

#### Scenario: Existing consumer uses the runtime facade
- **WHEN** an existing Character Sheet, persistence, dice bridge, Companion, or test consumer imports a current public card runtime symbol
- **THEN** the import remains valid and produces the same typed result or domain error for the same input

#### Scenario: Runtime action is rejected
- **WHEN** a public action receives input that previously produced a `CardActionError`
- **THEN** the refactored facade returns the same error code without a partial character, card, roll, usage, or lifecycle mutation

### Requirement: Card engine modules have cohesive acyclic responsibilities
Internal card-engine modules SHALL separate public contracts, card
collection/placement, state mutation, numeric evaluation and conditions,
derived effects, Beastform behavior, action execution, lifecycle processing,
and validation. Dependencies SHALL flow from orchestration toward focused
domain modules and shared contracts, and the internal card-engine dependency
graph SHALL contain no cycle.

#### Scenario: Internal dependency graph is checked
- **WHEN** the card-engine modules are analyzed after extraction
- **THEN** no module participates in a circular dependency and no focused module imports the public facade to reach another internal module

#### Scenario: New numeric expression behavior is added later
- **WHEN** a future reviewed feature extends numeric expression evaluation
- **THEN** the change can be implemented and tested in the expression boundary without editing placement, Beastform, lifecycle, or catalog-generation modules

### Requirement: Card mutations and evaluations retain one authoritative path
Every public runtime operation SHALL delegate state bounds, resource
operations, numeric expressions, conditions, usage limits, source provenance,
and lifecycle resets to one authoritative implementation for that rule. Module
extraction SHALL NOT introduce compatibility copies that can diverge from the
runtime path used by Character Sheet actions.

#### Scenario: State correction and action mutate the same tracker
- **WHEN** a manual correction and a mechanic-driven action target the same declared token state
- **THEN** both resolve the same minimum, maximum, capacity, and underflow rules through the shared state boundary

#### Scenario: Damage Roll Proficiency is evaluated from two consumers
- **WHEN** the UI preview and action executor resolve the same Proficiency-derived Damage Roll
- **THEN** both use the same expression and scoped-modifier implementation and report the same dice count and provenance

### Requirement: Validation preserves deterministic issue contracts
The validation facade SHALL preserve complete-catalog validation, per-path issue
reporting, feature reachability enforcement, and throwing assertion behavior.
For identical invalid input, validation SHALL return the same set and stable
order of `{path, message}` issues as the pre-refactor baseline.

#### Scenario: Invalid feature contains several defects
- **WHEN** the same invalid catalog fixture is validated before and after module extraction
- **THEN** the ordered validation issues contain the same paths and messages and the assertion facade still rejects the catalog

#### Scenario: Valid generated catalog is validated
- **WHEN** the checked-in generated definitions pass through the refactored validation facade
- **THEN** validation returns no issues without importing runtime action execution

### Requirement: Refactor preserves persisted and generated contracts
The refactor SHALL NOT change card schema versions, canonical definition IDs,
feature IDs, state keys, location records, roll request/result shapes, or
persisted Character Card state. It SHALL introduce no migration and no new
runtime dependency.

#### Scenario: Existing character record is projected
- **WHEN** a valid pre-refactor character record is loaded after the refactor
- **THEN** its cards, mutable states, locations, usages, and derived behavior resolve without migration or data loss

#### Scenario: Public type declarations are compiled
- **WHEN** existing runtime consumers are typechecked against the refactored facades
- **THEN** they compile without being redirected to internal implementation modules

