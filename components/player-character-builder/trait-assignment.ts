import {
  INITIAL_TRAIT_DISTRIBUTION,
  INITIAL_TRAIT_KEYS,
  type InitialTraitKey,
} from "@/lib/character-creation-catalog";
import type { PlayerCharacterTraitSelections } from "@/lib/player-character-record-types";

export const MANUAL_TRAIT_SLOTS = [
  { id: "plusTwo", modifier: 2 },
  { id: "plusOneA", modifier: 1 },
  { id: "plusOneB", modifier: 1 },
  { id: "minusOne", modifier: -1 },
] as const;

export type ManualTraitSlotId = (typeof MANUAL_TRAIT_SLOTS)[number]["id"];
export type ManualTraitSlots = Record<ManualTraitSlotId, InitialTraitKey | null>;

export function emptyManualTraitSlots(): ManualTraitSlots {
  return {
    plusTwo: null,
    plusOneA: null,
    plusOneB: null,
    minusOne: null,
  };
}

export function emptyInitialTraits(): PlayerCharacterTraitSelections {
  return {
    agility: null,
    strength: null,
    finesse: null,
    instinct: null,
    presence: null,
    knowledge: null,
  };
}

export type ManualTraitReconstruction =
  | { status: "valid"; slots: ManualTraitSlots }
  | { status: "invalid"; slots: ManualTraitSlots };

export function traitsToManualSlots(
  traits: PlayerCharacterTraitSelections,
): ManualTraitReconstruction {
  const slots = emptyManualTraitSlots();
  const assigned = INITIAL_TRAIT_KEYS.filter(
    (trait) => traits[trait] !== null,
  );
  const values = assigned.map((trait) => traits[trait] as number);
  const complete = assigned.length === INITIAL_TRAIT_KEYS.length;
  const validComplete =
    complete &&
    JSON.stringify(values.toSorted((left, right) => left - right)) ===
      JSON.stringify(INITIAL_TRAIT_DISTRIBUTION);
  const validPartial =
    !complete &&
    values.every((value) => value === -1 || value === 1 || value === 2) &&
    values.filter((value) => value === 2).length <= 1 &&
    values.filter((value) => value === 1).length <= 2 &&
    values.filter((value) => value === -1).length <= 1;

  if (!validComplete && !validPartial) {
    return { status: "invalid", slots };
  }

  const plusOnes = assigned.filter((trait) => traits[trait] === 1);
  slots.plusTwo = assigned.find((trait) => traits[trait] === 2) ?? null;
  slots.plusOneA = plusOnes[0] ?? null;
  slots.plusOneB = plusOnes[1] ?? null;
  slots.minusOne = assigned.find((trait) => traits[trait] === -1) ?? null;
  return { status: "valid", slots };
}

export function manualSlotsToTraits(
  slots: ManualTraitSlots,
): PlayerCharacterTraitSelections {
  const selected = Object.values(slots).filter(
    (trait): trait is InitialTraitKey => trait !== null,
  );
  if (new Set(selected).size !== selected.length) {
    throw new Error("duplicate-manual-trait-assignment");
  }

  const traits = emptyInitialTraits();
  for (const slot of MANUAL_TRAIT_SLOTS) {
    const trait = slots[slot.id];
    if (trait) traits[trait] = slot.modifier;
  }
  if (selected.length === MANUAL_TRAIT_SLOTS.length) {
    for (const trait of INITIAL_TRAIT_KEYS) {
      if (traits[trait] === null) traits[trait] = 0;
    }
  }
  return traits;
}

export function updateManualTraitSlot(
  slots: ManualTraitSlots,
  slotId: ManualTraitSlotId,
  trait: InitialTraitKey | null,
): ManualTraitSlots {
  if (
    trait &&
    Object.entries(slots).some(
      ([candidateSlot, candidateTrait]) =>
        candidateSlot !== slotId && candidateTrait === trait,
    )
  ) {
    throw new Error("duplicate-manual-trait-assignment");
  }
  return { ...slots, [slotId]: trait };
}
