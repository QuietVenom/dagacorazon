import { readCreator } from "@/lib/creator";
import { LOYAL_FRIEND_USE } from "@/lib/ranger-companion";
import { createId, isUuidV7 } from "@/lib/id";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  cardStateKey,
  createCharacterCardInstance,
  createMixedAncestryCardInstance,
  initialStateValue,
  resolveStatefulCardFeatures,
} from "@/lib/card-runtime";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";
import { reconcileCompanionProgress } from "@/lib/player-character-builder/companion";
import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Adds only version-4 identity metadata. Validation remains the responsibility
 * of the caller so import and collection migration share one lossless upgrade.
 */
export function upgradePlayerCharacterRecordV3(
  value: unknown,
  createIdentifier: () => string = createId,
): unknown {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 3 ||
    Object.hasOwn(value, "createdBy")
  ) {
    return value;
  }
  return {
    ...structuredClone(value),
    schemaVersion: 4,
    id: isUuidV7(value.id) ? value.id : createIdentifier(),
    createdBy: null,
  };
}

/**
 * Upgrades every supported canonical predecessor without manufacturing rules
 * choices. Version 4 already contains the complete ledger; only its deferred
 * Mixed Ancestry representation needs materialization.
 */
export function upgradePlayerCharacterRecordV4(
  value: unknown,
  createIdentifier: () => string = createId,
): unknown {
  if (!isRecord(value) || value.schemaVersion !== 4) return value;
  const cloned = structuredClone(value);
  if (
    !isRecord(cloned.creation) ||
    !Array.isArray(cloned.cards)
  ) {
    return { ...cloned, schemaVersion: 5 };
  }
  const ancestry = cloned.creation.ancestry;
  if (!isRecord(ancestry) || ancestry.kind !== "mixed") {
    return { ...cloned, schemaVersion: 5 };
  }
  const topDefinitionId = ancestry.topDefinitionId;
  const bottomDefinitionId = ancestry.bottomDefinitionId;
  const top = getCardDefinition(String(topDefinitionId));
  const bottom = getCardDefinition(String(bottomDefinitionId));
  if (
    typeof topDefinitionId !== "string" ||
    typeof bottomDefinitionId !== "string" ||
    top?.family !== "ancestry" ||
    bottom?.family !== "ancestry"
  ) {
    return { ...cloned, schemaVersion: 5 };
  }
  const instance = createMixedAncestryCardInstance({
    id: createIdentifier(),
    topDefinitionId,
    bottomDefinitionId,
  });
  return {
    ...cloned,
    schemaVersion: 5,
    creation: {
      ...cloned.creation,
      ancestry: { kind: "mixed", cardInstanceId: instance.id },
    },
    cards: [...cloned.cards, instance],
  };
}

function sourceTierForLevel(level: unknown): 2 | 3 | 4 {
  const numericLevel = Number(level);
  return numericLevel >= 8 ? 4 : numericLevel >= 5 ? 3 : 2;
}

/**
 * Version 5 assigned Advancement limits from the ledger Level's Tier. Preserve
 * that exact interpretation as explicit provenance instead of guessing that a
 * carried lower-Tier mark was intended.
 */
export function upgradePlayerCharacterRecordV5(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 5) return value;
  const cloned = structuredClone(value);
  if (!isRecord(cloned.progression) || !Array.isArray(cloned.progression.levels)) {
    return { ...cloned, schemaVersion: 6 };
  }
  return {
    ...cloned,
    schemaVersion: 6,
    progression: {
      ...cloned.progression,
      levels: cloned.progression.levels.map((entry) => {
        if (!isRecord(entry) || !Array.isArray(entry.advancements)) {
          return entry;
        }
        const sourceTier = sourceTierForLevel(entry.level);
        return {
          ...entry,
          advancements: entry.advancements.map((selection) =>
            isRecord(selection) && !Object.hasOwn(selection, "sourceTier")
              ? { ...selection, sourceTier }
              : selection,
          ),
        };
      }),
    },
  };
}

/** Version 7 adds once-only starting grants without touching existing choices. */
export function upgradePlayerCharacterRecordV6(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 6) return value;
  const cloned = structuredClone(value);
  return {
    ...cloned,
    schemaVersion: 7,
    startingSupplyIds: [...characterCreationCatalog.startingSupplyIds],
    gold: { ...characterCreationCatalog.startingGold },
    creation: isRecord(cloned.creation)
      ? { ...cloned.creation, spellCarrier: "" }
      : cloned.creation,
  };
}

/** Version 8 adds a nullable optional Transformation without changing existing choices. */
export function upgradePlayerCharacterRecordV7(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 7) return value;
  const cloned = structuredClone(value);
  return {
    ...cloned,
    schemaVersion: 8,
    creation: isRecord(cloned.creation)
      ? { ...cloned.creation, transformationCardInstanceId: null }
      : cloned.creation,
  };
}

/**
 * Version 9 adds optional prompt responses. Existing description, Background,
 * and Connection prose is kept verbatim and is never parsed into, or attached
 * to, a guessed prompt position.
 */
export function upgradePlayerCharacterRecordV8(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 8) return value;
  const cloned = structuredClone(value);
  return {
    ...cloned,
    schemaVersion: 9,
    creation: isRecord(cloned.creation)
      ? { ...cloned.creation, promptResponses: [] }
      : cloned.creation,
  };
}

/**
 * Version 10 adds empty guided Description prompts. The existing description
 * prose is kept verbatim and is never split into the prompts.
 */
export function upgradePlayerCharacterRecordV9(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 9) return value;
  const cloned = structuredClone(value);
  return {
    ...cloned,
    schemaVersion: 10,
    identity: isRecord(cloned.identity)
      ? {
          ...cloned.identity,
          descriptionDetails: {
            clothes: "",
            eyes: "",
            body: "",
            color: "",
            attitude: "",
          },
        }
      : cloned.identity,
  };
}

/** Version 11 adds an empty store for hidden Levels; nothing else changes. */
export function upgradePlayerCharacterRecordV10(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 10) return value;
  return {
    ...structuredClone(value),
    schemaVersion: 11,
    dormantProgression: {
      levels: [],
      cards: [],
      experiences: [],
      companionTraining: [],
    },
  };
}

/** Version 12 preserves existing records and adds hidden Companion Experiences. */
export function upgradePlayerCharacterRecordV11(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 11) return value;
  const cloned = structuredClone(value);
  return { ...cloned, schemaVersion: 12, dormantProgression: isRecord(cloned.dormantProgression) ? { ...cloned.dormantProgression, companionExperiences: [] } : cloned.dormantProgression };
}

/**
 * Version 13 adds empty feature-grant storage. Owned cards are never guessed to
 * be a grant: an existing School of Knowledge card simply derives a pending
 * choice.
 */
export function upgradePlayerCharacterRecordV12(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 12) return value;
  const cloned = structuredClone(value);
  return {
    ...cloned,
    schemaVersion: 13,
    domainGrants: [],
    dormantProgression: isRecord(cloned.dormantProgression)
      ? { ...cloned.dormantProgression, domainGrants: [] }
      : cloned.dormantProgression,
  };
}

/**
 * Version 14 counts Companion progress from the Level at which it joined. A
 * Companion gained through Multiclass keeps what that allowance covers and the
 * rest moves to the hidden store; every other record is unchanged.
 */
export function upgradePlayerCharacterRecordV13(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 13) return value;
  const upgraded = { ...structuredClone(value), schemaVersion: 14 };
  try {
    return reconcileCompanionProgress(
      upgraded as unknown as PlayerCharacterRecord,
    );
  } catch {
    // A malformed record is reported by validation, not by the upgrade.
    return upgraded;
  }
}

/**
 * Version 15 adds the section for extra cards, empty. Nothing else changes.
 */
export function upgradePlayerCharacterRecordV14(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 14) return value;
  return { ...structuredClone(value), schemaVersion: 15, extraCards: { vault: [] } };
}

/**
 * A `extra.vault` entry written by hand names its card and has a null
 * instance ID. Give it an instance (in the Vault, or in the Loadout for a card
 * that cannot be vaulted). An entry that cannot be completed (unknown card,
 * not a Domain Card, already owned) is left for validation to report.
 */
function completeExtraVault(
  value: unknown,
  createIdentifier: () => string,
): unknown {
  if (
    !isRecord(value) ||
    !isRecord(value.extraCards) ||
    !Array.isArray(value.extraCards.vault) ||
    !Array.isArray(value.cards)
  ) {
    return value;
  }
  const cards = [...(value.cards as unknown[])];
  const dormantCards =
    isRecord(value.dormantProgression) &&
    Array.isArray(value.dormantProgression.cards)
      ? (value.dormantProgression.cards as unknown[])
      : [];
  const owned = new Set(
    [...cards, ...dormantCards].flatMap((card) =>
      isRecord(card) && typeof card.definitionId === "string"
        ? [card.definitionId]
        : [],
    ),
  );
  let changed = false;
  const vault = (value.extraCards.vault as unknown[]).map((entry) => {
    if (
      !isRecord(entry) ||
      entry.cardInstanceId !== null ||
      typeof entry.definitionId !== "string" ||
      owned.has(entry.definitionId)
    ) {
      return entry;
    }
    const definition = getCardDefinition(entry.definitionId);
    if (definition?.family !== "domain") return entry;
    try {
      const instance = createCharacterCardInstance({
        id: createIdentifier(),
        definitionId: definition.id,
        location: {
          kind: "domain",
          zone: definition.loadoutPolicy.vaultable ? "vault" : "loadout",
        },
      });
      cards.push(instance);
      owned.add(definition.id);
      changed = true;
      return { ...entry, cardInstanceId: instance.id };
    } catch {
      return entry;
    }
  });
  if (!changed) return value;
  return { ...value, cards, extraCards: { ...value.extraCards, vault } };
}

/**
 * Version 16 adds the character's own conditions, none set. Nothing else
 * changes.
 */
export function upgradePlayerCharacterRecordV15(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 15) return value;
  return { ...structuredClone(value), schemaVersion: 16, conditions: [] };
}

/**
 * Version 17 adds the scars count, none marked. Nothing else changes.
 */
export function upgradePlayerCharacterRecordV16(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 16) return value;
  return { ...structuredClone(value), schemaVersion: 17, scars: 0 };
}

/**
 * Version 18 adds the list of custom objects, empty. Nothing else changes.
 */
export function upgradePlayerCharacterRecordV17(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 17) return value;
  return { ...structuredClone(value), schemaVersion: 18, customObjects: [] };
}

/**
 * Version 19 renames `createdBy` to `creator`, the name every stored document
 * uses for who made it, and changes nothing else.
 *
 * The section for extra cards had another name in versions 15 to 18. No step
 * reads that name, an owner decision: the word is kept for content the table
 * writes, and a record that still carries it is not converted.
 */
export function upgradePlayerCharacterRecordV18(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 18) return value;
  const { createdBy, ...rest } = structuredClone(value);
  return { ...rest, schemaVersion: 19, creator: readCreator(createdBy) };
}

/**
 * Version 20 moves Loyal Friend's once-per-Long-Rest mark from the Companion
 * to its own card, Beastbound's Mastery, where every limited use lives. A
 * spent mark is carried over when the character holds that card.
 */
export function upgradePlayerCharacterRecordV19(value: unknown): unknown {
  if (!isRecord(value) || value.schemaVersion !== 19) return value;
  const record = structuredClone(value);
  record.schemaVersion = 20;
  if (!isRecord(record.companion) || !("loyalFriendUsed" in record.companion)) return record;
  const { loyalFriendUsed, ...companion } = record.companion;
  record.companion = companion;
  if (loyalFriendUsed === true && Array.isArray(record.cards)) {
    const card = record.cards.find(
      (candidate) => isRecord(candidate) && candidate.definitionId === LOYAL_FRIEND_USE.definitionId,
    );
    if (isRecord(card) && isRecord(card.states)) {
      card.states[cardStateKey(LOYAL_FRIEND_USE.featureId, LOYAL_FRIEND_USE.stateId)] = { kind: "usage", used: 1 };
    }
  }
  return record;
}

function upgradeRecordSchema(
  value: unknown,
  createIdentifier: () => string = createId,
): unknown {
  return upgradePlayerCharacterRecordV19(upgradePlayerCharacterRecordV18(upgradePlayerCharacterRecordV17(upgradePlayerCharacterRecordV16(upgradePlayerCharacterRecordV15(upgradePlayerCharacterRecordV14(upgradePlayerCharacterRecordV13(upgradePlayerCharacterRecordV12(upgradePlayerCharacterRecordV11(upgradePlayerCharacterRecordV10(upgradePlayerCharacterRecordV9(upgradePlayerCharacterRecordV8(upgradePlayerCharacterRecordV7(upgradePlayerCharacterRecordV6(upgradePlayerCharacterRecordV5(
    upgradePlayerCharacterRecordV4(
      upgradePlayerCharacterRecordV3(value, createIdentifier),
      createIdentifier,
    ),
  )))))))))))))));
}

/**
 * A card definition can gain a state after a character was saved (a new use
 * mark, a new toggle) or stop declaring one (a toggle that became a shared
 * condition). The saved card then lacks the first and still holds the second:
 * add the missing one at its initial value and drop the retired one, which
 * nothing reads any more. No other mark is touched, and a state whose stored
 * value is wrong is still left for validation to report.
 */
function reconcileCardStates(value: unknown): unknown {
  if (!isRecord(value)) return value;
  let changed = false;
  const complete = (cards: unknown): unknown => {
    if (!Array.isArray(cards)) return cards;
    return cards.map((card) => {
      if (
        !isRecord(card) ||
        typeof card.definitionId !== "string" ||
        !isRecord(card.states)
      ) {
        return card;
      }
      let features;
      try {
        features = resolveStatefulCardFeatures(card as never);
      } catch {
        return card;
      }
      const missing: Record<string, unknown> = {};
      const declared = new Set<string>();
      for (const { feature } of features) {
        for (const state of feature.states) {
          const key = cardStateKey(feature.id, state.id);
          declared.add(key);
          if (card.states[key] === undefined) {
            missing[key] = initialStateValue(state);
          }
        }
      }
      const kept = Object.entries(card.states).filter(([key]) => declared.has(key));
      const retired = kept.length !== Object.keys(card.states).length;
      if (Object.keys(missing).length === 0 && !retired) return card;
      changed = true;
      return { ...card, states: { ...Object.fromEntries(kept), ...missing } };
    });
  };
  const cards = complete(value.cards);
  const dormant = isRecord(value.dormantProgression)
    ? {
        ...value.dormantProgression,
        cards: complete(value.dormantProgression.cards),
      }
    : value.dormantProgression;
  if (!changed) return value;
  return {
    ...value,
    cards,
    ...(value.dormantProgression === undefined
      ? {}
      : { dormantProgression: dormant }),
  };
}

/**
 * Brings any supported saved record up to date: the schema upgrades, then the
 * states its cards have gained or stopped declaring since it was written.
 */
export function upgradePlayerCharacterRecord(
  value: unknown,
  createIdentifier: () => string = createId,
): unknown {
  return reconcileCardStates(
    completeExtraVault(
      upgradeRecordSchema(value, createIdentifier),
      createIdentifier,
    ),
  );
}
