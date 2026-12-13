/**
 * Portable player-character files: the export envelope, the empty template,
 * cloning, and the repair pass that turns a loaded file into a record plus a
 * report of everything the app could not accept.
 *
 * Nothing here touches storage. The repair pass never repairs a rule
 * conflict: a known selection that only violates a rule imports unchanged and
 * is reported by build assessment.
 */
import { PLAYER_CONDITION_KEYS, isPlayerConditionList } from "@/lib/player-conditions";
import { clampScars, isScarCount } from "@/lib/player-scars";
import { CUSTOM_OBJECT_LIMIT, isCustomObject } from "@/lib/player-custom-objects";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  cardStateKey,
  initialStateValue,
  resolveStatefulCardFeatures,
} from "@/lib/card-runtime";
import { createId } from "@/lib/id";
import {
  allCardReferences,
  ruleCardReferences,
} from "@/lib/player-character-card-references";
import {
  DESCRIPTION_DETAIL_KEYS,
  PLAYER_CHARACTER_RECORD_VERSION,
  createEmptyPlayerCharacterRecord,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record-types";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import {
  PlayerCharacterRecordError,
  serializePlayerCharacterRecord,
  stateValueMatches,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record-validation";

export const CHARACTER_FORMAT = "dagacorazon-character";
export const CHARACTER_FILE_VERSION = 1;

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/* ───────────────────────────── Export ───────────────────────────── */

export function serializeCharacterFile(
  record: PlayerCharacterRecord,
  exportedAt: string = new Date().toISOString(),
): string {
  return JSON.stringify(
    {
      format: CHARACTER_FORMAT,
      version: CHARACTER_FILE_VERSION,
      exportedAt,
      character: JSON.parse(serializePlayerCharacterRecord(record)),
    },
    null,
    2,
  );
}

/** An empty, loadable character in the portable envelope. */
export function characterTemplate(): string {
  return serializeCharacterFile(createEmptyPlayerCharacterRecord({}));
}

function slug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function characterFilename(name: string | null | undefined): string {
  return `${slug(name ?? "") || "personaje"}.character.json`;
}

/* ──────────────────────────── Detection ─────────────────────────── */

/**
 * The record inside a portable file: the envelope's `character`, or the
 * value itself when it is a bare record. Returns undefined for anything else.
 */
export function characterValueFromFile(parsed: unknown): unknown | undefined {
  if (!isObject(parsed)) return undefined;
  if (parsed.format === CHARACTER_FORMAT) {
    if (
      parsed.version != null &&
      Number(parsed.version) !== CHARACTER_FILE_VERSION
    ) {
      throw new Error("unsupported-version");
    }
    return parsed.character;
  }
  if (
    parsed.format === undefined &&
    "schemaVersion" in parsed &&
    isObject(parsed.identity) &&
    isObject(parsed.creation)
  ) {
    return parsed;
  }
  return undefined;
}

/* ───────────────────────────── Repair ───────────────────────────── */

export type CharacterRepairKind =
  | "unknown-field"
  | "unknown-card"
  | "unknown-equipment"
  | "custom-object-rejected"
  | "dangling-reference"
  | "card-state-reset"
  | "mark-clamped"
  | "homebrew-rejected"
  | "unvouched-card";

/**
 * One thing the repair pass set aside. Kept as data, not display text, so a
 * later change can act on individual entries.
 */
export interface CharacterRepairEntry {
  kind: CharacterRepairKind;
  /** Location in the record, dot separated. */
  path: string;
  definitionId?: string;
  /** The value that was removed, emptied, reset or clamped. */
  original: unknown;
  /**
   * For a card no section vouches for: its instance ID, and whether the
   * player may keep it as homebrew instead of importing without it.
   */
  cardInstanceId?: string;
  keepable?: boolean;
}

export interface CharacterImportOptions {
  /**
   * Instance IDs of unvouched cards the player chose to keep as homebrew.
   * Only entries reported as `keepable` are kept; the rest are removed.
   */
  keepAsHomebrew?: ReadonlySet<string>;
}

export interface CharacterImportPlan {
  record: PlayerCharacterRecord;
  /** Empty when the file was accepted as is. */
  report: CharacterRepairEntry[];
}

const TRAIT_KEYS = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
];
const LEVEL_KEYS = ["level", "tierExperienceId", "advancements", "domainCardInstanceId"];
const GRANT_KEYS = [
  "sourceCardInstanceId",
  "sourceDefinitionId",
  "featureId",
  "grantIndex",
  "cardInstanceId",
];
const SOURCE_REF_KEYS = ["definitionId", "featureId"];
const ADVANCEMENT_KEYS: Record<string, string[]> = {
  traits: ["traits"],
  experiences: ["experienceIds"],
  domainCard: ["cardInstanceId"],
  subclass: ["cardInstanceId"],
  multiclass: ["classCardInstanceId", "domain", "foundationCardInstanceId"],
};
// Structural ceilings; Hope is 6 plus the Companion's Light in the Dark slot.
const MARK_BOUNDS = { hp: 25, stress: 25, hope: 7, armorSlots: 12 } as const;

class Repair {
  readonly report: CharacterRepairEntry[] = [];

  note(entry: CharacterRepairEntry) {
    this.report.push(entry);
  }

  /** Remove every key the record does not define. */
  prune(value: unknown, allowed: readonly string[], path: string): Json | null {
    if (!isObject(value)) return null;
    for (const key of Object.keys(value)) {
      if (allowed.includes(key)) continue;
      this.note({
        kind: "unknown-field",
        path: path ? `${path}.${key}` : key,
        original: value[key],
      });
      delete value[key];
    }
    return value;
  }

  each(
    value: unknown,
    path: string,
    visit: (item: unknown, path: string) => void,
  ) {
    list(value).forEach((item, index) => visit(item, `${path}.${index}`));
  }
}

function pruneCard(repair: Repair, value: unknown, path: string) {
  const card = repair.prune(
    value,
    ["id", "definitionId", "composition", "shapeshifterFeature", "location", "states"],
    path,
  );
  if (!card) return;
  const composition = repair.prune(
    card.composition,
    ["kind", "name", "top", "bottom"],
    `${path}.composition`,
  );
  if (composition) {
    repair.prune(composition.top, SOURCE_REF_KEYS, `${path}.composition.top`);
    repair.prune(composition.bottom, SOURCE_REF_KEYS, `${path}.composition.bottom`);
  }
  repair.prune(card.shapeshifterFeature, SOURCE_REF_KEYS, `${path}.shapeshifterFeature`);
  if (isObject(card.location)) {
    repair.prune(
      card.location,
      card.location.kind === "domain" ? ["kind", "zone"] : ["kind"],
      `${path}.location`,
    );
  }
}

function pruneLevel(repair: Repair, value: unknown, path: string) {
  const level = repair.prune(value, LEVEL_KEYS, path);
  if (!level) return;
  repair.each(level.advancements, `${path}.advancements`, (item, itemPath) => {
    if (!isObject(item)) return;
    repair.prune(
      item,
      ["kind", "sourceTier", ...(ADVANCEMENT_KEYS[String(item.kind)] ?? [])],
      itemPath,
    );
  });
}

function pruneTraining(repair: Repair, value: unknown, path: string) {
  if (!isObject(value)) return;
  const extra =
    value.optionId === "intelligent"
      ? ["experienceId"]
      : value.optionId === "vicious"
        ? ["branch"]
        : [];
  repair.prune(value, ["optionId", ...extra], path);
}

function pruneUnknownFields(repair: Repair, record: Json) {
  repair.prune(
    record,
    [
      "schemaVersion",
      "id",
      "createdBy",
      "level",
      "identity",
      "creation",
      "progression",
      "dormantProgression",
      "domainGrants",
      "manualModifiers",
      "marked",
      "conditions",
      "scars",
      "customObjects",
      "equipment",
      "startingSupplyIds",
      "gold",
      "cards",
      "experiences",
      "companion",
      "homebrew",
    ],
    "",
  );

  const homebrew = repair.prune(record.homebrew, ["vault"], "homebrew");
  if (homebrew) {
    repair.each(homebrew.vault, "homebrew.vault", (item, path) =>
      repair.prune(item, ["definitionId", "cardInstanceId"], path),
    );
  }

  const identity = repair.prune(
    record.identity,
    ["name", "pronouns", "description", "descriptionDetails", "portrait"],
    "identity",
  );
  if (identity) {
    repair.prune(
      identity.descriptionDetails,
      DESCRIPTION_DETAIL_KEYS,
      "identity.descriptionDetails",
    );
  }

  const creation = repair.prune(
    record.creation,
    [
      "classCardInstanceId",
      "foundationCardInstanceId",
      "ancestry",
      "communityCardInstanceId",
      "transformationCardInstanceId",
      "traits",
      "equipment",
      "experienceIds",
      "domainCardInstanceIds",
      "background",
      "connections",
      "promptResponses",
      "spellCarrier",
    ],
    "creation",
  );
  if (creation) {
    repair.prune(creation.ancestry, ["kind", "cardInstanceId"], "creation.ancestry");
    repair.prune(creation.traits, TRAIT_KEYS, "creation.traits");
    repair.prune(
      creation.equipment,
      [
        "primaryWeaponId",
        "secondaryWeaponId",
        "armorId",
        "potionDefinitionId",
        "classItemOptionId",
      ],
      "creation.equipment",
    );
    repair.each(creation.promptResponses, "creation.promptResponses", (item, path) =>
      repair.prune(
        item,
        ["kind", "sourceClassDefinitionId", "promptIndex", "customQuestion", "answer"],
        path,
      ),
    );
  }

  const progression = repair.prune(record.progression, ["levels"], "progression");
  if (progression) {
    repair.each(progression.levels, "progression.levels", (item, path) =>
      pruneLevel(repair, item, path),
    );
  }

  const dormant = repair.prune(
    record.dormantProgression,
    [
      "levels",
      "cards",
      "experiences",
      "companionTraining",
      "companionExperiences",
      "domainGrants",
    ],
    "dormantProgression",
  );
  if (dormant) {
    repair.each(dormant.levels, "dormantProgression.levels", (item, path) =>
      pruneLevel(repair, item, path),
    );
    repair.each(dormant.cards, "dormantProgression.cards", (item, path) =>
      pruneCard(repair, item, path),
    );
    repair.each(dormant.experiences, "dormantProgression.experiences", (item, path) =>
      repair.prune(item, ["id", "name", "modifier"], path),
    );
    repair.each(
      dormant.companionTraining,
      "dormantProgression.companionTraining",
      (item, path) => pruneTraining(repair, item, path),
    );
    repair.each(
      dormant.companionExperiences,
      "dormantProgression.companionExperiences",
      (item, path) => repair.prune(item, ["id", "name"], path),
    );
    repair.each(dormant.domainGrants, "dormantProgression.domainGrants", (item, path) =>
      repair.prune(item, GRANT_KEYS, path),
    );
  }

  repair.each(record.domainGrants, "domainGrants", (item, path) =>
    repair.prune(item, GRANT_KEYS, path),
  );
  repair.each(record.manualModifiers, "manualModifiers", (item, path) => {
    const modifier = repair.prune(
      item,
      ["id", "stat", "operation", "value", "active", "priority", "expires", "source"],
      path,
    );
    if (modifier) {
      repair.prune(
        modifier.source,
        ["id", "type", "label", "definitionId", "featureId", "mechanicId"],
        `${path}.source`,
      );
    }
  });
  repair.prune(record.marked, Object.keys(MARK_BOUNDS), "marked");
  repair.prune(record.gold, ["handfuls", "bags", "chests"], "gold");
  repair.each(record.equipment, "equipment", (item, path) =>
    repair.prune(item, ["id", "definitionId", "equippedSlot", "switchesOn"], path),
  );
  repair.each(record.cards, "cards", (item, path) => pruneCard(repair, item, path));
  repair.each(record.experiences, "experiences", (item, path) =>
    repair.prune(item, ["id", "name", "modifier"], path),
  );

  const companion = repair.prune(
    record.companion,
    [
      "name",
      "type",
      "attackDescription",
      "attackType",
      "experiences",
      "training",
      "markedStress",
      "available",
      "creatureComfortUsed",
      "loyalFriendUsed",
    ],
    "companion",
  );
  if (companion) {
    repair.each(companion.experiences, "companion.experiences", (item, path) =>
      repair.prune(item, ["id", "name"], path),
    );
    repair.each(companion.training, "companion.training", (item, path) =>
      pruneTraining(repair, item, path),
    );
  }
}

/** Remove owned entries whose official definition does not exist. */
function removeUnknownDefinitions(
  repair: Repair,
  record: Json,
  context?: PlayerCharacterDefinitionContext,
): Set<string> {
  /** Equipment this load drops, by its instance ID. */
  const droppedEquipmentIds = new Set<string>();
  const keepKnownCards = (owner: Json, key: string, path: string) => {
    if (!Array.isArray(owner[key])) return;
    owner[key] = (owner[key] as unknown[]).filter((card, index) => {
      if (!isObject(card) || typeof card.definitionId !== "string") return true;
      if (getCardDefinition(card.definitionId)) return true;
      repair.note({
        kind: "unknown-card",
        path: `${path}.${index}`,
        definitionId: card.definitionId,
        original: card,
      });
      return false;
    });
  };
  keepKnownCards(record, "cards", "cards");
  if (isObject(record.dormantProgression)) {
    keepKnownCards(record.dormantProgression, "cards", "dormantProgression.cards");
  }

  if (context && Array.isArray(record.equipment)) {
    record.equipment = record.equipment.filter((item, index) => {
      if (!isObject(item) || typeof item.definitionId !== "string") return true;
      if (context.equipment[item.definitionId]) return true;
      if (typeof item.id === "string") droppedEquipmentIds.add(item.id);
      repair.note({
        kind: "unknown-equipment",
        path: `equipment.${index}`,
        definitionId: item.definitionId,
        original: item,
      });
      return false;
    });
  }
  return droppedEquipmentIds;
}

const idsOf = (value: unknown): Set<string> =>
  new Set(
    list(value).flatMap((item) =>
      isObject(item) && typeof item.id === "string" ? [item.id] : [],
    ),
  );

/** Empty every slot that points to something the record does not own. */
function clearDanglingReferences(
  repair: Repair,
  record: Json,
  droppedEquipmentIds: ReadonlySet<string>,
) {
  const cardIds = idsOf(record.cards);
  const experienceIds = idsOf(record.experiences);

  const clear = (owner: unknown, key: string | number, ids: Set<string>, path: string) => {
    if (!isObject(owner) && !Array.isArray(owner)) return;
    const holder = owner as Record<string | number, unknown>;
    const id = holder[key];
    if (typeof id !== "string" || ids.has(id)) return;
    repair.note({ kind: "dangling-reference", path, original: id });
    holder[key] = null;
  };

  const creation = isObject(record.creation) ? record.creation : null;
  if (creation) {
    for (const key of [
      "classCardInstanceId",
      "foundationCardInstanceId",
      "communityCardInstanceId",
      "transformationCardInstanceId",
    ]) {
      clear(creation, key, cardIds, `creation.${key}`);
    }
    list(creation.domainCardInstanceIds).forEach((_, index) =>
      clear(creation.domainCardInstanceIds, index, cardIds, `creation.domainCardInstanceIds.${index}`),
    );
    list(creation.experienceIds).forEach((_, index) =>
      clear(creation.experienceIds, index, experienceIds, `creation.experienceIds.${index}`),
    );
    const ancestry = creation.ancestry;
    if (
      isObject(ancestry) &&
      typeof ancestry.cardInstanceId === "string" &&
      !cardIds.has(ancestry.cardInstanceId)
    ) {
      repair.note({
        kind: "dangling-reference",
        path: "creation.ancestry",
        original: ancestry.cardInstanceId,
      });
      creation.ancestry = null;
    }
    // A starting equipment reference to an item no longer carried is kept:
    // it says the choice was made and the item was later removed. One whose
    // item this load dropped is emptied, so the Builder asks for it again.
    const kept = new Set<string>();
    for (const key of ["primaryWeaponId", "secondaryWeaponId", "armorId"]) {
      const id = isObject(creation.equipment) ? creation.equipment[key] : null;
      if (typeof id === "string" && !droppedEquipmentIds.has(id)) kept.add(id);
      clear(creation.equipment, key, kept, `creation.equipment.${key}`);
    }
  }

  const clearLevels = (levels: unknown, path: string, ownedCards: Set<string>) =>
    list(levels).forEach((level, index) => {
      if (!isObject(level)) return;
      // Named by character Level, as validation does, so the player can find it.
      const levelPath = `${path}.${typeof level.level === "number" ? level.level : index}`;
      clear(level, "domainCardInstanceId", ownedCards, `${levelPath}.domainCardInstanceId`);
      clear(level, "tierExperienceId", experienceIds, `${levelPath}.tierExperienceId`);
      list(level.advancements).forEach((advancement, slot) => {
        if (!isObject(advancement)) return;
        const slotPath = `${levelPath}.advancements.${slot}`;
        for (const key of [
          "cardInstanceId",
          "classCardInstanceId",
          "foundationCardInstanceId",
        ]) {
          clear(advancement, key, ownedCards, `${slotPath}.${key}`);
        }
        list(advancement.experienceIds).forEach((_, experienceIndex) =>
          clear(
            advancement.experienceIds,
            experienceIndex,
            experienceIds,
            `${slotPath}.experienceIds.${experienceIndex}`,
          ),
        );
      });
    });

  if (isObject(record.progression)) {
    clearLevels(record.progression.levels, "progression.levels", cardIds);
  }

  // A grant whose source card is gone has nothing to hang from; one whose
  // chosen card is gone keeps its slot, emptied.
  if (Array.isArray(record.domainGrants)) {
    record.domainGrants = record.domainGrants.filter((grant, index) => {
      if (!isObject(grant)) return true;
      const path = `domainGrants.${index}`;
      if (
        typeof grant.sourceCardInstanceId === "string" &&
        !cardIds.has(grant.sourceCardInstanceId)
      ) {
        repair.note({ kind: "dangling-reference", path, original: grant });
        return false;
      }
      clear(grant, "cardInstanceId", cardIds, `${path}.cardInstanceId`);
      return true;
    });
  }
}

/**
 * Drop every homebrew entry the record cannot keep: one that names no card
 * the record owns (an unknown card, a card that is not a Domain Card, or a
 * hand-written entry for a card already owned), and one whose card a rules
 * section already claims. Its own instance, if any, goes with it.
 */
function dropUnacceptableHomebrew(repair: Repair, record: Json) {
  if (!isObject(record.homebrew) || !Array.isArray(record.homebrew.vault)) {
    // A section with no usable list is emptied; nothing in it can be kept.
    repair.note({
      kind: "homebrew-rejected",
      path: "homebrew",
      original: record.homebrew,
    });
    record.homebrew = { vault: [] };
    return;
  }
  let claimed = new Set<string>();
  try {
    claimed = ruleCardReferences(record as unknown as PlayerCharacterRecord);
  } catch {
    // A record this malformed is rejected by validation.
  }
  const cards = list(record.cards);
  const seen = new Set<string>();
  const removedInstances = new Set<string>();
  record.homebrew.vault = record.homebrew.vault.filter((entry, index) => {
    if (!isObject(entry)) return true;
    const card = cards.find(
      (item) => isObject(item) && item.id === entry.cardInstanceId,
    );
    const acceptable =
      isObject(card) &&
      typeof card.id === "string" &&
      card.definitionId === entry.definitionId &&
      getCardDefinition(String(card.definitionId))?.family === "domain" &&
      !claimed.has(card.id) &&
      !seen.has(card.id);
    if (acceptable) {
      seen.add(card.id as string);
      return true;
    }
    repair.note({
      kind: "homebrew-rejected",
      path: `homebrew.vault.${index}`,
      definitionId:
        typeof entry.definitionId === "string" ? entry.definitionId : undefined,
      original: entry,
    });
    if (
      isObject(card) &&
      typeof card.id === "string" &&
      !claimed.has(card.id) &&
      !seen.has(card.id)
    ) {
      removedInstances.add(card.id);
    }
    return false;
  });
  if (removedInstances.size > 0 && Array.isArray(record.cards)) {
    record.cards = record.cards.filter(
      (card) => !isObject(card) || !removedInstances.has(String(card.id)),
    );
  }
}

/**
 * A card in `cards` that no section vouches for: no rules slot and no
 * homebrew entry. The Builder would delete it at the next edit, so it is
 * never imported unnoticed. A Domain Card the character does not already own
 * may be kept as homebrew when the player chooses to; anything else is
 * removed and listed.
 */
function resolveUnvouchedCards(
  repair: Repair,
  record: Json,
  keep: ReadonlySet<string>,
) {
  if (
    !Array.isArray(record.cards) ||
    !isObject(record.homebrew) ||
    !Array.isArray(record.homebrew.vault)
  ) {
    return;
  }
  let vouched: Set<string>;
  try {
    vouched = allCardReferences(record as unknown as PlayerCharacterRecord);
  } catch {
    // A record this malformed is rejected by validation.
    return;
  }
  const vault = record.homebrew.vault;
  const definitions = new Map<string, number>();
  for (const card of record.cards) {
    if (isObject(card) && typeof card.definitionId === "string") {
      definitions.set(
        card.definitionId,
        (definitions.get(card.definitionId) ?? 0) + 1,
      );
    }
  }
  record.cards = record.cards.filter((card, index) => {
    if (
      !isObject(card) ||
      typeof card.id !== "string" ||
      typeof card.definitionId !== "string" ||
      vouched.has(card.id)
    ) {
      return true;
    }
    const keepable =
      getCardDefinition(card.definitionId)?.family === "domain" &&
      definitions.get(card.definitionId) === 1;
    if (keepable && keep.has(card.id)) {
      vault.push({ definitionId: card.definitionId, cardInstanceId: card.id });
      return true;
    }
    repair.note({
      kind: "unvouched-card",
      path: `cards.${index}`,
      definitionId: card.definitionId,
      original: card,
      cardInstanceId: card.id,
      keepable,
    });
    definitions.set(card.definitionId, (definitions.get(card.definitionId) ?? 1) - 1);
    return false;
  });
}

/** Reset card state that does not match what the card declares. */
function resetInvalidCardStates(repair: Repair, record: Json) {
  const visit = (cards: unknown, path: string) =>
    list(cards).forEach((card, index) => {
      if (
        !isObject(card) ||
        typeof card.definitionId !== "string" ||
        !isObject(card.states)
      ) {
        return;
      }
      let features;
      try {
        features = resolveStatefulCardFeatures(card as never);
      } catch {
        return;
      }
      const states = card.states;
      const expected = new Set<string>();
      for (const { feature } of features) {
        for (const state of feature.states) {
          const key = cardStateKey(feature.id, state.id);
          expected.add(key);
          if (stateValueMatches(state, states[key] as never)) continue;
          repair.note({
            kind: "card-state-reset",
            path: `${path}.${index}.states.${key}`,
            definitionId: card.definitionId,
            original: states[key],
          });
          states[key] = initialStateValue(state);
        }
      }
      for (const key of Object.keys(states)) {
        if (expected.has(key)) continue;
        repair.note({
          kind: "card-state-reset",
          path: `${path}.${index}.states.${key}`,
          definitionId: card.definitionId,
          original: states[key],
        });
        delete states[key];
      }
    });
  visit(record.cards, "cards");
  if (isObject(record.dormantProgression)) {
    visit(record.dormantProgression.cards, "dormantProgression.cards");
  }
}

/**
 * A custom object holds a name and a description and nothing else. One that
 * carries any other field, lacks one, repeats an ID, or goes past a bound is
 * not loaded: the file may not smuggle mechanics in through it.
 */
function removeInvalidCustomObjects(repair: Repair, record: Json) {
  if (!Array.isArray(record.customObjects)) {
    if (record.customObjects !== undefined) {
      repair.note({
        kind: "custom-object-rejected",
        path: "customObjects",
        original: record.customObjects,
      });
    }
    record.customObjects = [];
    return;
  }
  const seen = new Set<string>();
  record.customObjects = (record.customObjects as unknown[]).filter(
    (entry, index) => {
      const accepted =
        isCustomObject(entry) &&
        !seen.has(entry.id) &&
        seen.size < CUSTOM_OBJECT_LIMIT;
      if (accepted) {
        seen.add(entry.id);
        return true;
      }
      repair.note({
        kind: "custom-object-rejected",
        path: `customObjects.${index}`,
        original: entry,
      });
      return false;
    },
  );
}

function clampMarks(repair: Repair, record: Json) {
  if (!isObject(record.marked)) return;
  for (const [key, maximum] of Object.entries(MARK_BOUNDS)) {
    const value = record.marked[key];
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= maximum) {
      continue;
    }
    repair.note({ kind: "mark-clamped", path: `marked.${key}`, original: value });
    record.marked[key] = maximum;
  }
  if (!isScarCount(record.scars)) {
    repair.note({ kind: "mark-clamped", path: "scars", original: record.scars });
    record.scars = clampScars(typeof record.scars === "number" ? record.scars : 0);
  }
  // Conditions are marks too: keep the known ones, each once.
  if (!isPlayerConditionList(record.conditions)) {
    const listed = Array.isArray(record.conditions) ? record.conditions : [];
    repair.note({ kind: "mark-clamped", path: "conditions", original: record.conditions });
    record.conditions = PLAYER_CONDITION_KEYS.filter((key) => listed.includes(key));
  }
}

/**
 * Turn a loaded value into a record. A structurally valid value is returned
 * with an empty report. Otherwise the repairable defects are fixed on a copy
 * and listed; anything else throws the typed validation error.
 */
export function planCharacterImport(
  value: unknown,
  context?: PlayerCharacterDefinitionContext,
  options: CharacterImportOptions = {},
): CharacterImportPlan {
  const keep = options.keepAsHomebrew ?? new Set<string>();
  const upgraded = upgradePlayerCharacterRecord(value);
  try {
    const valid = validatePlayerCharacterRecord(upgraded, context);
    // Structurally sound, but it may still carry cards nothing vouches for.
    const draft = structuredClone(valid) as unknown as Json;
    const repair = new Repair();
    resolveUnvouchedCards(repair, draft, keep);
    if (repair.report.length === 0 && keep.size === 0) {
      return { record: valid, report: [] };
    }
    return {
      record: validatePlayerCharacterRecord(draft, context),
      report: repair.report,
    };
  } catch (error) {
    if (
      !isObject(upgraded) ||
      upgraded.schemaVersion !== PLAYER_CHARACTER_RECORD_VERSION
    ) {
      throw error;
    }
  }

  const draft = structuredClone(upgraded) as Json;
  const repair = new Repair();
  pruneUnknownFields(repair, draft);
  const droppedEquipmentIds = removeUnknownDefinitions(repair, draft, context);
  clearDanglingReferences(repair, draft, droppedEquipmentIds);
  dropUnacceptableHomebrew(repair, draft);
  resolveUnvouchedCards(repair, draft, keep);
  resetInvalidCardStates(repair, draft);
  clampMarks(repair, draft);
  removeInvalidCustomObjects(repair, draft);
  return {
    record: validatePlayerCharacterRecord(draft, context),
    report: repair.report,
  };
}

/* ─────────────────────── Copies and clones ──────────────────────── */

const sameName = (left: string, right: string) =>
  left.trim().localeCompare(right.trim(), undefined, { sensitivity: "accent" }) === 0;

/** `Name`, or `Name (2)`, `Name (3)`… when the name is already taken. */
export function uniqueCharacterName(
  name: string,
  existing: readonly string[],
): string {
  const root = name.trim();
  if (!root) return name;
  const taken = (candidate: string) =>
    existing.some((other) => sameName(other, candidate));
  if (!taken(root)) return root;
  let suffix = 2;
  while (taken(`${root} (${suffix})`)) suffix += 1;
  return `${root} (${suffix})`;
}

/** A loaded character is always a new one: new ID, name made unique. */
export function asNewCharacter(
  record: PlayerCharacterRecord,
  existingNames: readonly string[],
  createIdentifier: () => string = createId,
): PlayerCharacterRecord {
  return validatePlayerCharacterRecord({
    ...structuredClone(record),
    id: createIdentifier(),
    identity: {
      ...record.identity,
      name: uniqueCharacterName(record.identity.name, existingNames),
    },
  });
}

/** The clone tag in each supported language. Any of them blocks cloning. */
export const CLONE_TAGS = { en: "[Clone]", es: "[Clon]", pt: "[Clone]" } as const;

const CLONE_TAG_PATTERN = /^\s*\[clon(e)?\]/i;

/** Whether the name still carries a clone tag, in any supported language. */
export const hasCloneTag = (name: string): boolean => CLONE_TAG_PATTERN.test(name);

/**
 * An independent copy named `[Clon] Name`. A character that still carries the
 * tag cannot be cloned: the player renames it first, so clones are never made
 * unnoticed and a name never stacks tags.
 */
export function clonePlayerCharacter(
  record: PlayerCharacterRecord,
  tag: string,
  existingNames: readonly string[],
  createIdentifier: () => string = createId,
): PlayerCharacterRecord {
  if (hasCloneTag(record.identity.name)) {
    throw new PlayerCharacterRecordError("invalid-character-record", "clone-tagged");
  }
  const name = `${tag} ${record.identity.name.trim()}`.trim();
  return validatePlayerCharacterRecord({
    ...structuredClone(record),
    id: createIdentifier(),
    identity: {
      ...record.identity,
      name: uniqueCharacterName(name, existingNames),
    },
  });
}
