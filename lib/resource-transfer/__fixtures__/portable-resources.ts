import type { BrewPayload } from "@/lib/resource-transfer";
import type { SavedBrew } from "@/lib/storage";

export const adversaryFixture: BrewPayload = {
  creator: null,
  type: "adversary",
  language: "es",
  data: {
    name: "Lobo",
    role: "Bruiser",
    tier: "1",
    hp: "3",
    stress: "2",
    attackRange: "Melee",
    attackType: "Physical",
    attackDamage: "1d8+2",
  },
  traits: [
    {
      name: "Embate",
      description: "Golpea fuerte",
      type: "Passive",
    },
  ],
  effects: [],
  segments: [],
  trackers: { health: true, countdown: false, token: false },
};

export const environmentFixture: BrewPayload = {
  creator: null,
  type: "environment",
  language: "en",
  data: {
    name: "River",
    category: "Event",
    tier: "2",
    difficulty: "14",
    impulses: "Drag travellers downstream",
  },
  traits: [
    {
      name: "Current",
      description: "Push nearby creatures",
      type: "Action",
    },
  ],
  effects: [],
  segments: [],
  trackers: { health: false, countdown: true, token: false },
};

export const equipmentFixture: BrewPayload = {
  creator: null,
  type: "equipment",
  language: "pt-br",
  data: {
    name: "Espada",
    category: "Physical Weapon",
    tier: "1",
    trait: "Agility",
    range: "Melee",
    damage: "1d8+1",
    damageType: "Physical",
    burden: "One-Handed",
  },
  traits: [
    {
      name: "Afiada",
      description: "Uma lâmina confiável",
      type: "Passive",
    },
  ],
  effects: [
    {
      id: "reliable-attack",
      kind: "stat",
      stat: "attackRolls",
      operation: "add",
      value: 1,
      scope: "self",
    },
  ],
  segments: [],
  trackers: { health: false, countdown: false, token: true },
};

export const colossusFixture: BrewPayload = {
  creator: null,
  type: "colossus",
  language: "es",
  data: {
    name: "Ikeri",
    title: "Heridas Incontables",
    tier: "1",
    stress: "6",
    description: "Criatura simiesca",
    motives: "Intimidar",
    size: "29 m",
    thresholds: "11 / 22",
    experience: "Ojos de águila +3",
  },
  traits: [
    {
      name: "Poder colosal",
      description: "Gana Miedo",
      type: "Reaction",
    },
  ],
  effects: [],
  segments: [
    {
      name: "Cabeza",
      hp: "5",
      count: 1,
      pluralName: "",
      difficulty: "16",
      attack: {
        modifier: "+2",
        name: "Picotazo",
        range: "Melee",
        damage: "1d10+1",
        damageType: "Physical",
      },
      features: [
        {
          name: "Fatal",
          description: "Derrota a Ikeri",
          type: "Passive",
        },
      ],
      adjacentSegments: ["Torso"],
    },
  ],
  trackers: { health: true, countdown: false, token: false },
};

export const portableFixtures = [
  adversaryFixture,
  environmentFixture,
  equipmentFixture,
  colossusFixture,
];

export const legacyV1WrapperFixture = {
  format: "dagacorazon-brew",
  version: 1,
  brew: {
    ...adversaryFixture,
    id: "legacy-id",
    savedAt: "2026-07-01T00:00:00.000Z",
  },
};

export const legacyV2EquipmentFixture = {
  format: "dagacorazon-brew",
  version: 2,
  type: "equipment",
  language: "pt-br",
  data: equipmentFixture.data,
  traits: equipmentFixture.traits,
  trackers: equipmentFixture.trackers,
};

export const unversionedColossusFixture = {
  name: "Legacy Colossus",
  title: "The Old Shape",
  tier: "2",
  stress: "5",
  thresholdMinor: "12",
  thresholdMajor: "24",
  features: [],
  segments: [],
};

export const savedBrewFixture: SavedBrew = {
  ...adversaryFixture,
  id: "saved-lobo",
  savedAt: "2026-07-29T00:00:00.000Z",
};

export const canvasFixture = {
  format: "dagacorazon-lienzo",
  version: 1,
  exportedAt: "2026-07-29T00:00:00.000Z",
  session: {
    id: "canvas-source",
    name: "The Crossing",
    elements: [
      {
        id: "statblock-1",
        kind: "statblock",
        name: "Lobo",
        x: 100,
        y: 120,
        statblock: {
          brewType: adversaryFixture.type,
          data: adversaryFixture.data,
          traits: adversaryFixture.traits,
          effects: adversaryFixture.effects,
          segments: adversaryFixture.segments,
          trackers: adversaryFixture.trackers,
          language: adversaryFixture.language,
        },
      },
      {
        id: "image-1",
        kind: "image",
        name: "Missing map",
        imageId: "missing-image",
        x: 0,
        y: 0,
      },
    ],
  },
};

export const backupFixture = {
  format: "dagacorazon-backup",
  version: 1,
  exportedAt: "2026-07-29T00:00:00.000Z",
  brews: [savedBrewFixture],
  sessions: [canvasFixture],
};

export const fixtureSource = (value: unknown) => JSON.stringify(value);
