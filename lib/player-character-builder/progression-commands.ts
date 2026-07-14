import { getCardDefinition } from "@/lib/card-catalog";
import {
  MAX_DOMAIN_LOADOUT_SIZE,
  canEnterVault,
  countDomainCardsTowardLoadoutLimit,
  createCharacterCardInstance,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { createId } from "@/lib/id";
import {
  allCardReferences,
  claimHomebrewCard,
} from "@/lib/player-character-card-references";
import type { PlayerDomain } from "@/lib/player-character";
import type { AdvancementSourceTier } from "@/lib/character-creation-catalog";
import {
  assessPlayerCharacter,
  requirementStatus,
} from "@/lib/player-character-assessment";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { resolvePlayerCharacterStatsWithCards } from "@/lib/card-runtime";
import { projectPlayerCharacterRecord } from "@/lib/player-character-projection";
import {
  fitRangerCompanion,
  rangerCompanionTrainingBudget,
  rangerCompanionExperienceLimit,
  type RangerCompanionLevel,
  type RangerCompanionTrainingSelection,
} from "@/lib/ranger-companion";
import {
  companionJoinLevel,
  companionLevel,
  reconcileCompanionProgress,
} from "./companion";
import {
  PLAYER_CHARACTER_MAX_LEVEL,
  PLAYER_CHARACTER_MIN_LEVEL,
  normalizeProgressionLedger,
  type PlayerCharacterAdvancementSelection,
  type PlayerCharacterLevelProgression,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record-types";
import { validatePlayerCharacterRecord } from "@/lib/player-character-record-validation";
import {
  domainGrantRequirementId,
  domainGrantSources,
} from "@/lib/player-character-acquisition";
import {
  findDomainGrant,
  reconcileDomainGrants,
  sameDomainGrant,
} from "@/lib/player-character-domain-grants";

// Every command result passes through grant reconciliation, so a choice never
// outlives its source card as an active orphan, and through the Companion fit,
// so progress beyond its allowance is hidden instead of rejecting the command.
const finish = (record: PlayerCharacterRecord) =>
  validatePlayerCharacterRecord(
    reconcileCompanionProgress(reconcileDomainGrants(record)),
  );

function entryIndex(record: PlayerCharacterRecord, level: number): number {
  const index = record.progression.levels.findIndex(
    (entry) => entry.level === level,
  );
  if (index < 0) throw new Error("level-not-attained");
  return index;
}

function replaceEntry(
  record: PlayerCharacterRecord,
  level: number,
  update: (
    entry: PlayerCharacterLevelProgression,
  ) => PlayerCharacterLevelProgression,
): PlayerCharacterRecord {
  const index = entryIndex(record, level);
  return {
    ...record,
    progression: {
      levels: record.progression.levels.map((entry, candidateIndex) =>
        candidateIndex === index ? update(structuredClone(entry)) : entry,
      ),
    },
  };
}

function allExperienceReferences(record: PlayerCharacterRecord): Set<string> {
  const ids = new Set<string>();
  record.creation.experienceIds.forEach((id) => {
    if (id) ids.add(id);
  });
  for (const entry of record.progression.levels) {
    if (entry.tierExperienceId) ids.add(entry.tierExperienceId);
    for (const selection of entry.advancements) {
      if (selection?.kind === "experiences") {
        selection.experienceIds.forEach((id) => {
          if (id) ids.add(id);
        });
      }
    }
  }
  return ids;
}

function removeUnreferencedMaterializedValues(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  const cardReferences = allCardReferences(record);
  const experienceReferences = allExperienceReferences(record);
  return {
    ...record,
    cards: record.cards.filter((card) => cardReferences.has(card.id)),
    experiences: record.experiences.filter((experience) =>
      experienceReferences.has(experience.id),
    ),
  };
}

function assertCompleteTarget(
  candidate: PlayerCharacterRecord,
  requirementId: string,
): PlayerCharacterRecord {
  const validated = finish(candidate);
  const assessment = assessPlayerCharacter(validated);
  if (requirementStatus(assessment, requirementId) !== "complete") {
    const reason = assessment.nodes
      .flatMap(function flatten(node): typeof assessment.nodes {
        return [node, ...(node.children?.flatMap(flatten) ?? [])];
      })
      .find((node) => node.id === requirementId)?.reason;
    throw new Error(reason ?? "invalid-progression-selection");
  }
  return validated;
}

interface EntryReferences {
  cards: Set<string>;
  experiences: Set<string>;
}

function entryReferences(
  entries: readonly PlayerCharacterLevelProgression[],
): EntryReferences {
  const cards = new Set<string>();
  const experiences = new Set<string>();
  const addCard = (id: string | null) => {
    if (id) cards.add(id);
  };
  for (const entry of entries) {
    addCard(entry.domainCardInstanceId);
    if (entry.tierExperienceId) experiences.add(entry.tierExperienceId);
    for (const selection of entry.advancements) {
      if (selection?.kind === "domainCard" || selection?.kind === "subclass") {
        addCard(selection.cardInstanceId);
      } else if (selection?.kind === "multiclass") {
        addCard(selection.classCardInstanceId);
        addCard(selection.foundationCardInstanceId);
      } else if (selection?.kind === "experiences") {
        selection.experienceIds.forEach((id) => {
          if (id) experiences.add(id);
        });
      }
    }
  }
  return { cards, experiences };
}

/** Clears references to values that no longer exist, leaving those slots pending. */
function reconcileRestoredEntry(
  entry: PlayerCharacterLevelProgression,
  cardIds: ReadonlySet<string>,
  experienceIds: ReadonlySet<string>,
): PlayerCharacterLevelProgression {
  const card = (id: string | null) => (id && cardIds.has(id) ? id : null);
  const experience = (id: string | null) =>
    id && experienceIds.has(id) ? id : null;
  return {
    ...entry,
    domainCardInstanceId: card(entry.domainCardInstanceId),
    tierExperienceId: experience(entry.tierExperienceId),
    advancements: entry.advancements.map((selection) => {
      if (!selection) return selection;
      if (selection.kind === "domainCard" || selection.kind === "subclass") {
        return { ...selection, cardInstanceId: card(selection.cardInstanceId) };
      }
      if (selection.kind === "multiclass") {
        return {
          ...selection,
          classCardInstanceId: card(selection.classCardInstanceId),
          foundationCardInstanceId: card(selection.foundationCardInstanceId),
        };
      }
      if (selection.kind === "experiences") {
        return {
          ...selection,
          experienceIds: selection.experienceIds.map(experience) as [
            string | null,
            string | null,
          ],
        };
      }
      return selection;
    }) as PlayerCharacterLevelProgression["advancements"],
  };
}

/**
 * Keeps Companion training within the Level's budget. Training that no longer
 * fits is returned so it can be saved with the hidden Levels.
 */
function fitCompanionTraining(
  record: PlayerCharacterRecord,
  level: RangerCompanionLevel = companionLevel(record),
): {
  record: PlayerCharacterRecord;
  removed: RangerCompanionTrainingSelection[];
  hiddenExperiences: NonNullable<
    PlayerCharacterRecord["companion"]
  >["experiences"];
} {
  if (!record.companion) return { record, removed: [], hiddenExperiences: [] };
  const fitted = fitRangerCompanion(record.companion, level, record.cards);
  return {
    record: { ...record, companion: fitted.companion },
    removed: fitted.removedTraining,
    hiddenExperiences: fitted.hiddenExperiences,
  };
}

/** Marks never exceed the capacity resolved for the current build. */
/** Resolved Hit Point or Stress capacity, or null when it cannot be derived. */
function resolvedCapacity(
  record: PlayerCharacterRecord,
  stat: "maxHp" | "maxStress",
): number | null {
  try {
    const projected = projectPlayerCharacterRecord(record, "en", {
      equipment: equipmentDefinitions,
    });
    const resolved = resolvePlayerCharacterStatsWithCards(
      projected.character,
      projected.cards,
    )[stat];
    return resolved.available ? resolved.value : null;
  } catch {
    return null;
  }
}

function clampMarkedResources(
  record: PlayerCharacterRecord,
): PlayerCharacterRecord {
  let projected;
  try {
    projected = projectPlayerCharacterRecord(record, "en", {
      equipment: equipmentDefinitions,
    });
  } catch {
    // Capacities cannot be resolved for equipment outside the catalog. The
    // Level change still applies and every mark stays player-correctable.
    return record;
  }
  const stats = resolvePlayerCharacterStatsWithCards(
    projected.character,
    projected.cards,
  );
  const within = (
    marked: number,
    maximum: { available: boolean; value: number },
  ) => (maximum.available ? Math.min(marked, maximum.value) : marked);
  return {
    ...record,
    marked: {
      hp: within(record.marked.hp, stats.maxHp),
      stress: within(record.marked.stress, stats.maxStress),
      hope: within(record.marked.hope, stats.maxHope),
      armorSlots: within(record.marked.armorSlots, stats.armorSlots),
    },
  };
}

function hideLevelsAbove(
  record: PlayerCharacterRecord,
  level: number,
): PlayerCharacterRecord {
  const kept = record.progression.levels.filter((entry) => entry.level <= level);
  const hidden = record.progression.levels.filter((entry) => entry.level > level);
  const lowered: PlayerCharacterRecord = {
    ...record,
    level,
    progression: { levels: kept },
  };
  // Only values owned exclusively by the hidden Levels leave the active record.
  const stillActiveCards = allCardReferences(lowered);
  const stillActiveExperiences = allExperienceReferences(lowered);
  const owned = entryReferences(hidden);
  const hides = (id: string, references: Set<string>, active: Set<string>) =>
    references.has(id) && !active.has(id);
  const hiddenCards = record.cards.filter((card) =>
    hides(card.id, owned.cards, stillActiveCards),
  );
  const hiddenExperiences = record.experiences.filter((experience) =>
    hides(experience.id, owned.experiences, stillActiveExperiences),
  );
  const hiddenCardIds = new Set(hiddenCards.map((card) => card.id));
  const hiddenExperienceIds = new Set(hiddenExperiences.map((item) => item.id));
  const visible: PlayerCharacterRecord = {
    ...lowered,
    cards: record.cards.filter((card) => !hiddenCardIds.has(card.id)),
    experiences: record.experiences.filter(
      (experience) => !hiddenExperienceIds.has(experience.id),
    ),
  };
  // Below the Level at which the Companion joined, all of its progress hides
  // with the Advancement that granted it.
  const fitted = fitCompanionTraining(visible, {
    level,
    joinedAtLevel:
      companionJoinLevel(visible) ?? companionJoinLevel(record) ?? 1,
  });
  const dormant = record.dormantProgression;
  return clampMarkedResources(
    finish({
      ...fitted.record,
      dormantProgression: {
        levels: [...hidden, ...dormant.levels],
        cards: [...hiddenCards, ...dormant.cards],
        experiences: [...hiddenExperiences, ...dormant.experiences],
        companionTraining: [...fitted.removed, ...dormant.companionTraining],
        companionExperiences: [...fitted.hiddenExperiences, ...dormant.companionExperiences],
        domainGrants: dormant.domainGrants,
      },
    }),
  );
}

function restoreLevelsThrough(
  record: PlayerCharacterRecord,
  level: number,
): PlayerCharacterRecord {
  const dormant = record.dormantProgression;
  const restoring = dormant.levels.filter((entry) => entry.level <= level);
  const remaining = dormant.levels.filter((entry) => entry.level > level);
  const owned = entryReferences(restoring);
  const restoredExperiences = dormant.experiences.filter((experience) =>
    owned.experiences.has(experience.id),
  );
  // A restored Loadout card that no longer fits waits in the Vault instead of
  // displacing a card that is active now.
  let cards = record.cards;
  for (const card of dormant.cards) {
    if (!owned.cards.has(card.id)) continue;
    const overflows =
      card.location.kind === "domain" &&
      card.location.zone === "loadout" &&
      countDomainCardsTowardLoadoutLimit(cards) >= MAX_DOMAIN_LOADOUT_SIZE &&
      canEnterVault(card);
    cards = [
      ...cards,
      overflows
        ? { ...card, location: { kind: "domain", zone: "vault" } }
        : card,
    ];
  }
  const experiences = [...record.experiences, ...restoredExperiences];
  const cardIds = new Set(cards.map((card) => card.id));
  const experienceIds = new Set(experiences.map((item) => item.id));
  const restored: PlayerCharacterRecord = {
    ...record,
    level,
    cards,
    experiences,
    progression: normalizeProgressionLedger(level, [
      ...record.progression.levels,
      ...restoring.map((entry) =>
        reconcileRestoredEntry(entry, cardIds, experienceIds),
      ),
    ]),
  };
  // The restored Levels may include the Advancement that granted the Companion.
  // Until they do, its hidden progress stays hidden.
  const progress = companionLevel(restored);
  const joined = companionJoinLevel(restored) !== null;
  const experienceRoom = record.companion && joined ? Math.max(0, rangerCompanionExperienceLimit(progress) - record.companion.experiences.length) : 0;
  const raised: PlayerCharacterRecord = {
    ...restored,
    companion: record.companion ? { ...record.companion, experiences: [...record.companion.experiences, ...dormant.companionExperiences.slice(0, experienceRoom)] } : null,
  };
  const budget = rangerCompanionTrainingBudget(progress, cards);
  const room =
    raised.companion && joined
      ? Math.max(0, budget - raised.companion.training.length)
      : 0;
  const firstUnavailable = dormant.companionTraining.findIndex((selection) => selection.optionId === "intelligent" && !raised.companion?.experiences.some((item) => item.id === selection.experienceId));
  const eligibleTraining = dormant.companionTraining.slice(0, Math.min(room, firstUnavailable < 0 ? dormant.companionTraining.length : firstUnavailable));
  // Refit recomputes the Companion's Stress capacity and availability for the
  // restored training, and keeps anything that still does not fit hidden.
  const refit = raised.companion
    ? fitCompanionTraining(
        {
          ...raised,
          companion: {
            ...raised.companion,
            training: [...raised.companion.training, ...eligibleTraining],
          },
        },
        progress,
      )
    : null;
  const withTraining: PlayerCharacterRecord = refit?.record ?? raised;
  const dormantProgression = {
    levels: remaining,
    cards: dormant.cards.filter((card) => !owned.cards.has(card.id)),
    experiences: dormant.experiences.filter(
      (experience) => !owned.experiences.has(experience.id),
    ),
    companionTraining: [
      ...(refit?.removed ?? []),
      ...dormant.companionTraining.filter((selection) => !eligibleTraining.includes(selection)),
    ],
    companionExperiences: [
      ...(refit?.hiddenExperiences ?? []),
      ...dormant.companionExperiences.slice(experienceRoom),
    ],
    domainGrants: dormant.domainGrants,
  };
  try {
    return finish({ ...withTraining, dormantProgression });
  } catch {
    // Saved training that no longer validates against the current Companion
    // stays hidden rather than blocking the Level change.
    return finish({
      ...raised,
      dormantProgression: {
        ...dormantProgression,
        companionTraining: dormant.companionTraining,
      },
    });
  }
}

/**
 * Changes the current Level in either direction without confirmation and
 * without deleting choices. Lowering hides the Levels above the target;
 * raising restores hidden Levels first and adds empty entries for the rest.
 */
export function setCharacterLevel(
  record: PlayerCharacterRecord,
  requestedLevel: number,
): PlayerCharacterRecord {
  const level = Math.max(
    PLAYER_CHARACTER_MIN_LEVEL,
    Math.min(PLAYER_CHARACTER_MAX_LEVEL, Math.trunc(requestedLevel)),
  );
  if (level === record.level) return finish(record);
  return level < record.level
    ? hideLevelsAbove(record, level)
    : restoreLevelsThrough(record, level);
}

export function setTierExperience(
  record: PlayerCharacterRecord,
  level: number,
  name: string,
): PlayerCharacterRecord {
  const index = entryIndex(record, level);
  const currentId = record.progression.levels[index].tierExperienceId;
  const trimmed = name.trim();
  const id = trimmed ? currentId ?? createId() : null;
  let candidate = replaceEntry(record, level, (entry) => ({
    ...entry,
    tierExperienceId: id,
  }));
  candidate = {
    ...candidate,
    experiences: trimmed
      ? currentId
        ? candidate.experiences.map((experience) =>
            experience.id === currentId
              ? { ...experience, name: trimmed, modifier: 2 }
              : experience,
          )
        : [...candidate.experiences, { id: id!, name: trimmed, modifier: 2 }]
      : candidate.experiences,
  };
  candidate = removeUnreferencedMaterializedValues(candidate);
  return trimmed
    ? assertCompleteTarget(candidate, `level:${level}.tier-experience`)
    : finish(candidate);
}

export function setProgressionAdvancement(
  record: PlayerCharacterRecord,
  level: number,
  slot: 0 | 1,
  selection: Exclude<
    PlayerCharacterAdvancementSelection,
    { kind: "domainCard" | "subclass" | "multiclass" }
  > | null,
): PlayerCharacterRecord {
  const candidate = replaceEntry(record, level, (entry) => {
    const advancements = [...entry.advancements] as [
      PlayerCharacterAdvancementSelection | null,
      PlayerCharacterAdvancementSelection | null,
    ];
    advancements[slot] = selection ? structuredClone(selection) : null;
    return { ...entry, advancements };
  });
  if (!selection) {
    return clampMarkedResources(
      finish(removeUnreferencedMaterializedValues(candidate)),
    );
  }
  // The replaced Advancement may have owned a card (Domain Card, subclass,
  // Multiclass); it leaves with it.
  const next = assertCompleteTarget(
    removeUnreferencedMaterializedValues(candidate),
    `level:${level}.advancement.${slot}`,
  );
  if (selection.kind === "hitPoints" || selection.kind === "stress") {
    // A capacity Advancement must raise the resolved capacity, counting
    // deterministic card modifiers and the SRD maximum of 12.
    const stat = selection.kind === "hitPoints" ? "maxHp" : "maxStress";
    const before = resolvedCapacity(record, stat);
    const after = resolvedCapacity(next, stat);
    if (before !== null && after !== null && after <= before) {
      throw new Error("capacity-limit");
    }
  }
  // Replacing a capacity Advancement can lower a maximum below current marks.
  return clampMarkedResources(next);
}

export function clearProgressionAdvancement(
  record: PlayerCharacterRecord,
  level: number,
  slot: 0 | 1,
): PlayerCharacterRecord {
  const candidate = replaceEntry(record, level, (entry) => {
    const advancements = [...entry.advancements] as [
      PlayerCharacterAdvancementSelection | null,
      PlayerCharacterAdvancementSelection | null,
    ];
    advancements[slot] = null;
    return { ...entry, advancements };
  });
  return clampMarkedResources(
    finish(removeUnreferencedMaterializedValues(candidate)),
  );
}

function placeIncomingDomain(
  cards: readonly CharacterCardInstance[],
  incoming: CharacterCardInstance,
  destination: "loadout" | "vault",
  outgoingInstanceId?: string,
): CharacterCardInstance[] {
  const definition = getCardDefinition(incoming.definitionId);
  if (definition?.family !== "domain") {
    throw new Error("expected-domain-card");
  }
  const zone =
    definition.loadoutPolicy.vaultPermanent === true ? "vault" : destination;
  let next = cards.filter((card) => card.id !== incoming.id);
  if (
    zone === "loadout" &&
    countDomainCardsTowardLoadoutLimit(next) >= MAX_DOMAIN_LOADOUT_SIZE
  ) {
    const outgoing = next.find((card) => card.id === outgoingInstanceId);
    if (
      !outgoing ||
      outgoing.location.kind !== "domain" ||
      outgoing.location.zone !== "loadout" ||
      !canEnterVault(outgoing)
    ) {
      throw new Error("loadout-exchange-required");
    }
    next = next.map((card) =>
      card.id === outgoing.id
        ? { ...card, location: { kind: "domain", zone: "vault" } }
        : card,
    );
  }
  return [
    ...next,
    {
      ...incoming,
      location: { kind: "domain", zone },
    } as CharacterCardInstance,
  ];
}

function materializeDomain(
  record: PlayerCharacterRecord,
  currentId: string | null,
  definitionId: string,
  destination: "loadout" | "vault",
  outgoingInstanceId?: string,
): {
  record: PlayerCharacterRecord;
  instanceId: string;
  replacedInstance?: CharacterCardInstance;
} {
  const definition = getCardDefinition(definitionId);
  if (definition?.family !== "domain") {
    throw new Error("expected-domain-card");
  }
  const current = record.cards.find((card) => card.id === currentId);
  if (current?.definitionId === definitionId) {
    return { record, instanceId: current.id };
  }
  // A card held as homebrew becomes this choice's card: same instance, same
  // place, same marks. The choice's previous card is released by the caller.
  const claimed = claimHomebrewCard(record, definitionId);
  if (claimed) {
    return {
      record: claimed.record,
      instanceId: claimed.instanceId,
      replacedInstance: current,
    };
  }
  if (
    record.cards.some(
      (card) => card.definitionId === definitionId && card.id !== currentId,
    )
  ) {
    throw new Error("domain-card-already-owned");
  }
  const requestedZone =
    current?.location.kind === "domain" ? current.location.zone : destination;
  const instance = createCharacterCardInstance({
    id: createId(),
    definitionId,
    location: {
      kind: "domain",
      zone:
        definition.loadoutPolicy.vaultPermanent === true
          ? "vault"
          : requestedZone,
    },
  });
  const withoutCurrent = currentId
    ? removeUnreferencedMaterializedValues({
        ...record,
        cards: record.cards.filter((card) => card.id !== currentId),
      })
    : record;
  return {
    record: {
      ...withoutCurrent,
      cards: placeIncomingDomain(
        withoutCurrent.cards,
        instance,
        requestedZone,
        outgoingInstanceId,
      ),
    },
    instanceId: instance.id,
    replacedInstance: current,
  };
}

function restoreSharedReplacement(
  candidate: PlayerCharacterRecord,
  replacedInstance?: CharacterCardInstance,
): PlayerCharacterRecord {
  const withReplacement =
    replacedInstance &&
    !candidate.cards.some((card) => card.id === replacedInstance.id)
      ? { ...candidate, cards: [...candidate.cards, replacedInstance] }
      : candidate;
  return removeUnreferencedMaterializedValues(withReplacement);
}

export function selectProgressionDomainCard(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    definitionId: string;
    destination?: "loadout" | "vault";
    outgoingInstanceId?: string;
  },
): PlayerCharacterRecord {
  const index = entryIndex(record, input.level);
  const currentId = record.progression.levels[index].domainCardInstanceId;
  const materialized = materializeDomain(
    record,
    currentId,
    input.definitionId,
    input.destination ?? "vault",
    input.outgoingInstanceId,
  );
  const candidate = replaceEntry(
    materialized.record,
    input.level,
    (entry) => ({
      ...entry,
      domainCardInstanceId: materialized.instanceId,
    }),
  );
  return assertCompleteTarget(
    restoreSharedReplacement(candidate, materialized.replacedInstance),
    `level:${input.level}.domain-card`,
  );
}

export interface DomainGrantKey {
  sourceCardInstanceId: string;
  featureId: string;
  grantIndex: number;
}

function resolveDomainGrant(record: PlayerCharacterRecord, key: DomainGrantKey) {
  const acquired = domainGrantSources(record).find(
    (candidate) => candidate.source.id === key.sourceCardInstanceId,
  );
  const grant = acquired?.grants.find(
    (candidate) =>
      candidate.featureId === key.featureId &&
      candidate.grantIndex === key.grantIndex,
  );
  // Only grants declared by an owned canonical source exist.
  if (!acquired || !grant) throw new Error("unknown-domain-grant");
  return { acquired, grant };
}

/**
 * Confirms the Domain Card a feature grants. The choice belongs to its source
 * feature: it spends no Advancement point or option mark and leaves the
 * Level's normal Domain Card alone. Reconfirming the same card keeps its
 * instance, state, and placement.
 */
export function selectDomainGrant(
  record: PlayerCharacterRecord,
  input: DomainGrantKey & {
    definitionId: string;
    destination?: "loadout" | "vault";
    outgoingInstanceId?: string;
  },
): PlayerCharacterRecord {
  const { acquired, grant } = resolveDomainGrant(record, input);
  const currentId = findDomainGrant(record, grant)?.cardInstanceId ?? null;
  const materialized = materializeDomain(
    record,
    currentId,
    input.definitionId,
    input.destination ?? "vault",
    input.outgoingInstanceId,
  );
  const candidate: PlayerCharacterRecord = {
    ...materialized.record,
    domainGrants: [
      ...materialized.record.domainGrants.filter(
        (existing) => !sameDomainGrant(existing, grant),
      ),
      { ...grant, cardInstanceId: materialized.instanceId },
    ],
  };
  return assertCompleteTarget(
    restoreSharedReplacement(candidate, materialized.replacedInstance),
    domainGrantRequirementId(acquired.scope, grant),
  );
}

/** Clears only this grant's choice; unrelated acquisitions are untouched. */
export function clearDomainGrant(
  record: PlayerCharacterRecord,
  key: DomainGrantKey,
): PlayerCharacterRecord {
  const { grant } = resolveDomainGrant(record, key);
  return finish(
    removeUnreferencedMaterializedValues({
      ...record,
      domainGrants: record.domainGrants.filter(
        (existing) => !sameDomainGrant(existing, grant),
      ),
    }),
  );
}

export function clearProgressionDomainCard(
  record: PlayerCharacterRecord,
  level: number,
): PlayerCharacterRecord {
  const candidate = replaceEntry(record, level, (entry) => ({
    ...entry,
    domainCardInstanceId: null,
  }));
  return finish(removeUnreferencedMaterializedValues(candidate));
}

/**
 * Where a newly acquired Domain Card goes when the player is not asked: the
 * Loadout while it has room, the Vault once it is full. `currentInstanceId` is
 * the card being replaced by this choice, which frees its own place.
 */
export function defaultDomainDestination(
  record: PlayerCharacterRecord,
  currentInstanceId?: string | null,
): "loadout" | "vault" {
  const others = record.cards.filter((card) => card.id !== currentInstanceId);
  return countDomainCardsTowardLoadoutLimit(others) < MAX_DOMAIN_LOADOUT_SIZE
    ? "loadout"
    : "vault";
}

export function placeProgressionDomainCard(
  record: PlayerCharacterRecord,
  input: {
    instanceId: string;
    destination: "loadout" | "vault";
    outgoingInstanceId?: string;
  },
): PlayerCharacterRecord {
  const incoming = record.cards.find(
    (card) => card.id === input.instanceId,
  );
  const definition = incoming
    ? getCardDefinition(incoming.definitionId)
    : undefined;
  if (
    !incoming ||
    incoming.location.kind !== "domain" ||
    definition?.family !== "domain" ||
    definition.loadoutPolicy.vaultPermanent === true
  ) {
    throw new Error("invalid-domain-placement");
  }
  if (input.destination === incoming.location.zone) return finish(record);
  let cards = record.cards;
  if (input.destination === "vault") {
    if (!canEnterVault(incoming)) throw new Error("invalid-domain-placement");
    cards = cards.map((card) =>
      card.id === incoming.id
        ? { ...card, location: { kind: "domain", zone: "vault" } }
        : card,
    );
  } else {
    const withoutIncoming = cards.filter((card) => card.id !== incoming.id);
    cards = placeIncomingDomain(
      withoutIncoming,
      incoming,
      "loadout",
      input.outgoingInstanceId,
    );
  }
  return finish({ ...record, cards });
}

export function selectAdditionalDomainAdvancement(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    definitionId: string;
    destination?: "loadout" | "vault";
    outgoingInstanceId?: string;
  },
): PlayerCharacterRecord {
  const index = entryIndex(record, input.level);
  const current = record.progression.levels[index].advancements[input.slot];
  const currentId =
    current?.kind === "domainCard" ? current.cardInstanceId : null;
  const materialized = materializeDomain(
    record,
    currentId,
    input.definitionId,
    input.destination ?? "vault",
    input.outgoingInstanceId,
  );
  const candidate = replaceEntry(
    materialized.record,
    input.level,
    (entry) => {
      const advancements = [...entry.advancements] as [
        PlayerCharacterAdvancementSelection | null,
        PlayerCharacterAdvancementSelection | null,
      ];
      advancements[input.slot] = {
        kind: "domainCard",
        sourceTier: input.sourceTier,
        cardInstanceId: materialized.instanceId,
      };
      return { ...entry, advancements };
    },
  );
  return assertCompleteTarget(
    restoreSharedReplacement(candidate, materialized.replacedInstance),
    `level:${input.level}.advancement.${input.slot}`,
  );
}

export function selectSubclassAdvancement(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    definitionId: string;
  },
): PlayerCharacterRecord {
  const definition = getCardDefinition(input.definitionId);
  if (
    definition?.family !== "subclass" ||
    definition.tier === "foundation"
  ) {
    throw new Error("invalid-subclass-upgrade");
  }
  const index = entryIndex(record, input.level);
  const current = record.progression.levels[index].advancements[input.slot];
  const currentId =
    current?.kind === "subclass" ? current.cardInstanceId : null;
  const currentCard = record.cards.find((card) => card.id === currentId);
  const instance =
    currentCard?.definitionId === definition.id
      ? currentCard
      : createCharacterCardInstance({
          id: createId(),
          definitionId: definition.id,
          location: { kind: "always" },
        });
  let candidate = replaceEntry(record, input.level, (entry) => {
    const advancements = [...entry.advancements] as [
      PlayerCharacterAdvancementSelection | null,
      PlayerCharacterAdvancementSelection | null,
    ];
    advancements[input.slot] = {
      kind: "subclass",
      sourceTier: input.sourceTier,
      cardInstanceId: instance.id,
    };
    return { ...entry, advancements };
  });
  candidate = {
    ...candidate,
    cards: [
      ...candidate.cards.filter(
        (card) => card.id !== currentId && card.id !== instance.id,
      ),
      instance,
    ],
  };
  return assertCompleteTarget(
    removeUnreferencedMaterializedValues(candidate),
    `level:${input.level}.advancement.${input.slot}`,
  );
}

function materializeAlwaysCard(
  record: PlayerCharacterRecord,
  currentId: string | null,
  definitionId: string,
  family: "class" | "subclass",
): { record: PlayerCharacterRecord; instanceId: string } {
  const definition = getCardDefinition(definitionId);
  if (
    definition?.family !== family ||
    (family === "subclass" &&
      (definition.family !== "subclass" || definition.tier !== "foundation"))
  ) {
    throw new Error(
      family === "class" ? "invalid-multiclass-class" : "invalid-multiclass-foundation",
    );
  }
  const current = record.cards.find((card) => card.id === currentId);
  if (current?.definitionId === definitionId) {
    return { record, instanceId: current.id };
  }
  const instance = createCharacterCardInstance({
    id: createId(),
    definitionId,
    location: { kind: "always" },
  });
  return {
    record: {
      ...record,
      cards: [
        ...record.cards.filter(
          (card) => card.id !== currentId && card.id !== instance.id,
        ),
        instance,
      ],
    },
    instanceId: instance.id,
  };
}

function updateMulticlassSelection(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
  },
  update: (
    selection: Extract<
      PlayerCharacterAdvancementSelection,
      { kind: "multiclass" }
    >,
  ) => Extract<
    PlayerCharacterAdvancementSelection,
    { kind: "multiclass" }
  >,
): PlayerCharacterRecord {
  return replaceEntry(record, input.level, (entry) => {
    const advancements = [...entry.advancements] as [
      PlayerCharacterAdvancementSelection | null,
      PlayerCharacterAdvancementSelection | null,
    ];
    const existing = advancements[input.slot];
    const selection =
      existing?.kind === "multiclass"
        ? { ...existing, sourceTier: input.sourceTier }
        : {
            kind: "multiclass" as const,
            sourceTier: input.sourceTier,
            classCardInstanceId: null,
            domain: null,
            foundationCardInstanceId: null,
          };
    advancements[input.slot] = update(selection);
    return { ...entry, advancements };
  });
}

function assertPartialMulticlassCandidate(
  candidate: PlayerCharacterRecord,
  level: number,
  slot: 0 | 1,
): PlayerCharacterRecord {
  const validated = finish(candidate);
  const requirementId = `level:${level}.advancement.${slot}`;
  const requirement = assessPlayerCharacter(validated).nodes
    .flatMap(function flatten(node): ReturnType<typeof assessPlayerCharacter>["nodes"] {
      return [node, ...(node.children?.flatMap(flatten) ?? [])];
    })
    .find((node) => node.id === requirementId);
  if (
    requirement?.status === "invalid" &&
    requirement.reason !== "invalid-multiclass-selection"
  ) {
    throw new Error(requirement.reason);
  }
  return validated;
}

export function startMulticlassAdvancement(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
  },
): PlayerCharacterRecord {
  const candidate = updateMulticlassSelection(record, input, (selection) => selection);
  return assertPartialMulticlassCandidate(
    removeUnreferencedMaterializedValues(candidate),
    input.level,
    input.slot,
  );
}

export function selectMulticlassClass(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    definitionId: string;
  },
): PlayerCharacterRecord {
  const definition = getCardDefinition(input.definitionId);
  const primaryDefinition = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  )?.definitionId;
  if (
    definition?.family !== "class" ||
    definition.id === primaryDefinition
  ) {
    throw new Error("invalid-multiclass-class");
  }
  const entry = record.progression.levels[entryIndex(record, input.level)];
  const existing = entry.advancements[input.slot];
  const currentId =
    existing?.kind === "multiclass" ? existing.classCardInstanceId : null;
  const materialized = materializeAlwaysCard(
    record,
    currentId,
    input.definitionId,
    "class",
  );
  const candidate = updateMulticlassSelection(
    materialized.record,
    input,
    (selection) => ({
      ...selection,
      classCardInstanceId: materialized.instanceId,
    }),
  );
  return assertPartialMulticlassCandidate(
    removeUnreferencedMaterializedValues(candidate),
    input.level,
    input.slot,
  );
}

export function selectMulticlassDomain(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    domain: PlayerDomain;
  },
): PlayerCharacterRecord {
  const entry = record.progression.levels[entryIndex(record, input.level)];
  const existing = entry.advancements[input.slot];
  const classDefinition =
    existing?.kind === "multiclass"
      ? getCardDefinition(
          record.cards.find(
            (card) => card.id === existing.classCardInstanceId,
          )?.definitionId ?? "",
        )
      : undefined;
  if (
    classDefinition?.family !== "class" ||
    !classDefinition.domains.includes(input.domain)
  ) {
    throw new Error("invalid-multiclass-domain");
  }
  const candidate = updateMulticlassSelection(record, input, (selection) => ({
    ...selection,
    domain: input.domain,
  }));
  return assertPartialMulticlassCandidate(
    candidate,
    input.level,
    input.slot,
  );
}

export function selectMulticlassFoundation(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    definitionId: string;
  },
): PlayerCharacterRecord {
  const entry = record.progression.levels[entryIndex(record, input.level)];
  const existing = entry.advancements[input.slot];
  const currentId =
    existing?.kind === "multiclass"
      ? existing.foundationCardInstanceId
      : null;
  const classDefinition =
    existing?.kind === "multiclass"
      ? getCardDefinition(
          record.cards.find(
            (card) => card.id === existing.classCardInstanceId,
          )?.definitionId ?? "",
        )
      : undefined;
  const foundationDefinition = getCardDefinition(input.definitionId);
  if (
    classDefinition?.family !== "class" ||
    foundationDefinition?.family !== "subclass" ||
    foundationDefinition.tier !== "foundation" ||
    foundationDefinition.classId !== classDefinition.id
  ) {
    throw new Error("invalid-multiclass-foundation");
  }
  const materialized = materializeAlwaysCard(
    record,
    currentId,
    input.definitionId,
    "subclass",
  );
  const candidate = updateMulticlassSelection(
    materialized.record,
    input,
    (selection) => ({
      ...selection,
      foundationCardInstanceId: materialized.instanceId,
    }),
  );
  return assertPartialMulticlassCandidate(
    removeUnreferencedMaterializedValues(candidate),
    input.level,
    input.slot,
  );
}

export function clearMulticlassSubchoice(
  record: PlayerCharacterRecord,
  input: {
    level: number;
    slot: 0 | 1;
    sourceTier: AdvancementSourceTier;
    field: "class" | "domain" | "foundation";
  },
): PlayerCharacterRecord {
  const candidate = updateMulticlassSelection(record, input, (selection) => ({
    ...selection,
    ...(input.field === "class" ? { classCardInstanceId: null } : {}),
    ...(input.field === "domain" ? { domain: null } : {}),
    ...(input.field === "foundation"
      ? { foundationCardInstanceId: null }
      : {}),
  }));
  return finish(removeUnreferencedMaterializedValues(candidate));
}
