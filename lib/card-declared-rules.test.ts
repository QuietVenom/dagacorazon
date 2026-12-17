import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS, getCardContent, swapsAncestryFeature } from "@/lib/card-catalog";
import {
  createCharacterCardInstance,
  deriveRecallCostReductions,
  resolveAttackRange,
} from "@/lib/card-runtime";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";

/**
 * Rules that used to be a branch by card name and are now read from what the
 * card declares, so a new or extra card gets them by declaring the same.
 */
describe("card rules read from declarations", () => {
  const character = createTestPlayerCharacter();
  const always = (definitionId: string) =>
    createCharacterCardInstance({ id: definitionId, definitionId, location: { kind: "always" } });

  it("extends an attack's range from a declared attackRange mechanic", () => {
    const giant = always("ancestry.giant");
    expect(resolveAttackRange(character, [giant], "Melee")).toBe("Very Close");
    // Only the declared range moves; with no such card nothing does.
    expect(resolveAttackRange(character, [giant], "Far")).toBe("Far");
    expect(resolveAttackRange(character, [], "Melee")).toBe("Melee");
  });

  it("offers a Recall Cost reduction from a declared mechanic while its use is left", () => {
    const school = always("subclass.wizard.school-of-knowledge.specialization");
    const [reduction] = deriveRecallCostReductions(character, [school]);
    expect(reduction).toMatchObject({ instanceId: school.id, remaining: 1 });
    expect(reduction.amount).toBeGreaterThan(0);

    const spent = {
      ...school,
      states: { ...school.states, [reduction.stateKey]: { kind: "usage" as const, used: 1 } },
    };
    expect(deriveRecallCostReductions(character, [spent])[0].remaining).toBe(0);
    expect(deriveRecallCostReductions(character, [always("class.wizard")])).toEqual([]);
  });

  it("knows which cards swap an ancestry feature and which trackers warn when empty", () => {
    const swapping = CARD_DEFINITIONS.filter((card) => swapsAncestryFeature(card.id)).map(
      (card) => card.id,
    );
    expect(swapping).toEqual(["transformation.shapeshifter"]);
    expect(swapsAncestryFeature("ancestry.human")).toBe(false);
    expect(swapsAncestryFeature(null)).toBe(false);

    const warning = CARD_DEFINITIONS.flatMap((card) =>
      card.features.flatMap((feature) =>
        feature.states
          .filter((state) => "whenEmpty" in state && state.whenEmpty === "rollDisadvantage")
          .map((state) => `${card.id}/${feature.id}/${state.id}`),
      ),
    );
    expect(warning).toEqual(["transformation.vampire/feed/feed-tokens"]);
  });

  it("keeps those cards out of the code: no runtime or component names them", () => {
    const named = [
      "ancestry.giant",
      "transformation.vampire",
      "transformation.shapeshifter",
      "warden-of-the-elements",
      "school-of-knowledge",
    ];
    const sources = (directory: string): string[] =>
      readdirSync(directory).flatMap((entry) => {
        const file = path.join(directory, entry);
        if (statSync(file).isDirectory()) {
          return entry === "test-support" || entry === "test" ? [] : sources(file);
        }
        return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [file] : [];
      });
    const offenders = [...sources("lib"), ...sources("components")].flatMap((file) => {
      const source = readFileSync(file, "utf8");
      return named.filter((name) => source.includes(name)).map((name) => `${file}: ${name}`);
    });
    expect(offenders).toEqual([]);
  });
});

describe("a card feature that works as a weapon", () => {
  // Read from the card's own text: the rolls are the one source of an attack.
  const dealsWithProficiency = /\bd\d+(?:\+\d+)?\b[^.]*\bdamage using your Proficiency/i;
  const featuresThatAttack = () =>
    CARD_DEFINITIONS.flatMap((card) => {
      const content = getCardContent(card.id, "en")?.content;
      return card.features
        .filter((feature) =>
          dealsWithProficiency.test(
            content?.features.find((candidate) => candidate.id === feature.id)?.rulesText ?? "",
          ),
        )
        .map((feature) => ({ key: `${card.id}#${feature.id}`, feature }));
    });

  it("declares its damage as a Damage Roll of the card", () => {
    const found = featuresThatAttack();
    expect(found.length).toBeGreaterThan(5);
    const missing = found
      .filter(({ feature }) =>
        !feature.mechanics.some(
          (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
        ),
      )
      .map(({ key }) => key);
    expect(missing).toEqual([]);
  });

  it("offers the roll that attacks beside the damage", () => {
    const missing = featuresThatAttack()
      .filter(({ feature }) =>
        !feature.mechanics.some(
          (mechanic) =>
            mechanic.kind === "roll" &&
            (mechanic.rollType === "attack" || mechanic.rollType === "spellcast"),
        ),
      )
      .map(({ key }) => key);
    expect(missing).toEqual([]);
  });
});

describe("a rule that deals the dice it rolls as its own damage", () => {
  it("declares that damage as a Damage Roll of the card", () => {
    const missing: string[] = [];
    for (const card of CARD_DEFINITIONS) {
      const content = getCardContent(card.id, "en")?.content;
      for (const feature of card.features) {
        const text = content?.features.find((candidate) => candidate.id === feature.id)?.rulesText ?? "";
        const rolls = feature.mechanics.some(
          (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
        );
        if (/deal that much (physical |magic )?damage/i.test(text) && !rolls) missing.push(`${card.id}#${feature.id}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("dice a rule adds to another roll", () => {
  // "add a d6 to your damage roll", "an extra 2d6 damage": the player rolls
  // them and adds them to a roll that already took its bonuses, so they are a
  // Feature Roll. Declared as a Damage Roll they would take the bonuses twice.
  const addsDice =
    /\b(?:add|adds|gain|gains)\b[^.]*?\d*d\d+\b[^.]*?\bto (?:your|their|the|that) damage roll|\ban extra \d*d\d+\b[^.]*?\bdamage\b/gi;
  /** True when the only dice the text names are dice added to another roll. */
  const onlyAddsDice = (text: string) =>
    text.search(addsDice) !== -1 && !/\d*d\d+\b/i.test(text.replace(addsDice, ""));

  it("is never declared as a Damage Roll", () => {
    const offenders: string[] = [];
    for (const card of CARD_DEFINITIONS) {
      const content = getCardContent(card.id, "en")?.content;
      for (const feature of card.features) {
        const text = content?.features.find((candidate) => candidate.id === feature.id)?.rulesText ?? "";
        const damage = feature.mechanics.some(
          (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
        );
        // A spell that deals its own damage and also adds dice keeps its
        // Damage Roll (Rain of Blades, Cinder Grasp).
        if (onlyAddsDice(text) && damage) offenders.push(`${card.id}#${feature.id}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("reads the three reviewed cards, and not a spell with damage of its own", () => {
    const text = (id: string) => getCardContent(id, "en")?.content.features[0].rulesText ?? "";
    for (const id of ["chokehold", "spellcharge", "twilight-toll"]) {
      expect(onlyAddsDice(text(`domain.midnight.${id}`)), id).toBe(true);
    }
    expect(onlyAddsDice(text("domain.midnight.rain-of-blades"))).toBe(false);
    expect(onlyAddsDice(text("domain.arcana.cinder-grasp"))).toBe(false);
  });
});

describe("card text", () => {
  it("carries no link to a heading of the source document", () => {
    const dir = path.join(process.cwd(), "resources/cards/content");
    const offenders = readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".json"))
      .filter((file) => /\]\(#/.test(readFileSync(path.join(dir, file), "utf8")));
    expect(offenders).toEqual([]);
  });
});

describe("a card whose text gives advantage or disadvantage", () => {
  // The reviewed list (`dice-advantage-disadvantage`): a state the Sheet holds
  // prepares the roll, or the card's own button sets it. Every other text is
  // the player's choice in the dice interface, or a roll someone else makes.
  const prepared = [
    "ancestry.galapa#retract",
    "ancestry.goblin#surefooted",
    "domain.midnight.shadowhunter#main",
    "subclass.druid.warden-of-the-elements.foundation#elemental-incarnation",
    "transformation.vampire#feed",
  ];
  const pressed = [
    "ancestry.elf#quick-reactions",
    "domain.blade.reckless#main",
    "domain.bone.boost#main",
    "domain.bone.strategic-approach#main",
    "domain.grace.deft-deceiver#main",
  ];
  const EDGE_STATS = ["rollEdge", "attackRollEdge", "agilityRollEdge", "agilityRollIgnoresDisadvantage"];
  const feature = (key: string) => {
    const [cardId, featureId] = key.split("#");
    const card = CARD_DEFINITIONS.find((candidate) => candidate.id === cardId)!;
    const text = getCardContent(cardId, "en")?.content.features.find((item) => item.id === featureId)?.rulesText ?? "";
    return { text, feature: card.features.find((item) => item.id === featureId)! };
  };

  it.each([...prepared, ...pressed])("%s still names it in its text", (key) => {
    expect(feature(key).text).toMatch(/advantage/i);
  });

  it.each(prepared)("%s declares what the roll arrives with", (key) => {
    const { feature: found } = feature(key);
    const declared =
      found.mechanics.some(
        (mechanic) => mechanic.kind === "statModifier" && EDGE_STATS.includes(mechanic.stat),
      ) ||
      found.states.some(
        (state) => "whenEmpty" in state && state.whenEmpty === "rollDisadvantage",
      );
    expect(declared).toBe(true);
  });

  it.each(pressed)("%s sets it from an action", (key) => {
    const { feature: found } = feature(key);
    const step = found.mechanics.find((mechanic) => mechanic.kind === "rollEdge");
    expect(step).toBeDefined();
    const steps = found.actions.flatMap((action) => [
      ...action.steps,
      ...(action.alternatives ?? []).flatMap((alternative) => alternative.steps),
    ]);
    expect(steps.some((item) => item.mechanicId === step!.id)).toBe(true);
  });

  it("is declared by no other card", () => {
    const declared = CARD_DEFINITIONS.flatMap((card) =>
      card.features
        .filter((item) =>
          item.mechanics.some(
            (mechanic) =>
              mechanic.kind === "rollEdge" ||
              (mechanic.kind === "statModifier" && EDGE_STATS.includes(mechanic.stat)),
          ),
        )
        .map((item) => `${card.id}#${item.id}`),
    );
    expect(declared.sort()).toEqual(
      [...prepared, ...pressed].filter((key) => key !== "transformation.vampire#feed").sort(),
    );
  });
});
