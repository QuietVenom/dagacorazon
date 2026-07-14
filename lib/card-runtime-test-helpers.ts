import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { expect } from "vitest";
import {
  CardActionError,
  createCharacterCardInstance,
  executeCardAction,
  type CardActionErrorCode,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import {
  type PlayerDomain,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
} from "@/lib/player-character";

const CODEX_TOUCHED = "domain.codex.codex-touched";
const CODEX_LOADOUT = [
  "domain.codex.book-of-ava",
  "domain.codex.book-of-illiat",
  "domain.codex.book-of-tyfar",
] as const;

export function domainCard(
  definitionId: string,
  zone: "loadout" | "vault",
  id = definitionId,
): CharacterCardInstance {
  return createCharacterCardInstance({
    id,
    definitionId,
    location: { kind: "domain", zone },
  });
}

export function alwaysCard(
  definitionId: string,
  id = definitionId,
): CharacterCardInstance {
  return createCharacterCardInstance({
    id,
    definitionId,
    location: { kind: "always" },
  });
}

export function codexCards(count = 4): CharacterCardInstance[] {
  return [
    domainCard(CODEX_TOUCHED, "loadout", "codex-touched"),
    ...CODEX_LOADOUT.slice(0, Math.max(0, count - 1)).map((definitionId) =>
      domainCard(definitionId, "loadout"),
    ),
    domainCard("domain.arcana.counterspell", "vault", "vault-card"),
  ];
}

export function touchedCards(
  domain: PlayerDomain,
  count = 4,
): CharacterCardInstance[] {
  const touchedId = `domain.${domain.toLowerCase()}.${domain.toLowerCase()}-touched`;
  const supporting = CARD_DEFINITIONS.filter(
    (definition) =>
      definition.family === "domain" &&
      definition.domain === domain &&
      definition.id !== touchedId,
  ).slice(0, Math.max(0, count - 1));
  return [
    domainCard(touchedId, "loadout", `${domain.toLowerCase()}-touched`),
    ...supporting.map((definition) =>
      domainCard(definition.id, "loadout"),
    ),
  ];
}

export function weapon(): PlayerEquipmentItem {
  return {
    id: "test-weapon",
    name: "Test Weapon",
    category: "Physical Weapon",
    equippedSlot: "primary",
    trait: "agility",
    range: "Melee",
    damage: "d8",
    damageType: "Physical",
    features: [],
    effects: [],
  };
}

export function character(overrides: {
  stress?: number;
  hope?: number;
  hp?: number;
  armorSlots?: number;
  proficiency?: number;
  equipment?: PlayerEquipmentItem[];
} = {}): PlayerCharacterSheet {
  return {
    ...createTestPlayerCharacter(),
    baseStats: {
      ...createTestPlayerCharacter().baseStats,
      proficiency: overrides.proficiency ?? 3,
    },
    modifiers: [],
    equipment: overrides.equipment ?? [],
    marked: {
      ...createTestPlayerCharacter().marked,
      stress: overrides.stress ?? 1,
      hope: overrides.hope ?? createTestPlayerCharacter().marked.hope,
      hp: overrides.hp ?? createTestPlayerCharacter().marked.hp,
      armorSlots:
        overrides.armorSlots ?? createTestPlayerCharacter().marked.armorSlots,
    },
  };
}

export function touchedAction(
  domain: PlayerDomain,
  actionId: string,
  trigger: Parameters<typeof executeCardAction>[0]["trigger"],
  options: {
    alternativeId?: string;
    sheet?: PlayerCharacterSheet;
    cards?: readonly CharacterCardInstance[];
  } = {},
) {
  return executeCardAction({
    character: options.sheet ?? character(),
    cards: options.cards ?? touchedCards(domain),
    sourceInstanceId: `${domain.toLowerCase()}-touched`,
    featureId: "main",
    actionId,
    trigger,
    alternativeId: options.alternativeId,
  });
}

export function expectCardError(
  run: () => unknown,
  code: CardActionErrorCode,
): void {
  try {
    run();
    throw new Error(`Expected ${code}`);
  } catch (error) {
    expect(error).toBeInstanceOf(CardActionError);
    expect(error).toMatchObject({ code });
  }
}

export function empower(
  cards: readonly CharacterCardInstance[],
  sheet = character(),
) {
  return executeCardAction({
    character: sheet,
    cards,
    sourceInstanceId: "codex-touched",
    featureId: "main",
    actionId: "empower-spellcast",
    roll: { id: "spellcast-1", rollType: "spellcast", status: "unresolved" },
  });
}

export function freeRecall(cards: readonly CharacterCardInstance[]) {
  return executeCardAction({
    character: character(),
    cards,
    sourceInstanceId: "codex-touched",
    featureId: "main",
    actionId: "free-recall",
    selections: { "vault-card": "vault-card" },
  });
}
