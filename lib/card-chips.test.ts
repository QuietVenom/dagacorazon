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

  it("never treats a triggered action as one step", () => {
    // Strange Patterns follows a Duality Roll; the player invokes it in its floating module.
    const { feature, action } = pick("class.wizard", "strange-patterns", "resolve-strange-pattern");
    expect(action.trigger.kind).not.toBe("manual");
    expect(isOneStepAction(feature, action)).toBe(false);
  });

  it("sends a manual action that rolls or needs input to a floating module", () => {
    const { feature, action } = pick("class.bard", "rally", "rally-die");
    expect(action.trigger.kind).toBe("manual");
    expect(isOneStepAction(feature, action)).toBe(false);
  });
});
