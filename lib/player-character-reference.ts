import { createCharacterCardInstance } from "@/lib/card-runtime";
import {
  PLAYER_CHARACTER_RECORD_VERSION,
  createEmptyDescriptionDetails,
  createEmptyDormantProgression,
  normalizeProgressionLedger,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record-types";
import { PLAYER_CHARACTER_REFERENCE_ID } from "@/lib/player-character-reference-id";
import { characterCreationCatalog } from "@/lib/character-creation-catalog";

export { PLAYER_CHARACTER_REFERENCE_ID } from "@/lib/player-character-reference-id";

const card = (
  id: string,
  definitionId: string,
  location:
    | { kind: "always" }
    | { kind: "domain"; zone: "loadout" | "vault" },
) => createCharacterCardInstance({ id, definitionId, location });

/**
 * Deliberately partial Level 6 example. It demonstrates the v11 JSON boundary
 * without inventing Equipment or progression choices that lack canonical
 * reference data or player intent.
 */
export const PLAYER_CHARACTER_REFERENCE_RECORD: PlayerCharacterRecord = {
  schemaVersion: PLAYER_CHARACTER_RECORD_VERSION,
  id: PLAYER_CHARACTER_REFERENCE_ID,
  creator: null,
  level: 6,
  identity: {
    name: "Dakute",
    pronouns: "They/Them",
    description: "",
    descriptionDetails: createEmptyDescriptionDetails(),
    portrait: null,
  },
  creation: {
    classCardInstanceId: "019fb0de-6b68-710a-9ddd-cc2345ec1dda",
    foundationCardInstanceId: "019fb0de-6b68-710a-9ddd-d0257d1101b5",
    ancestry: {
      kind: "single",
      cardInstanceId: "019fb0de-6b68-710a-9ddd-d67d8a6b47e7",
    },
    communityCardInstanceId: "019fb0de-6b68-710a-9ddd-dbf18dfd95ce",
    transformationCardInstanceId: null,
    traits: {
      agility: 0,
      strength: -1,
      finesse: 1,
      instinct: 2,
      presence: 1,
      knowledge: 0,
    },
    equipment: {
      primaryWeaponId: null,
      secondaryWeaponId: null,
      armorId: null,
      potionDefinitionId: null,
      classItemOptionId: null,
    },
    experienceIds: [
      "019fb0de-6b68-710a-9ddd-eaee6610c122",
      "019fb0de-6b68-710a-9ddd-eed3c1124e19",
    ],
    domainCardInstanceIds: [
      "019fb0de-6b68-710a-9ddd-dc77611fb5a0",
      "019fb0de-6b68-710a-9ddd-e0aa125d1ffb",
    ],
    background: "",
    connections: [],
    promptResponses: [],
    spellCarrier: "",
  },
  progression: normalizeProgressionLedger(6),
  dormantProgression: createEmptyDormantProgression(),
  domainGrants: [],
  manualModifiers: [],
  marked: { hp: 0, stress: 0, hope: 2, armorSlots: 0 },
  conditions: [],
  scars: 0,
  customObjects: [],
  equipment: [],
  startingSupplyIds: [...characterCreationCatalog.startingSupplyIds],
  gold: { ...characterCreationCatalog.startingGold },
  cards: [
    card("019fb0de-6b68-710a-9ddd-cc2345ec1dda", "class.sorcerer", {
      kind: "always",
    }),
    card(
      "019fb0de-6b68-710a-9ddd-d0257d1101b5",
      "subclass.sorcerer.primal-origin.foundation",
      { kind: "always" },
    ),
    card("019fb0de-6b68-710a-9ddd-d67d8a6b47e7", "ancestry.human", {
      kind: "always",
    }),
    card("019fb0de-6b68-710a-9ddd-dbf18dfd95ce", "community.loreborne", {
      kind: "always",
    }),
    card("019fb0de-6b68-710a-9ddd-dc77611fb5a0", "domain.arcana.rune-ward", {
      kind: "domain",
      zone: "loadout",
    }),
    card("019fb0de-6b68-710a-9ddd-e0aa125d1ffb", "domain.midnight.pick-and-pull", {
      kind: "domain",
      zone: "loadout",
    }),
  ],
  experiences: [
    {
      id: "019fb0de-6b68-710a-9ddd-eaee6610c122",
      name: "Arcane Scholar",
      modifier: 2,
    },
    {
      id: "019fb0de-6b68-710a-9ddd-eed3c1124e19",
      name: "Quick Study",
      modifier: 2,
    },
  ],
  companion: null,
  extraCards: { vault: [] },
};
