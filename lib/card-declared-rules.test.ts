import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS, swapsAncestryFeature } from "@/lib/card-catalog";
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
  it("declares its damage as a Damage Roll of the card", () => {
    const missing: string[] = [];
    for (const card of CARD_DEFINITIONS) {
      for (const feature of card.features) {
        const fixed = (feature.attackProfiles ?? []).some((profile) => profile.damage.kind === "fixed");
        const rolls = feature.mechanics.some(
          (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
        );
        if (fixed && !rolls) missing.push(`${card.id}#${feature.id}`);
      }
    }
    expect(missing).toEqual([]);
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
