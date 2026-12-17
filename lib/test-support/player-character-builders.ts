import { createCharacterCardInstance } from "@/lib/card-runtime";
import { allCardReferences } from "@/lib/player-character-card-references";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";
import type {
  PlayerCharacterSheet,
  PlayerEquipmentItem,
} from "@/lib/player-character";
import {
  PLAYER_CHARACTER_RECORD_VERSION,
  createEmptyDescriptionDetails,
  createEmptyDormantProgression,
  normalizeProgressionLedger,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

export function createTestEquipment(): PlayerEquipmentItem[] {
  return [
    {
      id: "hand-runes",
      name: "Hand Runes",
      tier: 1,
      category: "Magic Weapon",
      equippedSlot: "primary",
      trait: "instinct",
      range: "Far",
      damage: "d10+1",
      damageType: "Magical",
      burden: "One-Handed",
      features: ["Reliable: +1 to attack rolls."],
      effects: [
        {
          id: "reliable-attack",
          kind: "stat",
          stat: "attackRolls",
          operation: "add",
          value: 1,
          scope: "self",
        },
        {
          id: "charged-stress",
          kind: "resource",
          resource: "stress",
          operation: "mark",
          amount: 1,
        },
      ],
    },
    {
      id: "returning-blade",
      name: "Returning Blade",
      tier: 1,
      category: "Secondary Weapon",
      equippedSlot: "secondary",
      trait: "finesse",
      range: "Close",
      damage: "d6+2",
      damageType: "Physical",
      burden: "One-Handed",
      features: [],
      effects: [],
    },
    {
      id: "aster-ward",
      name: "Aster's Ward",
      tier: 1,
      category: "Armor",
      equippedSlot: "armor",
      baseThresholds: "10 / 16",
      baseScore: 3,
      features: ["Channeling: +1 to Spellcast Rolls."],
      effects: [
        {
          id: "channeling",
          kind: "stat",
          stat: "spellcastRolls",
          operation: "add",
          value: 1,
          scope: "character",
        },
      ],
    },
    {
      id: "warhammer",
      name: "Warhammer",
      tier: 1,
      category: "Physical Weapon",
      equippedSlot: null,
      trait: "strength",
      range: "Melee",
      damage: "d12+3",
      damageType: "Physical",
      burden: "Two-Handed",
      features: ["Heavy: −1 to Evasion."],
      effects: [
        {
          id: "heavy-evasion",
          kind: "stat",
          stat: "evasion",
          operation: "add",
          value: -1,
          scope: "character",
        },
      ],
    },
    {
      id: "torch",
      name: "Torch",
      tier: 1,
      category: "Other",
      equippedSlot: null,
      features: [],
      effects: [],
    },
  ];
}

export function createTestPlayerCharacter(
  overrides: Partial<PlayerCharacterSheet> = {},
): PlayerCharacterSheet {
  const base: PlayerCharacterSheet = {
    id: "test-character",
    name: "Aster Vale",
    pronouns: "they / them",
    ancestry: "Human",
    community: "Loreborne",
    className: "Sorcerer",
    subclass: "Primal Origin",
    domains: ["Arcana", "Midnight"],
    spellcastTraits: ["instinct"],
    spellcastTrait: "instinct",
    baseStats: {
      level: 1,
      evasion: 10,
      armorScore: 0,
      armorSlots: 0,
      majorThreshold: 11,
      severeThreshold: 17,
      maxHp: 6,
      maxStress: 6,
      maxHope: 6,
      proficiency: 1,
      actionRolls: 0,
      attackRolls: 0,
      spellcastRolls: 0,
      damageRolls: 0,
      physicalDamageRolls: 0,
      rollEdge: 0,
      attackRollEdge: 0,
      agilityRollEdge: 0,
      agilityRollIgnoresDisadvantage: 0,
      agility: 1,
      strength: -1,
      finesse: 0,
      instinct: 2,
      presence: 1,
      knowledge: 0,
    },
    unavailableStats: {},
    modifiers: [
      {
        id: "rune-ward-evasion",
        stat: "evasion",
        operation: "add",
        value: 1,
        active: true,
        priority: 20,
        source: {
          id: "rune-ward",
          type: "domain-card",
          label: "Rune Ward",
        },
      },
    ],
    marked: { hp: 2, stress: 1, hope: 2, armorSlots: 1 },
    conditions: [],
    scars: 0,
    equipment: createTestEquipment(),
    experiences: [
      { id: "read-the-room", name: "Read the Room", modifier: 2 },
      { id: "old-magic", name: "Keeper of Old Magic", modifier: 2 },
    ],
    features: [],
    notes: "",
  };
  return {
    ...base,
    ...overrides,
    baseStats: { ...base.baseStats, ...overrides.baseStats },
    unavailableStats: {
      ...base.unavailableStats,
      ...overrides.unavailableStats,
    },
    marked: { ...base.marked, ...overrides.marked },
    conditions: [],
    scars: 0,
  };
}

const testCard = (
  id: string,
  definitionId: string,
  location:
    | { kind: "always" }
    | { kind: "domain"; zone: "loadout" | "vault" },
) => createCharacterCardInstance({ id, definitionId, location });

export function createTestPlayerCharacterDefinitions(): PlayerCharacterDefinitionContext {
  return {
    equipment: Object.fromEntries(
      createTestEquipment().map((item) => [
        `equipment.test.${item.id}`,
        item,
      ]),
    ),
  };
}

export function createTestPlayerCharacterRecord(
  level = 1,
): PlayerCharacterRecord {
  const equipment = createTestEquipment();
  return {
    schemaVersion: PLAYER_CHARACTER_RECORD_VERSION,
    id: "019fb0de-6b69-7215-a0c6-906cc1adec33",
    creator: null,
    level,
    identity: {
      name: "Aster Vale",
      pronouns: "they / them",
      description: "",
      descriptionDetails: createEmptyDescriptionDetails(),
      portrait: null,
    },
    creation: {
      classCardInstanceId: "sorcerer",
      foundationCardInstanceId: "primal-origin",
      ancestry: { kind: "single", cardInstanceId: "human" },
      communityCardInstanceId: "loreborne",
      transformationCardInstanceId: null,
      traits: {
        agility: 1,
        strength: -1,
        finesse: 0,
        instinct: 2,
        presence: 1,
        knowledge: 0,
      },
      equipment: {
        primaryWeaponId: "hand-runes",
        secondaryWeaponId: "returning-blade",
        armorId: "aster-ward",
        potionDefinitionId: null,
        classItemOptionId: null,
      },
      experienceIds: ["read-the-room", "old-magic"],
      domainCardInstanceIds: ["rune-ward", "pick-and-pull"],
      background: "",
      connections: [],
      promptResponses: [],
      spellCarrier: "",
    },
    progression: normalizeProgressionLedger(level),
    dormantProgression: createEmptyDormantProgression(),
    domainGrants: [],
    manualModifiers: [],
    marked: { hp: 2, stress: 1, hope: 2, armorSlots: 1 },
    conditions: [],
    scars: 0,
    customObjects: [],
    equipment: equipment.map((item) => ({
      id: item.id,
      definitionId: `equipment.test.${item.id}`,
      equippedSlot: item.equippedSlot,
    })),
    startingSupplyIds: [...characterCreationCatalog.startingSupplyIds],
    gold: { ...characterCreationCatalog.startingGold },
    cards: [
      testCard("human", "ancestry.human", { kind: "always" }),
      testCard("loreborne", "community.loreborne", { kind: "always" }),
      testCard("sorcerer", "class.sorcerer", { kind: "always" }),
      testCard(
        "primal-origin",
        "subclass.sorcerer.primal-origin.foundation",
        { kind: "always" },
      ),
      testCard("rune-ward", "domain.arcana.rune-ward", {
        kind: "domain",
        zone: "loadout",
      }),
      testCard("arcana-touched", "domain.arcana.arcana-touched", {
        kind: "domain",
        zone: "loadout",
      }),
      testCard("unleash-chaos", "domain.arcana.unleash-chaos", {
        kind: "domain",
        zone: "loadout",
      }),
      testCard("wall-walk", "domain.arcana.wall-walk", {
        kind: "domain",
        zone: "loadout",
      }),
      testCard("pick-and-pull", "domain.midnight.pick-and-pull", {
        kind: "domain",
        zone: "vault",
      }),
    ],
    experiences: [
      { id: "read-the-room", name: "Read the Room", modifier: 2 },
      { id: "old-magic", name: "Keeper of Old Magic", modifier: 2 },
    ],
    companion: null,
    extraCards: { vault: [] },
  };
}

/**
 * The test record without the Domain Cards that no section vouches for. The
 * plain fixture carries three of them so card tests have a full Loadout; a
 * file that is loaded must not, or the loading report lists them.
 */
export function createVouchedTestPlayerCharacterRecord(
  level = 1,
): PlayerCharacterRecord {
  const record = createTestPlayerCharacterRecord(level);
  const vouched = allCardReferences(record);
  return { ...record, cards: record.cards.filter((card) => vouched.has(card.id)) };
}
