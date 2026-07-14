/**
 * Canonical player-character JSON boundary.
 *
 * The record stores current selections and mutable player-owned state only.
 * Requirement trees, completion counters, resolved statistics, available
 * Spellcast sources, and localized content are derived on read. Schema v1/v2
 * snapshots are recoverable unsupported inputs; they are never silently
 * migrated because no trustworthy per-level acquisition ledger can be
 * fabricated from them.
 */
export * from "@/lib/player-character-record-types";
export * from "@/lib/player-character-record-validation";
export * from "@/lib/player-character-migration";
export * from "@/lib/player-character-assessment";
export * from "@/lib/player-character-projection";
export * from "@/lib/player-character-reference";
