import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import ancestries from "@/resources/cards/definitions/ancestries.json";
import classes from "@/resources/cards/definitions/classes.json";
import communities from "@/resources/cards/definitions/communities.json";
import subclasses from "@/resources/cards/definitions/subclasses.json";
import { BEASTFORM_DEFINITIONS } from "@/lib/beastform-catalog";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import type {
  CardCondition,
  CardFeatureDefinition,
  NumericExpression,
} from "@/lib/card-types";
import {
  RANGER_COMPANION_SOURCE_REF,
  RANGER_COMPANION_TRAINING,
  RANGER_COMPANION_TRAINING_IDS,
} from "@/lib/ranger-companion";
import {
  ANCESTRY_FEATURE_AUDIT,
  CLASS_FEATURE_AUDIT,
  COMMUNITY_FEATURE_AUDIT,
  assertClassFeatureAudit,
  assertFamilyFeatureAudit,
} from "@/scripts/card-catalog/audits.mjs";
import {
  MASTERY_FEATURE_AUDIT,
  SPECIALIZATION_FEATURE_AUDIT,
  assertSubclassTierAudit,
} from "@/scripts/card-catalog/curation/subclasses.mjs";

const sorted = (values: Iterable<string>) => [...values].sort();

const cardGroups = [
  { key: "ancestries", definitions: ancestries.cards },
  { key: "classes", definitions: classes.cards },
  { key: "communities", definitions: communities.cards },
  { key: "subclasses", definitions: subclasses.cards },
];

const expectedBlocks = {
  ancestry: { cards: 18, features: 36 },
  class: { cards: 9, features: 24 },
  community: { cards: 9, features: 9 },
  transformation: { cards: 6, features: 12 },
  foundation: { cards: 18, features: 27 },
  specialization: { cards: 18, features: 24 },
  mastery: { cards: 18, features: 24 },
  Arcana: { cards: 21, features: 21 },
  Blade: { cards: 21, features: 21 },
  Bone: { cards: 21, features: 21 },
  Codex: { cards: 21, features: 41 },
  Grace: { cards: 21, features: 21 },
  Midnight: { cards: 21, features: 21 },
  Sage: { cards: 21, features: 21 },
  Splendor: { cards: 21, features: 21 },
  Valor: { cards: 21, features: 21 },
  beastform: { cards: 24, features: 44 },
  "ranger-companion": { cards: 1, features: 8 },
} as const;

const FOUNDATION_FEATURE_AUDIT = {
  "subclass.bard.troubadour.foundation": {
    "gifted-performer": "partial",
  },
  "subclass.bard.wordsmith.foundation": {
    "rousing-speech": "partial",
    "heart-of-a-poet": "partial",
  },
  "subclass.druid.warden-of-the-elements.foundation": {
    "elemental-incarnation": "partial",
  },
  "subclass.druid.warden-of-renewal.foundation": {
    "clarity-of-nature": "partial",
    regeneration: "partial",
  },
  "subclass.guardian.stalwart.foundation": {
    unwavering: "structured",
    "iron-will": "partial",
  },
  "subclass.guardian.vengeance.foundation": {
    "at-ease": "structured",
    revenge: "partial",
  },
  "subclass.ranger.beastbound.foundation": { companion: "partial" },
  "subclass.ranger.wayfinder.foundation": {
    "ruthless-predator": "partial",
    "path-forward": "manual",
  },
  "subclass.rogue.nightwalker.foundation": {
    "shadow-stepper": "partial",
  },
  "subclass.rogue.syndicate.foundation": {
    "well-connected": "manual",
  },
  "subclass.seraph.divine-wielder.foundation": {
    "spirit-weapon": "partial",
    "sparing-touch": "partial",
  },
  "subclass.seraph.winged-sentinel.foundation": {
    "wings-of-light": "partial",
  },
  "subclass.sorcerer.elemental-origin.foundation": {
    elementalist: "partial",
  },
  "subclass.sorcerer.primal-origin.foundation": {
    "manipulate-magic": "partial",
  },
  "subclass.warrior.call-of-the-brave.foundation": {
    courage: "structured",
    "battle-ritual": "structured",
  },
  "subclass.warrior.call-of-the-slayer.foundation": {
    slayer: "partial",
  },
  "subclass.wizard.school-of-knowledge.foundation": {
    prepared: "partial",
    adept: "structured",
  },
  "subclass.wizard.school-of-war.foundation": {
    battlemage: "structured",
    "face-your-fear": "manual",
  },
} as const;

const regressionMatrix = {
  mechanicKinds: {
    expected: [
      "attackRange",
      "cardMove",
      "cardSwap",
      "damageImmunity",
      "damageProficiencyModifier",
      "experienceRoll",
      "external",
      "recallCostReduction",
      "resource",
      "resourceRestriction",
      "roll",
      "rollEdge",
      "rollModifier",
      "rollTransform",
      "selectedCardMove",
      "statModifier",
      "state",
      "triggerMutation",
      "usageLimitBonus",
      "weaponDamageBonus",
    ],
    tests: [
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-features.test.ts",
      "lib/card-runtime-state.test.ts",
      "lib/roll-edges.test.ts",
      "lib/subclass-advanced.test.ts",
    ],
  },
  stateKinds: {
    expected: [
      "beastform",
      "counter",
      "dicePool",
      "experienceBonus",
      "mode",
      "multiSelect",
      "selectedValue",
      "stepDie",
      "storedResults",
      "textNote",
      "toggle",
      "tokens",
      "usage",
    ],
    tests: [
      "lib/card-runtime-features.test.ts",
      "lib/player-character-record.test.ts",
      "components/character-cards-interactions.test.tsx",
      "lib/card-experience-bonus.test.ts",
    ],
  },
  stateOperations: {
    // "advance" is a player correction on a step die, not a catalog
    // operation: no card declares it since Unstoppable kept one action.
    expected: [
      "clear",
      "decrement",
      "increment",
      "roll",
      "set",
      "spend",
    ],
    tests: [
      "lib/card-runtime-features.test.ts",
      "lib/card-runtime-state.test.ts",
    ],
  },
  lifecycleEvents: {
    expected: [
      "longRest",
      "rest",
      "sceneEnd",
      "sessionEnd",
      "sessionStart",
    ],
    tests: [
      "lib/card-runtime-lifecycle.test.ts",
      "lib/card-runtime-features.test.ts",
    ],
  },
  rollPurposes: {
    expected: [
      "attack",
      "damage",
      "duality",
      "feature",
      "spellcast",
      "trait",
    ],
    tests: [
      "lib/card-roll-bridge.test.ts",
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-features.test.ts",
      "components/character-cards-panel.actions.test.tsx",
    ],
  },
  actionTriggers: {
    expected: [
      "attack:failed",
      "attack:succeeded",
      "damage:completed:incoming",
      "damage:pending:incoming",
      "damage:pending:outgoing",
      "dualityRoll:resolved",
      "incomingAttack:succeeded",
      "manual",
      "resourceChange:pending",
      "roll:resolved",
      "roll:unresolved",
      "traitRoll:before",
    ],
    tests: [
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-features.test.ts",
      "lib/subclass-advanced.test.ts",
    ],
  },
  conditionKinds: {
    expected: [
      "all",
      "armorEquipped",
      "armorUnequipped",
      "characterCondition",
      "cardMode",
      "cardModeChosen",
      "characterResource",
      "damageMarks",
      "dualityDieMatchesState",
      "dualityOutcome",
      "equipped",
      "loadoutDomainCount",
      "mode",
      "resourceAtCapacity",
      "rollOutcome",
      "selectionIncludes",
      "toggle",
      "triggerDamageType",
      "triggerRange",
    ],
    tests: [
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-derived.test.ts",
      "lib/card-runtime-features.test.ts",
      "lib/card-runtime-state.test.ts",
    ],
  },
  expressionKinds: {
    expected: ["constant", "reference", "sum", "table"],
    tests: [
      "lib/card-runtime-derived.test.ts",
      "lib/card-runtime-features.test.ts",
      "lib/card-runtime-state.test.ts",
    ],
  },
  expressionReferences: {
    expected: [
      "actionInput",
      "level",
      "ownedDomainCount",
      "proficiency",
      "resource",
      "selectedCardLevel",
      "spellcastTrait",
      "tracker",
      "trait",
    ],
    tests: [
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-features.test.ts",
      "lib/card-runtime-state.test.ts",
      "lib/subclass-advanced.test.ts",
    ],
  },
  actionCapabilities: {
    expected: [
      "alternatives",
      "inputs",
      "selections",
      "usage",
    ],
    tests: [
      "lib/card-runtime-actions.test.ts",
      "lib/card-runtime-features.test.ts",
      "components/character-cards-interactions.test.tsx",
    ],
  },
  placementPolicies: {
    expected: [
      "counts:false|vaultable:false|permanent:false|features",
      "counts:true|vaultable:true|permanent:false|default",
      "counts:true|vaultable:true|permanent:true|default",
    ],
    tests: [
      "lib/card-runtime-collection.test.ts",
      "lib/card-runtime-features.test.ts",
      "components/character-cards-panel.collections.test.tsx",
    ],
  },
} as const;

type ContractKey = keyof typeof regressionMatrix;

function visitExpression(
  expression: NumericExpression | number | undefined,
  kinds: Set<string>,
  references: Set<string>,
) {
  if (
    expression === undefined ||
    typeof expression === "number" ||
    typeof expression.kind !== "string"
  ) {
    return;
  }
  kinds.add(expression.kind);
  if (expression.kind === "reference") references.add(expression.source);
  if (expression.kind === "sum") {
    for (const term of expression.terms) {
      visitExpression(term, kinds, references);
    }
  }
}

function visitCondition(condition: CardCondition | undefined, kinds: Set<string>) {
  if (!condition) return;
  kinds.add(condition.kind);
  if (condition.kind === "all") {
    for (const nested of condition.conditions) visitCondition(nested, kinds);
  }
}

function emittedContracts(): Record<ContractKey, string[]> {
  const contracts: Record<ContractKey, Set<string>> = Object.fromEntries(
    Object.keys(regressionMatrix).map((key) => [key, new Set<string>()]),
  ) as Record<ContractKey, Set<string>>;
  const visitFeature = (feature: CardFeatureDefinition) => {
    visitCondition(feature.activation, contracts.conditionKinds);
    for (const state of feature.states) {
      contracts.stateKinds.add(state.kind);
      if ("initial" in state) {
        visitExpression(state.initial, contracts.expressionKinds, contracts.expressionReferences);
      }
      if ("maximum" in state) {
        visitExpression(state.maximum, contracts.expressionKinds, contracts.expressionReferences);
      }
      if ("capacity" in state) {
        visitExpression(state.capacity, contracts.expressionKinds, contracts.expressionReferences);
      }
      if (state.kind === "usage") {
        visitExpression(state.limit, contracts.expressionKinds, contracts.expressionReferences);
      }
      for (const transition of state.transitions ?? []) {
        contracts.lifecycleEvents.add(transition.event);
        contracts.stateOperations.add(transition.operation);
        if (transition.operation === "set") {
          visitExpression(transition.value, contracts.expressionKinds, contracts.expressionReferences);
        } else if (transition.operation === "roll") {
          visitExpression(transition.dice.count, contracts.expressionKinds, contracts.expressionReferences);
          visitExpression(transition.dice.modifier, contracts.expressionKinds, contracts.expressionReferences);
        }
      }
    }
    for (const mechanic of feature.mechanics) {
      contracts.mechanicKinds.add(mechanic.kind);
      visitCondition(mechanic.condition, contracts.conditionKinds);
      if ("operation" in mechanic && mechanic.kind === "state") {
        contracts.stateOperations.add(mechanic.operation);
      }
      if ("rollType" in mechanic) contracts.rollPurposes.add(mechanic.rollType);
      if ("amount" in mechanic) {
        visitExpression(mechanic.amount, contracts.expressionKinds, contracts.expressionReferences);
      }
      if ("value" in mechanic && typeof mechanic.value === "object") {
        visitExpression(mechanic.value, contracts.expressionKinds, contracts.expressionReferences);
      }
      if (mechanic.kind === "roll" && mechanic.dice) {
        visitExpression(mechanic.dice.count, contracts.expressionKinds, contracts.expressionReferences);
        visitExpression(mechanic.dice.modifier, contracts.expressionKinds, contracts.expressionReferences);
      }
    }
    for (const action of feature.actions) {
      const trigger = action.trigger;
      contracts.actionTriggers.add(
        `${trigger.kind}${"timing" in trigger ? `:${trigger.timing}` : ""}${
          "direction" in trigger ? `:${trigger.direction}` : ""
        }`,
      );
      visitCondition(action.condition, contracts.conditionKinds);
      if (action.alternatives?.length) contracts.actionCapabilities.add("alternatives");
      if (action.completedRollSourceActionId) contracts.actionCapabilities.add("completedRollSource");
      if (action.inputs?.length) contracts.actionCapabilities.add("inputs");
      if (action.selections.length) contracts.actionCapabilities.add("selections");
      if (action.usageStateId) contracts.actionCapabilities.add("usage");
      for (const input of action.inputs ?? []) {
        visitExpression(input.minimum, contracts.expressionKinds, contracts.expressionReferences);
        visitExpression(input.maximum, contracts.expressionKinds, contracts.expressionReferences);
      }
      for (const alternative of action.alternatives ?? []) {
        visitCondition(alternative.condition, contracts.conditionKinds);
      }
    }
  };

  for (const card of CARD_DEFINITIONS) {
    if (card.family === "domain") {
      const policy = card.loadoutPolicy;
      contracts.placementPolicies.add(
        `counts:${policy.countsTowardLimit}|vaultable:${policy.vaultable}|permanent:${
          policy.vaultPermanent ?? false
        }|${policy.presentation ?? "default"}`,
      );
    }
    for (const feature of card.features) visitFeature(feature);
  }

  return Object.fromEntries(
    Object.entries(contracts).map(([key, values]) => [key, sorted(values)]),
  ) as Record<ContractKey, string[]>;
}

describe("card mechanics regression matrix", () => {
  it("covers every curated block with canonical provenance and rationale", () => {
    const actualBlocks: Record<string, { cards: number; features: number }> = {};
    for (const family of ["ancestry", "class", "community", "transformation"] as const) {
      const cards = CARD_DEFINITIONS.filter((card) => card.family === family);
      actualBlocks[family] = {
        cards: cards.length,
        features: cards.flatMap((card) => card.features).length,
      };
    }
    for (const tier of ["foundation", "specialization", "mastery"] as const) {
      const cards = CARD_DEFINITIONS.filter(
        (card) => card.family === "subclass" && card.tier === tier,
      );
      actualBlocks[tier] = {
        cards: cards.length,
        features: cards.flatMap((card) => card.features).length,
      };
    }
    for (const domain of [
      "Arcana",
      "Blade",
      "Bone",
      "Codex",
      "Grace",
      "Midnight",
      "Sage",
      "Splendor",
      "Valor",
    ] as const) {
      const cards = CARD_DEFINITIONS.filter(
        (card) => card.family === "domain" && card.domain === domain,
      );
      actualBlocks[domain] = {
        cards: cards.length,
        features: cards.flatMap((card) => card.features).length,
      };
    }
    actualBlocks.beastform = {
      cards: BEASTFORM_DEFINITIONS.length,
      features: BEASTFORM_DEFINITIONS.flatMap((form) => form.features).length,
    };
    actualBlocks["ranger-companion"] = {
      cards: 1,
      features: RANGER_COMPANION_TRAINING_IDS.length,
    };
    expect(actualBlocks).toEqual(expectedBlocks);

    for (const card of CARD_DEFINITIONS) {
      expect(
        card.sourceRef.document.startsWith("https://")
          ? new URL(card.sourceRef.document).hostname === "www.daggerheart.com"
          : existsSync(resolve(process.cwd(), card.sourceRef.document)),
      ).toBe(true);
      expect(card.sourceRef.heading.trim()).not.toBe("");
      for (const feature of card.features) {
        if (feature.mechanicalCoverage === "manual") {
          expect(feature.manualReason?.trim()).not.toBe("");
        }
      }
    }
    for (const form of BEASTFORM_DEFINITIONS) {
      expect(existsSync(resolve(process.cwd(), form.sourceRef.document))).toBe(true);
      expect(form.sourceRef.heading.trim()).not.toBe("");
      for (const feature of form.features) {
        if (feature.mechanicalCoverage === "manual") {
          expect(feature.manualReason?.trim()).not.toBe("");
        }
      }
    }
    for (const training of Object.values(RANGER_COMPANION_TRAINING)) {
      expect(training.sourceRef).toEqual(RANGER_COMPANION_SOURCE_REF);
      expect(existsSync(resolve(process.cwd(), training.sourceRef.document))).toBe(true);
    }
  });

  it("keeps family and subclass audits exact and rejects missing features", () => {
    expect(() => assertClassFeatureAudit(cardGroups)).not.toThrow();
    expect(() =>
      assertFamilyFeatureAudit(
        cardGroups,
        "ancestries",
        ANCESTRY_FEATURE_AUDIT,
        "Ancestry",
      ),
    ).not.toThrow();
    expect(() =>
      assertFamilyFeatureAudit(
        cardGroups,
        "communities",
        COMMUNITY_FEATURE_AUDIT,
        "Community",
      ),
    ).not.toThrow();
    expect(() =>
      assertSubclassTierAudit(
        cardGroups,
        "foundation",
        FOUNDATION_FEATURE_AUDIT,
      ),
    ).not.toThrow();
    expect(() =>
      assertSubclassTierAudit(
        cardGroups,
        "specialization",
        SPECIALIZATION_FEATURE_AUDIT,
      ),
    ).not.toThrow();
    expect(() =>
      assertSubclassTierAudit(cardGroups, "mastery", MASTERY_FEATURE_AUDIT),
    ).not.toThrow();

    const missingClass = structuredClone(cardGroups);
    missingClass
      .find((group) => group.key === "classes")!
      .definitions[0].features.pop();
    expect(() => assertClassFeatureAudit(missingClass)).toThrow(
      /Class feature audit does not match/,
    );

    const missingAncestry = structuredClone(cardGroups);
    missingAncestry
      .find((group) => group.key === "ancestries")!
      .definitions[0].features.pop();
    expect(() =>
      assertFamilyFeatureAudit(
        missingAncestry,
        "ancestries",
        ANCESTRY_FEATURE_AUDIT,
        "Ancestry",
      ),
    ).toThrow(/Ancestry feature audit does not match/);

    const missingSpecialization = structuredClone(cardGroups);
    const specialization = missingSpecialization
      .find((group) => group.key === "subclasses")!
      .definitions.find(
        (card) => "tier" in card && card.tier === "specialization",
      )!;
    specialization.features.pop();
    expect(() =>
      assertSubclassTierAudit(
        missingSpecialization,
        "specialization",
        SPECIALIZATION_FEATURE_AUDIT,
      ),
    ).toThrow(/specialization feature audit does not match/);

    expect(Object.keys(CLASS_FEATURE_AUDIT)).toHaveLength(9);
  });

  it("fails whenever the catalog emits an unaudited shared contract", () => {
    const emitted = emittedContracts();
    for (const [contract, coverage] of Object.entries(regressionMatrix) as Array<
      [ContractKey, (typeof regressionMatrix)[ContractKey]]
    >) {
      expect(emitted[contract], contract).toEqual([...coverage.expected].sort());
      expect(coverage.tests.length, `${contract} test mapping`).toBeGreaterThan(0);
      for (const testFile of coverage.tests) {
        expect(existsSync(resolve(process.cwd(), testFile)), testFile).toBe(true);
      }
    }
  });
});
