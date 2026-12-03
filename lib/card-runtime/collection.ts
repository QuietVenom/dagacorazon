import { getCardDefinition } from "@/lib/card-catalog";
import type { CardStateDefinition } from "@/lib/card-types/features";
import type {
  CardDefinition,
  DomainCardDefinition,
} from "@/lib/card-types/catalog";
import type { CardFeatureDefinition } from "@/lib/card-types/features";
import type {
  PlayerCharacterSheet,
  PlayerDomain,
  PlayerTraitKey,
} from "@/lib/player-character";
import {
  CardActionError,
  MAX_DOMAIN_LOADOUT_SIZE,
  cardStateKey,
  type CharacterCardInstance,
  type CharacterCardLocation,
  type CharacterCardStateValue,
  type MixedAncestryComposition,
} from "@/lib/card-runtime/contracts";

export interface EffectiveCardFeature {
  instance: CharacterCardInstance;
  definition: CardDefinition;
  feature: CardFeatureDefinition;
  position?: "top" | "bottom";
}

export function isMixedAncestryInstance(
  instance: CharacterCardInstance,
): instance is CharacterCardInstance & {
  composition: MixedAncestryComposition;
} {
  return instance.composition?.kind === "mixedAncestry";
}

function positionedAncestryFeature(
  source: MixedAncestryComposition["top"],
  position: "top" | "bottom",
): { definition: CardDefinition; feature: CardFeatureDefinition } {
  const definition = getCardDefinition(source.definitionId);
  const feature = definition?.features.find(
    (candidate) =>
      candidate.id === source.featureId && candidate.position === position,
  );
  if (definition?.family !== "ancestry" || !feature) {
    throw new CardActionError("card-not-found");
  }
  return { definition, feature };
}

/**
 * The recorded (birth) Ancestry's own features, or any other card's ordinary
 * features, ignoring an assumed Shapeshifter form.
 */
export function resolveOriginalCardFeatures(
  instance: CharacterCardInstance,
): EffectiveCardFeature[] {
  if (!isMixedAncestryInstance(instance)) {
    const definition = definitionFor(instance);
    return definition.features.map((feature) => ({
      instance,
      definition,
      feature,
      ...(feature.position ? { position: feature.position } : {}),
    }));
  }
  if (
    instance.location.kind !== "always" ||
    instance.composition.top.definitionId ===
      instance.composition.bottom.definitionId
  ) {
    throw new CardActionError("invalid-selection");
  }
  return (["top", "bottom"] as const).map((position) => {
    const resolved = positionedAncestryFeature(
      instance.composition[position],
      position,
    );
    return { instance, ...resolved, position };
  });
}

/**
 * Features currently in effect. A Shapeshifter in an assumed form has exactly
 * one: the confirmed feature of the assumed Ancestry. In original form
 * (`shapeshifterFeature: null`) the recorded Ancestry resolves normally.
 */
export function resolveEffectiveCardFeatures(
  instance: CharacterCardInstance,
): EffectiveCardFeature[] {
  const selected = instance.shapeshifterFeature;
  if (!selected) return resolveOriginalCardFeatures(instance);
  const definition = getCardDefinition(selected.definitionId);
  const feature = definition?.features.find((candidate) => candidate.id === selected.featureId);
  if (definition?.family !== "ancestry" || !feature) {
    throw new CardActionError("card-not-found");
  }
  return [{ instance, definition, feature, ...(feature.position ? { position: feature.position } : {}) }];
}

/**
 * Features whose player-owned state the instance stores: the effective ones
 * plus, while a Shapeshifter form is assumed, the suspended original features,
 * whose marks are kept inert until the original form resumes.
 */
export function resolveStatefulCardFeatures(
  instance: CharacterCardInstance,
): EffectiveCardFeature[] {
  const effective = resolveEffectiveCardFeatures(instance);
  if (!instance.shapeshifterFeature) return effective;
  const effectiveIds = new Set(effective.map(({ feature }) => feature.id));
  return [
    ...resolveOriginalCardFeatures(instance).filter(
      ({ feature }) => !effectiveIds.has(feature.id),
    ),
    ...effective,
  ];
}

export function effectiveDefinitionIds(
  instance: CharacterCardInstance,
): string[] {
  return isMixedAncestryInstance(instance)
    ? [
        instance.composition.top.definitionId,
        instance.composition.bottom.definitionId,
      ]
    : [instance.definitionId];
}

export function definitionFor(instance: CharacterCardInstance): CardDefinition {
  const definition = getCardDefinition(instance.definitionId);
  if (!definition) throw new CardActionError("card-not-found");
  return definition;
}

export function domainDefinitionFor(
  instance: CharacterCardInstance,
): DomainCardDefinition {
  const definition = definitionFor(instance);
  if (definition.family !== "domain") {
    throw new CardActionError("invalid-card-location");
  }
  return definition;
}

export function countsTowardLoadoutLimit(instance: CharacterCardInstance): boolean {
  return domainDefinitionFor(instance).loadoutPolicy.countsTowardLimit;
}

export function canEnterVault(instance: CharacterCardInstance): boolean {
  return domainDefinitionFor(instance).loadoutPolicy.vaultable;
}

export function assertLocationMatchesDefinition(
  definition: CardDefinition,
  location: CharacterCardLocation,
): void {
  const valid =
    definition.family === "domain"
      ? location.kind === "domain"
      : location.kind === "always";
  if (!valid) throw new CardActionError("invalid-card-location");
}

export function initialStateValue(state: CardStateDefinition): CharacterCardStateValue {
  switch (state.kind) {
    case "counter":
    case "tokens":
      return {
        kind: state.kind,
        value:
          state.initial?.kind === "constant" ? state.initial.value : 0,
      };
    case "storedResults":
      return { kind: "storedResults", values: [] };
    case "dicePool":
      return { kind: "dicePool", remaining: 0 };
    case "stepDie":
      return { kind: "stepDie", face: state.initialFace };
    case "toggle":
      return { kind: "toggle", value: state.default };
    case "mode":
      return { kind: "mode", value: state.default };
    case "selectedValue":
      return { kind: "selectedValue", value: state.default };
    case "beastform":
      return { kind: "beastform", selection: state.default };
    case "usage":
      return { kind: "usage", used: 0 };
    case "textNote":
      return { kind: "textNote", value: state.default };
    case "multiSelect":
      return { kind: "multiSelect", values: [] };
    case "experienceBonus":
      return { kind: "experienceBonus", experienceIds: [] };
  }
}

export function createCharacterCardInstance(input: {
  id: string;
  definitionId: string;
  location: CharacterCardLocation;
}): CharacterCardInstance {
  const definition = getCardDefinition(input.definitionId);
  if (!definition) throw new CardActionError("card-not-found");
  assertLocationMatchesDefinition(definition, input.location);
  if (
    definition.family === "domain" &&
    input.location.kind === "domain" &&
    input.location.zone === "vault" &&
    !definition.loadoutPolicy.vaultable
  ) {
    throw new CardActionError("invalid-card-location");
  }
  if (
    definition.family === "domain" &&
    definition.loadoutPolicy.vaultPermanent === true &&
    (input.location.kind !== "domain" || input.location.zone !== "vault")
  ) {
    throw new CardActionError("invalid-card-location");
  }

  const states = Object.fromEntries(
    definition.features.flatMap((feature) =>
      feature.states.map((state) => [
        cardStateKey(feature.id, state.id),
        initialStateValue(state),
      ]),
    ),
  );
  return { ...input, states };
}

export function createMixedAncestryCardInstance(input: {
  id: string;
  name?: string;
  topDefinitionId: string;
  bottomDefinitionId: string;
}): CharacterCardInstance {
  if (input.topDefinitionId === input.bottomDefinitionId) {
    throw new CardActionError("invalid-selection");
  }
  const top = getCardDefinition(input.topDefinitionId);
  const bottom = getCardDefinition(input.bottomDefinitionId);
  const topFeature = top?.features.find((feature) => feature.position === "top");
  const bottomFeature = bottom?.features.find(
    (feature) => feature.position === "bottom",
  );
  if (
    top?.family !== "ancestry" ||
    bottom?.family !== "ancestry" ||
    !topFeature ||
    !bottomFeature
  ) {
    throw new CardActionError("invalid-selection");
  }
  const composition: MixedAncestryComposition = {
    kind: "mixedAncestry",
    name: (input.name ?? "").trim().slice(0, 80),
    top: { definitionId: top.id, featureId: topFeature.id },
    bottom: { definitionId: bottom.id, featureId: bottomFeature.id },
  };
  const instance: CharacterCardInstance = {
    id: input.id,
    definitionId: top.id,
    composition,
    location: { kind: "always" },
    states: {},
  };
  return reconcileCharacterCardInstanceState(instance);
}

export function reconcileCharacterCardInstanceState(
  instance: CharacterCardInstance,
  previous?: CharacterCardInstance,
): CharacterCardInstance {
  const expected = resolveStatefulCardFeatures(instance).flatMap(
    ({ feature }) =>
      feature.states.map((state) => ({
        key: cardStateKey(feature.id, state.id),
        state,
      })),
  );
  return {
    ...instance,
    states: Object.fromEntries(
      expected.map(({ key, state }) => [
        key,
        previous?.states[key] ?? instance.states[key] ?? initialStateValue(state),
      ]),
    ),
  };
}

export function isCardInstanceActive(instance: CharacterCardInstance): boolean {
  return (
    instance.location.kind === "always" ||
    instance.location.zone === "loadout"
  );
}

export function isCardPresentedAsOwnedFeature(
  instance: CharacterCardInstance,
): boolean {
  const definition = definitionFor(instance);
  return (
    isCardInstanceActive(instance) &&
    definition.family === "domain" &&
    definition.loadoutPolicy.presentation === "features"
  );
}

export function getActiveCardInstances(
  cards: readonly CharacterCardInstance[],
): CharacterCardInstance[] {
  return cards.filter(isCardInstanceActive);
}

export function resolveAvailableSpellcastTraits(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): PlayerTraitKey[] {
  const traits = cards.flatMap((instance) => {
    if (!isCardInstanceActive(instance)) return [];
    const definition = definitionFor(instance);
    return definition.family === "subclass" &&
      definition.tier === "foundation" &&
      definition.spellcastTrait
      ? [definition.spellcastTrait]
      : [];
  });
  traits.push(...character.spellcastTraits);
  return [...new Set(traits)];
}

/**
 * The character has a Foundation, so whether it has a Spellcast trait is
 * settled: none of its Foundations names one. Without a Foundation the trait
 * is still a pending choice of the build.
 */
export function hasFoundationCard(
  cards: readonly CharacterCardInstance[],
): boolean {
  return cards.some((instance) => {
    if (!isCardInstanceActive(instance)) return false;
    const definition = definitionFor(instance);
    return definition.family === "subclass" && definition.tier === "foundation";
  });
}

export function countDomainCardsInLoadout(
  cards: readonly CharacterCardInstance[],
  domain?: PlayerDomain,
): number {
  return cards.filter((instance) => {
    if (
      instance.location.kind !== "domain" ||
      instance.location.zone !== "loadout"
    ) {
      return false;
    }
    const definition = definitionFor(instance);
    return (
      definition.family === "domain" &&
      (domain === undefined || definition.domain === domain)
    );
  }).length;
}

export function countOwnedDomainCards(
  cards: readonly CharacterCardInstance[],
  domain?: PlayerDomain,
): number {
  const ownedDefinitions = new Set<string>();
  for (const instance of cards) {
    if (instance.location.kind !== "domain") continue;
    const definition = definitionFor(instance);
    if (
      definition.family === "domain" &&
      (domain === undefined || definition.domain === domain)
    ) {
      ownedDefinitions.add(definition.id);
    }
  }
  return ownedDefinitions.size;
}

export function countDomainCardsTowardLoadoutLimit(
  cards: readonly CharacterCardInstance[],
): number {
  return cards.filter(
    (instance) =>
      instance.location.kind === "domain" &&
      instance.location.zone === "loadout" &&
      countsTowardLoadoutLimit(instance),
  ).length;
}


export function assertValidCharacterCardCollection(
  cards: readonly CharacterCardInstance[],
): void {
  const ids = new Set<string>();
  for (const instance of cards) {
    if (ids.has(instance.id)) throw new CardActionError("invalid-selection");
    ids.add(instance.id);
    const definition = definitionFor(instance);
    if (isMixedAncestryInstance(instance)) {
      resolveEffectiveCardFeatures(instance);
      if (instance.location.kind !== "always") {
        throw new CardActionError("invalid-card-location");
      }
    }
    assertLocationMatchesDefinition(definition, instance.location);
    if (
      definition.family === "domain" &&
      definition.loadoutPolicy.vaultPermanent === true &&
      (instance.location.kind !== "domain" || instance.location.zone !== "vault")
    ) {
      throw new CardActionError("invalid-card-location");
    }
    if (
      instance.location.kind === "domain" &&
      instance.location.zone === "vault" &&
      !canEnterVault(instance)
    ) {
      throw new CardActionError("invalid-card-location");
    }
  }
  if (countDomainCardsTowardLoadoutLimit(cards) > MAX_DOMAIN_LOADOUT_SIZE) {
    throw new CardActionError("loadout-limit");
  }
}
