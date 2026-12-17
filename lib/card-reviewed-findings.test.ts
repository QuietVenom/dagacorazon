import { describe, expect, it } from "vitest";
import { createCharacterCardInstance, executeCardAction } from "@/lib/card-runtime";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { englishFeatureLabels } from "@/lib/card-labels";
import {
  alwaysCard,
  character,
  domainCard,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";
import sageEs from "@/resources/cards/content/es/domain-sage.json";
import sagePt from "@/resources/cards/content/pt-br/domain-sage.json";
import splendorEs from "@/resources/cards/content/es/domain-splendor.json";
import splendorPt from "@/resources/cards/content/pt-br/domain-splendor.json";
import subclassesEs from "@/resources/cards/content/es/subclasses.json";
import subclassesPt from "@/resources/cards/content/pt-br/subclasses.json";

/**
 * The cases of the mechanics review the owner approved on 2026-12-16
 * (`review-card-mechanics-findings`).
 */

const SHARE = "domain.grace.share-the-burden";
const WARDEN = "subclass.druid.warden-of-renewal.foundation";
const WEREWOLF = "transformation.werewolf";

const feature = (definitionId: string, featureId: string) => {
  const found = CARD_DEFINITIONS.find((card) => card.id === definitionId)?.features.find(
    (candidate) => candidate.id === featureId,
  );
  if (!found) throw new Error(`Missing ${definitionId} ${featureId}`);
  return found;
};

type Content = { cards: { id: string; features: { id: string; labels?: Record<string, string> }[] }[] };
const labels = (content: unknown, definitionId: string, featureId: string) =>
  (content as Content).cards
    .find((card) => card.id === definitionId)
    ?.features.find((candidate) => candidate.id === featureId)?.labels ?? {};

const share = (sheet: ReturnType<typeof character>, stress: number) =>
  executeCardAction({
    character: sheet,
    cards: [domainCard(SHARE, "loadout", "share")],
    sourceInstanceId: "share",
    featureId: "main",
    actionId: "transfer-stress",
    inputs: { stress },
  });

describe("Share The Burden is bounded by free Stress slots, not by Hope", () => {
  it("takes the Stress at full Hope and gains nothing more", () => {
    const result = share(character({ hope: 6, stress: 1 }), 2);
    expect(result.character.marked.stress).toBe(3);
    expect(result.character.marked.hope).toBe(6);
    expect(result.cards[0].states["main.share-burden-use"]).toEqual({ kind: "usage", used: 1 });
  });

  it("gains only the Hope that fits", () => {
    const result = share(character({ hope: 5, stress: 0 }), 3);
    expect(result.character.marked.stress).toBe(3);
    expect(result.character.marked.hope).toBe(6);
  });

  it("refuses more Stress than the free slots", () => {
    expectCardError(() => share(character({ hope: 0, stress: 5 }), 2), "invalid-action-input");
  });
});

const clarity = (sheet: ReturnType<typeof character>, self: number) =>
  executeCardAction({
    character: sheet,
    cards: [alwaysCard(WARDEN, "warden")],
    sourceInstanceId: "warden",
    featureId: "clarity-of-nature",
    actionId: "use-clarity-of-nature",
    inputs: { self },
  });

describe("Clarity of Nature clears no more Stress on the Druid than their Instinct", () => {
  // The test character has Instinct 2.
  it("clears up to the Instinct and marks the use", () => {
    const result = clarity(character({ stress: 5 }), 2);
    expect(result.character.marked.stress).toBe(3);
    expect(result.cards[0].states["clarity-of-nature.clarity-of-nature"]).toEqual({ kind: "usage", used: 1 });
  });

  it("refuses an amount above the Instinct", () => {
    expectCardError(() => clarity(character({ stress: 5 }), 3), "invalid-action-input");
  });

  it("lets the Druid give it all to allies", () => {
    const result = clarity(character({ stress: 5 }), 0);
    expect(result.character.marked.stress).toBe(5);
  });

  it("allows nothing on a Druid with a negative Instinct", () => {
    const sheet = character({ stress: 5 });
    sheet.baseStats = { ...sheet.baseStats, instinct: -1 };
    expect(clarity(sheet, 0).character.marked.stress).toBe(5);
    expectCardError(() => clarity(sheet, 1), "invalid-action-input");
  });
});

describe("Howling Rampage offers its Damage Roll", () => {
  const rampage = (level: number, wolfForm: boolean) => {
    const sheet = character();
    sheet.baseStats = { ...sheet.baseStats, level };
    const card = createCharacterCardInstance({ id: "wolf", definitionId: WEREWOLF, location: { kind: "always" } });
    card.states["wolf-form.wolf-form-active"] = { kind: "toggle", value: wolfForm };
    return executeCardAction({
      character: sheet,
      cards: [card],
      sourceInstanceId: "wolf",
      featureId: "howling-rampage",
      actionId: "damage-roll",
    });
  };

  it.each([
    [1, 1],
    [2, 2],
    [5, 3],
    [8, 4],
  ])("rolls one d20 per tier at level %i", (level, tier) => {
    const [roll] = rampage(level, true).rollRequests;
    expect(roll).toMatchObject({ rollType: "damage", damageType: "physical" });
    expect(roll.dice).toHaveLength(tier);
    expect(roll.dice.every((die) => die.sides === 20)).toBe(true);
  });

  it("leaves Wolf Form as the player left it and does not ask for it", () => {
    const inForm = rampage(2, true);
    expect(inForm.cards[0].states["wolf-form.wolf-form-active"]).toEqual({ kind: "toggle", value: true });
    expect(inForm.character.marked).toEqual(character().marked);
    expect(rampage(2, false).rollRequests).toHaveLength(1);
  });
});

describe("reviewed controls are named for what the rule says", () => {
  it("names a creature, not an ally, in Regeneration and Wings of Light", () => {
    const regeneration = englishFeatureLabels(feature(WARDEN, "regeneration"));
    expect(Object.values(regeneration)).toContain("Regenerate Creature");
    expect(labels(subclassesEs, WARDEN, "regeneration")["action.regenerate-creature"]).toBe("Regenerar a una criatura");
    expect(labels(subclassesPt, WARDEN, "regeneration")["action.regenerate-creature"]).toBe("Regenerar uma criatura");

    const seraph = "subclass.seraph.winged-sentinel.foundation";
    expect(Object.values(englishFeatureLabels(feature(seraph, "wings-of-light")))).toContain("Carry Creature");
    expect(labels(subclassesEs, seraph, "wings-of-light")["action.carry-creature"]).toBe("Llevar a una criatura");
    expect(labels(subclassesPt, seraph, "wings-of-light")["action.carry-creature"]).toBe("Carregar uma criatura");

    for (const text of [JSON.stringify(regeneration), JSON.stringify(englishFeatureLabels(feature(seraph, "wings-of-light")))]) {
      expect(text).not.toMatch(/Ally/);
    }
  });

  it("gives Wild Surge's die a name of its own in every language", () => {
    const sage = "domain.sage.wild-surge";
    for (const found of [englishFeatureLabels(feature(sage, "main")), labels(sageEs, sage, "main"), labels(sagePt, sage, "main")]) {
      expect(found["state.wild-surge-die"]).not.toBe(found["state.wild-surge-use"]);
    }
    expect(englishFeatureLabels(feature(sage, "main"))["state.wild-surge-die"]).toBe("Wild Surge Die");
    expect(labels(sageEs, sage, "main")["state.wild-surge-die"]).toBe("Dado de Oleada salvaje");
  });

  it("names Stunning Sunlight's Damage Rolls by the Reaction's result", () => {
    const sunlight = "domain.splendor.stunning-sunlight";
    const english = englishFeatureLabels(feature(sunlight, "main"));
    expect(english["action.reaction-success-damage-roll"]).toBe("Reaction Success Damage Roll");
    expect(english["action.reaction-failure-damage-roll"]).toBe("Reaction Failure Damage Roll");
    expect(JSON.stringify(english)).not.toMatch(/Target/);
    expect(labels(splendorEs, sunlight, "main")).toMatchObject({
      "action.reaction-success-damage-roll": "Tirada de daño (reacción con éxito)",
      "action.reaction-failure-damage-roll": "Tirada de daño (reacción fallida)",
    });
    expect(labels(splendorPt, sunlight, "main")).toMatchObject({
      "action.reaction-success-damage-roll": "Rolagem de dano (reação com sucesso)",
      "action.reaction-failure-damage-roll": "Rolagem de dano (reação com falha)",
    });
    const rolls = feature(sunlight, "main").mechanics.filter((mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage");
    expect(rolls.map((roll) => roll.id)).toEqual(["reaction-success-damage-roll", "reaction-failure-damage-roll"]);
  });
});
