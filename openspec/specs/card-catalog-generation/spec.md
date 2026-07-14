# card-catalog-generation Specification

## Purpose

Define the deterministic, source-driven offline pipeline that parses the canonical SRD, applies reviewed curation and audits, and produces the checked-in card catalog artifacts.

## Requirements

### Requirement: Catalog generation is deterministic and source-driven
The offline catalog pipeline SHALL derive definitions and English content from
the canonical repository SRD plus reviewed curation inputs. Given identical
sources and curation, repeated generation SHALL produce byte-identical JSON
files with stable ordering, identifiers, schema versions, source references,
and trailing-newline formatting.

#### Scenario: Catalog is generated twice
- **WHEN** the generator runs twice without an SRD, parser, curation, or schema change
- **THEN** every generated definition and content file is byte-for-byte identical across both runs

#### Scenario: Generator modules are reorganized
- **WHEN** parsing, curation, audit, assembly, and output code move into focused modules
- **THEN** the checked-in catalog remains byte-for-byte identical to the pre-refactor baseline

### Requirement: Catalog pipeline separates pure stages from file output
The generator SHALL expose focused stages for source reading/parsing, canonical
group construction, reviewed override composition, audit enforcement, document
serialization, and check/write output. Parsing, curation, and audit modules
SHALL NOT write generated files, and the entrypoint SHALL orchestrate these
stages without duplicating their rules.

#### Scenario: Parser is tested with an SRD fixture
- **WHEN** a parser receives fixed source text in a focused test
- **THEN** it returns canonical definitions and content without reading an output file or writing to disk

#### Scenario: Check and write modes serialize a group
- **WHEN** both modes receive the same assembled catalog group
- **THEN** they use the same serialization implementation and differ only in whether output is compared or written

### Requirement: Reviewed curation and audit coverage remains exact
The pipeline SHALL preserve explicit reviewed overrides, intentional manual
rationales, family audits, subclass-tier audits, Domain manifest audits,
Beastform curation, unused-override detection, and expected catalog totals. An
unmatched feature, missing rationale, missing reviewed manifest entry, unused
override, or unexpected definition total SHALL fail generation and check mode.

#### Scenario: A reviewed override no longer matches parsed content
- **WHEN** an override key does not match any generated card feature
- **THEN** catalog generation fails and identifies the unused override

#### Scenario: An audited Domain manifest omits a feature
- **WHEN** the parsed canonical feature identifiers differ from the reviewed manifest
- **THEN** generation fails before writing any updated catalog output

#### Scenario: Catalog totals drift
- **WHEN** assembled cards or Beastforms differ from the expected reviewed totals without an approved source change
- **THEN** generation and check mode fail with the observed count

### Requirement: Check mode is read-only and detects stale output
`pnpm cards:check` SHALL perform the same parsing, curation, audit, assembly,
and serialization as generation while remaining read-only. It SHALL fail when
an expected generated file is missing or differs from the canonical serialized
result and SHALL leave all repository files unchanged.

#### Scenario: Generated file is stale
- **WHEN** a checked-in generated file differs from the current canonical serialization
- **THEN** check mode fails with the stale file path and does not rewrite it

#### Scenario: Catalog is current
- **WHEN** every expected generated file equals the canonical serialization
- **THEN** check mode reports the reviewed card and Beastform totals and performs no write

### Requirement: Catalog commands retain their public workflow
The existing `pnpm cards:generate` and `pnpm cards:check` commands SHALL remain
the supported generation and verification entrypoints. Module extraction SHALL
introduce no network dependency, runtime code generation, or requirement to
load the SRD in the browser.

#### Scenario: Developer regenerates cards
- **WHEN** a developer runs `pnpm cards:generate`
- **THEN** the command regenerates the same repository-local output set through the modular pipeline

#### Scenario: Application loads card definitions
- **WHEN** the Next.js application imports the checked-in card catalog
- **THEN** it consumes static generated resources and does not execute SRD parsers or generator modules at runtime

