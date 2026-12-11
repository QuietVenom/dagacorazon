import { describe, expect, it } from "vitest";
import { getCard } from "@/lib/card-catalog";
import { fixedActionCosts, isOneStepAction } from "@/lib/card-chips";

const pick = (definitionId: string, featureId: string, actionId: string) => {
  const feature = getCard(definitionId, "en")!.features.find((entry) => entry.id === featureId)!;
  return { feature, action: feature.actions.find((entry) => entry.id === actionId)! };
};

describe("card chips", () => {
  it("treats a manual action with a fixed effect as one step", () => {
    const { feature, action } = pick("class.seraph", "hope-life-support", "life-support");
    expect(isOneStepAction(feature, action)).toBe(true);
    expect(fixedActionCosts(feature, action)).toEqual([{ resource: "hope", amount: 3 }]);
  });

  it("sends an action with an alternative to its floating module", () => {
    // Strange Patterns: the player picks +1 Hope or -1 Stress.
    const { feature, action } = pick("class.wizard", "strange-patterns", "resolve-strange-pattern");
    expect(isOneStepAction(feature, action)).toBe(false);
  });

  it("sends a manual action that rolls or needs input to a floating module", () => {
    const { feature, action } = pick("class.bard", "rally", "rally-die");
    expect(action.trigger.kind).toBe("manual");
    expect(isOneStepAction(feature, action)).toBe(false);
  });

  it("runs a triggered action that only applies its cost from its button", () => {
    for (const [card, featureId, actionId] of [
      ["subclass.guardian.stalwart.foundation", "iron-will", "use-iron-will"],
      ["subclass.bard.wordsmith.foundation", "heart-of-a-poet", "inspire-attack"],
    ] as const) {
      const { feature, action } = pick(card, featureId, actionId);
      expect(action.trigger.kind).not.toBe("manual");
      expect(isOneStepAction(feature, action)).toBe(true);
      expect(isOneStepAction(feature, action, { rollLinked: true })).toBe(true);
    }
  });

  it("opens the module for a dice-changing action only while a roll is linked", () => {
    const { feature, action } = pick(
      "subclass.sorcerer.primal-origin.foundation",
      "manipulate-magic",
      "double-magic-damage",
    );
    expect(isOneStepAction(feature, action)).toBe(true);
    expect(isOneStepAction(feature, action, { rollLinked: true })).toBe(false);
  });
});
