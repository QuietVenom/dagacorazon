import { getCardDefinition } from "@/lib/card-catalog";
import type { CharacterCardInstance } from "@/lib/card-runtime";
import type { PlayerDomain, PlayerExperience } from "@/lib/player-character";
import {
  declaredDomainGrants,
  type DeclaredDomainGrant,
} from "@/lib/player-character-domain-grants";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

/**
 * Chronological acquisition rules shared by selectors, commands (through
 * assessment), assessment, and projection. Everything here answers "what was
 * available when this exact creation or Level choice was made", never "what
 * does the character own now".
 */

/** Experiences canonically acquired at or before `level`, same Level included. */
export function acquiredExperiences(
  record: PlayerCharacterRecord,
  level: number,
): PlayerExperience[] {
  const ids = new Set<string | null>([
    ...record.creation.experienceIds,
    ...record.progression.levels
      .filter((entry) => entry.level <= level)
      .map((entry) => entry.tierExperienceId),
  ]);
  return record.experiences.filter((experience) => ids.has(experience.id));
}

/**
 * Multiclass Domains acquired at or before `level`. `isComplete` lets callers
 * holding an assessment restrict the result to rules-valid Multiclass choices;
 * without it a structurally complete selection counts.
 */
export function multiclassDomainsAt(
  record: PlayerCharacterRecord,
  level: number,
  isComplete: (requirementId: string) => boolean = () => true,
): Set<PlayerDomain> {
  const domains = new Set<PlayerDomain>();
  for (const entry of record.progression.levels) {
    if (entry.level > level) continue;
    entry.advancements.forEach((selection, slot) => {
      if (
        selection?.kind === "multiclass" &&
        selection.domain &&
        selection.classCardInstanceId &&
        selection.foundationCardInstanceId &&
        isComplete(`level:${entry.level}.advancement.${slot}`)
      ) {
        domains.add(selection.domain);
      }
    });
  }
  return domains;
}

function primaryDomains(record: PlayerCharacterRecord): readonly PlayerDomain[] {
  const primary = getCardDefinition(
    record.cards.find(
      (card) => card.id === record.creation.classCardInstanceId,
    )?.definitionId ?? "",
  );
  return primary?.family === "class" ? primary.domains : [];
}

/**
 * One eligibility policy for normal Level cards, additional-card Advancements,
 * and feature grants: primary-Class Domains up to the acquiring Level, and
 * already-acquired Multiclass Domains up to half that Level, rounded up.
 */
export function domainEligibleAtLevel(
  record: PlayerCharacterRecord,
  definitionId: string,
  level: number,
  multiclassDomains: ReadonlySet<PlayerDomain>,
): boolean {
  const card = getCardDefinition(definitionId);
  return (
    card?.family === "domain" &&
    ((primaryDomains(record).includes(card.domain) && card.level <= level) ||
      (multiclassDomains.has(card.domain) &&
        card.level <= Math.ceil(level / 2)))
  );
}

export interface DomainGrantSource {
  source: CharacterCardInstance;
  /** Requirement scope where the source, and so its grants, were acquired. */
  scope: "creation" | `level:${number}`;
  /** Acquiring Level used for eligibility; creation is Level 1. */
  level: number;
  /** Requirement that must be complete for the source to count; null at creation. */
  viaRequirementId: string | null;
  grants: DeclaredDomainGrant[];
}

/**
 * Owned cards that declare Domain grants, with where each was acquired: the
 * creation Foundation, a Subclass upgrade, or a Multiclass Foundation.
 */
export function domainGrantSources(
  record: PlayerCharacterRecord,
): DomainGrantSource[] {
  const result: DomainGrantSource[] = [];
  const add = (
    instanceId: string | null,
    scope: DomainGrantSource["scope"],
    level: number,
    viaRequirementId: string | null,
  ) => {
    const source = record.cards.find((card) => card.id === instanceId);
    if (!source) return;
    const grants = declaredDomainGrants(source);
    if (grants.length > 0) {
      result.push({ source, scope, level, viaRequirementId, grants });
    }
  };
  add(record.creation.foundationCardInstanceId, "creation", 1, null);
  for (const entry of record.progression.levels) {
    entry.advancements.forEach((selection, slot) => {
      const via = `level:${entry.level}.advancement.${slot}`;
      const scope = `level:${entry.level}` as const;
      if (selection?.kind === "subclass") {
        add(selection.cardInstanceId, scope, entry.level, via);
      } else if (selection?.kind === "multiclass") {
        add(selection.foundationCardInstanceId, scope, entry.level, via);
      }
    });
  }
  return result;
}

export const domainGrantRequirementId = (
  scope: DomainGrantSource["scope"],
  grant: Pick<DeclaredDomainGrant, "featureId" | "grantIndex">,
) => `${scope}.domain-grant.${grant.featureId}.${grant.grantIndex}`;
