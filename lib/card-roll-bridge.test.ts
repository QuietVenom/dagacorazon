import { describe, expect, it } from "vitest";
import { completeCardRollRequest } from "@/lib/card-roll-bridge";
import type { CardRollRequest } from "@/lib/card-runtime";

const request: CardRollRequest = {
  id: "minor-illusion-roll",
  characterId: "character-1",
  rollType: "spellcast",
  trait: "spellcast",
  difficulty: 10,
  dice: [
    { sides: 12, tone: "hope" },
    { sides: 12, tone: "fear" },
  ],
  modifier: 1,
  source: {
    instanceId: "sorcerer",
    definitionId: "class.sorcerer",
    featureId: "minor-illusion",
    actionId: "minor-illusion",
    mechanicId: "spellcast-roll",
  },
};

describe("card roll bridge", () => {
  it("preserves request provenance and resolves difficulty", () => {
    expect(completeCardRollRequest(request, [6, 5], "result-1")).toMatchObject({
      id: "result-1",
      characterId: "character-1",
      rollType: "spellcast",
      total: 12,
      outcome: "success",
      source: request.source,
    });
  });

  it("recognizes critical Duality results and rejects mismatched values", () => {
    expect(completeCardRollRequest(request, [4, 4], "critical").outcome).toBe("critical");
    expect(() => completeCardRollRequest(request, [13, 1], "invalid")).toThrow(RangeError);
    expect(() => completeCardRollRequest(request, [1], "missing")).toThrow(RangeError);
  });

  it("preserves damage type and highest-die feature summaries", () => {
    const result = completeCardRollRequest({
      ...request,
      rollType: "feature",
      trait: undefined,
      difficulty: undefined,
      dice: [{ sides: 20 }, { sides: 20 }, { sides: 20 }],
      modifier: 0,
      damageType: "physical",
      summary: "highest",
    }, [7, 19, 12], "banish-result");
    expect(result).toMatchObject({ total: 38, summary: "highest", summaryValue: 19, damageType: "physical" });
  });
});
