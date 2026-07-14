import { describe, expect, it } from "vitest";
import type { CardRollRequest } from "@/lib/card-runtime";
import {
  completeRollAttempt,
  diceExpression,
  planCardRequest,
  planDamage,
  planDuality,
  planManualPool,
  randomVisualValues,
} from "@/lib/dice-roller/planning";

function sequence(...values: number[]) {
  let index = 0;
  return () => values[index++] ?? 0;
}

const sourcedRequest: CardRollRequest = {
  id: "spellcast-1",
  characterId: "character-1",
  rollType: "spellcast",
  trait: "spellcast",
  difficulty: 16,
  dice: [
    { sides: 12, tone: "hope" },
    { sides: 12, tone: "fear" },
  ],
  modifier: 3,
  replacesRollId: "previous-roll",
  selectedDice: [1],
  damageType: "magic",
  summary: "highest",
  additionalDiceSources: [
    {
      instanceId: "bonus-card",
      definitionId: "domain.bonus",
      featureId: "bonus",
      mechanicId: "additional-die",
    },
  ],
  source: {
    instanceId: "card-1",
    definitionId: "domain.teleport",
    featureId: "teleport",
    actionId: "teleport",
    mechanicId: "spellcast-roll",
  },
};

describe("dice roll planning", () => {
  it("formats and plans mixed manual pools in stable size order", () => {
    const plan = planManualPool(
      { 10: 1, 4: 2, 6: 1 },
      -3,
      { id: "manual" },
    );
    expect(plan).toMatchObject({
      id: "manual",
      origin: "manual",
      expression: "2d4 + 1d6 + 1d10 − 3",
      modifier: -3,
    });
    expect(plan?.dice.map((die) => die.sides)).toEqual([4, 4, 6, 10]);
    expect(diceExpression([{ sides: 20 }, { sides: 20 }, { sides: 6 }], 2))
      .toBe("2d20 + 1d6 + 2");
  });

  it("keeps Duality order, tones, labels, and outcome values", () => {
    const plan = planDuality({
      id: "duality",
      hopeLabel: "Hope",
      fearLabel: "Fear",
    });
    expect(plan.visualDice).toMatchObject([
      { id: "duality:0", sides: 12, tone: "hope", label: "Hope" },
      { id: "duality:1", sides: 12, tone: "fear", label: "Fear" },
    ]);
    expect(completeRollAttempt(plan, [8, 4], "result").result).toEqual({
      kind: "duality",
      hope: 8,
      fear: 4,
      modifier: 0,
      total: 12,
    });
  });

  it("adds the modifier to a Duality Roll, from the panel's Mod or from a request", () => {
    const manual = planDuality({ id: "duality", modifier: 3 });
    expect(manual).toMatchObject({ expression: "2d12 + 3", modifier: 3 });
    expect(completeRollAttempt(manual, [1, 3], "result").result).toEqual({
      kind: "duality",
      hope: 1,
      fear: 3,
      modifier: 3,
      total: 7,
    });

    // A Companion command: Spellcast trait +5 and a Companion Experience +3.
    const requested = planCardRequest(
      {
        id: "request",
        characterId: "character",
        rollType: "spellcast",
        trait: "spellcast",
        dice: [
          { sides: 12, tone: "hope" },
          { sides: 12, tone: "fear" },
        ],
        modifier: 8,
        source: {
          instanceId: "companion",
          definitionId: "auxiliary.ranger-companion",
          featureId: "companion",
          actionId: "command",
          mechanicId: "command",
        },
      },
      { id: "card" },
    )!;
    const completed = completeRollAttempt(requested, [1, 3], "result");
    expect(completed.result).toEqual({
      kind: "duality",
      hope: 1,
      fear: 3,
      modifier: 8,
      total: 12,
    });
    // What the panel shows and what the requester receives agree.
    expect(completed.cardResult?.total).toBe(12);
  });

  it("normalizes damage and completes its total without side effects", () => {
    const plan = planDamage(" 3D8 + 2 ", { id: "damage" });
    expect(plan).toMatchObject({
      expression: "3d8+2",
      presentation: "damage",
      modifier: 2,
    });
    expect(completeRollAttempt(plan!, [3, 6, 8], "result")).toEqual({
      result: {
        kind: "damage",
        expr: "3d8+2",
        rolls: [3, 6, 8],
        modifier: 2,
        total: 19,
      },
      cardResult: undefined,
    });
  });

  it("preserves an exact sourced request and its completed metadata", () => {
    const plan = planCardRequest(sourcedRequest, { id: "card" })!;
    sourcedRequest.dice[0].tone = "neutral";
    sourcedRequest.source.featureId = "changed";

    expect(plan.dice.map(({ sides, tone }) => ({ sides, tone }))).toEqual([
      { sides: 12, tone: "hope" },
      { sides: 12, tone: "fear" },
    ]);
    expect(plan.request).toMatchObject({
      id: "spellcast-1",
      characterId: "character-1",
      rollType: "spellcast",
      trait: "spellcast",
      difficulty: 16,
      modifier: 3,
      replacesRollId: "previous-roll",
      selectedDice: [1],
      damageType: "magic",
      summary: "highest",
      additionalDiceSources: [
        {
          definitionId: "domain.bonus",
          featureId: "bonus",
        },
      ],
      source: { featureId: "teleport" },
    });
    const completion = completeRollAttempt(plan, [10, 7], "card-result");
    expect(completion.cardResult).toMatchObject({
      id: "card-result",
      characterId: "character-1",
      total: 20,
      outcome: "success",
      summary: "highest",
      summaryValue: 10,
      damageType: "magic",
      source: { featureId: "teleport" },
    });
  });

  it("splits at 12 dice and generates each stable extra once", () => {
    const random = sequence(0, 0.24, 0.49);
    const plan = planManualPool(
      { 6: 15 },
      0,
      { id: "large", random },
    )!;
    expect(plan.visualDice).toHaveLength(12);
    expect(plan.extraValues).toEqual([1, 2, 3]);
    expect(completeRollAttempt(plan, Array(12).fill(6), "large-result").result)
      .toMatchObject({
        rolls: [...Array(12).fill(6), 1, 2, 3],
        total: 78,
      });
    expect(plan.extraValues).toEqual([1, 2, 3]);
  });

  it("does not create extras at the cap and rejects invalid count or faces", () => {
    const plan = planManualPool({ 4: 12 }, 0, { id: "cap" })!;
    expect(plan.extraValues).toEqual([]);
    expect(() => completeRollAttempt(plan, Array(11).fill(1), "missing"))
      .toThrow(RangeError);
    expect(() => completeRollAttempt(plan, [...Array(11).fill(1), 5], "face"))
      .toThrow(RangeError);
  });

  it("uses injectable randomness for nonvisual completion", () => {
    const plan = planDuality({ id: "fallback" });
    expect(randomVisualValues(plan, sequence(0, 0.999))).toEqual([1, 12]);
  });
});
