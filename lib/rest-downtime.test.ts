import { describe, expect, it } from "vitest";
import {
  mutateCardState,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import {
  alwaysCard,
  character,
  domainCard,
} from "@/lib/card-runtime-test-helpers";
import {
  MAXIMUM_DOWNTIME_MOVES,
  RestDowntimeError,
  applyRest,
  downtimeAmountRange,
  downtimeMoveRows,
  downtimeMovesFor,
  downtimeReminders,
  planRest,
  planSessionEvent,
  type DowntimeMoveSelection,
  type RestInput,
} from "@/lib/rest-downtime";
import { createRangerCompanion } from "@/lib/ranger-companion";

const rest = (overrides: Partial<RestInput> = {}): RestInput => ({
  character: character(),
  cards: [],
  companion: null,
  kind: "short",
  moves: [],
  refresh: true,
  ...overrides,
});

const code = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    if (error instanceof RestDowntimeError) return [error.code, error.row];
    throw error;
  }
  return undefined;
};

/** A card with a toggle turned on, as the player would from the Sheet. */
const toggledOn = (
  card: CharacterCardInstance,
  featureId: string,
  stateId: string,
) =>
  mutateCardState({
    character: character(),
    cards: [card],
    instanceId: card.id,
    featureId,
    stateId,
    operation: "set",
    value: true,
  })[0];

/** A card with one limited use already spent. */
const spent = (
  card: CharacterCardInstance,
  featureId: string,
  stateId: string,
): CharacterCardInstance => ({
  ...card,
  states: {
    ...card.states,
    [`${featureId}.${stateId}`]: { kind: "usage", used: 1 },
  },
});

describe("the downtime moves of each rest", () => {
  it("lists the official moves in the SRD's order", () => {
    expect(downtimeMovesFor("short")).toEqual({
      primary: [
        "tend-to-wounds",
        "clear-stress",
        "repair-armor",
        "prepare",
        "other",
      ],
      longOnShort: [
        "tend-to-all-wounds",
        "clear-all-stress",
        "repair-all-armor",
        "work-on-a-project",
      ],
    });
    expect(downtimeMovesFor("long")).toEqual({
      primary: [
        "tend-to-all-wounds",
        "clear-all-stress",
        "repair-all-armor",
        "prepare",
        "work-on-a-project",
        "other",
      ],
      longOnShort: [],
    });
  });

  it("accepts an amount from 1 through 4 plus Tier", () => {
    expect(downtimeAmountRange(1)).toEqual({ minimum: 1, maximum: 5 });
    expect(downtimeAmountRange(4)).toEqual({ minimum: 1, maximum: 6 });
    expect(downtimeAmountRange(10)).toEqual({ minimum: 1, maximum: 8 });
  });
});

describe("applying a rest", () => {
  it("clears the amount entered, and stops at zero", () => {
    const cleared = applyRest(
      rest({
        character: character({ stress: 4, hp: 2 }),
        moves: [
          { move: "clear-stress", amount: 3 },
          { move: "tend-to-wounds", amount: 5 },
        ],
      }),
    );
    expect(cleared.character.marked).toMatchObject({ stress: 1, hp: 0 });
  });

  it("changes nothing for an ally, a project, or another move", () => {
    const sheet = character({ hp: 3, armorSlots: 1 });
    const moves: DowntimeMoveSelection[] = [
      { move: "tend-to-wounds", amount: 4, target: "ally" },
      { move: "repair-all-armor", target: "ally" },
      { move: "work-on-a-project" },
      { move: "other" },
    ];
    const plan = planRest(rest({ character: sheet, moves, refresh: false }));
    expect(plan.result.character.marked).toEqual(sheet.marked);
    expect(plan.moves).toEqual([
      "no-effect",
      "no-effect",
      "no-effect",
      "no-effect",
    ]);
    expect(plan.changes).toEqual([]);
  });

  it("gains 1 Hope from Prepare, 2 with the party, never past the maximum", () => {
    const hope = (start: number, withParty: boolean) =>
      applyRest(
        rest({
          character: character({ hope: start }),
          moves: [{ move: "prepare", withParty }],
        }),
      ).character.marked.hope;
    expect(hope(2, false)).toBe(3);
    expect(hope(2, true)).toBe(4);
    expect(hope(5, true)).toBe(6);
    expect(hope(6, false)).toBe(6);
  });

  it("takes the same move twice and up to four moves", () => {
    const twice = applyRest(
      rest({
        character: character({ stress: 5 }),
        moves: [
          { move: "clear-stress", amount: 2 },
          { move: "clear-stress", amount: 2 },
        ],
      }),
    );
    expect(twice.character.marked.stress).toBe(1);

    const four: DowntimeMoveSelection[] = Array.from(
      { length: MAXIMUM_DOWNTIME_MOVES },
      () => ({ move: "prepare" }),
    );
    expect(
      applyRest(rest({ character: character({ hope: 0 }), moves: four }))
        .character.marked.hope,
    ).toBe(4);
    expect(code(() => applyRest(rest({ moves: [...four, null] })))).toEqual([
      "too-many-moves",
      undefined,
    ]);
  });

  it("lets a Short Rest take a Long Rest move, and not the reverse", () => {
    const short = applyRest(
      rest({
        character: character({ stress: 5 }),
        moves: [{ move: "clear-all-stress" }],
      }),
    );
    expect(short.character.marked.stress).toBe(0);
    expect(
      code(() =>
        applyRest(
          rest({ kind: "long", moves: [{ move: "clear-stress", amount: 2 }] }),
        ),
      ),
    ).toEqual(["move-not-in-rest", 0]);
  });

  it("refuses an amount outside the range, naming the row", () => {
    for (const amount of [0, 6, 2.5, undefined]) {
      expect(
        code(() =>
          applyRest(
            rest({ moves: [null, { move: "repair-armor", amount }] }),
          ),
        ),
      ).toEqual(["invalid-amount", 1]);
    }
    expect(
      code(() =>
        applyRest(
          rest({ moves: [{ move: "clear-stress", amount: 2, target: "ally" }] }),
        ),
      ),
    ).toEqual(["invalid-target", 0]);
  });

  it("changes nothing when any part is refused", () => {
    const input = rest({
      character: character({ stress: 4 }),
      cards: [alwaysCard("ancestry.goblin", "goblin")],
      companion: createRangerCompanion(),
      moves: [
        { move: "clear-stress", amount: 3 },
        { move: "tend-to-wounds", amount: 99 },
      ],
    });
    const snapshot = structuredClone(input);
    expect(() => applyRest(input)).toThrow(RestDowntimeError);
    expect(input).toEqual(snapshot);
  });
});

describe("the end of a rest", () => {
  const goblin = spent(
    alwaysCard("ancestry.goblin", "goblin"),
    "danger-sense",
    "danger-sense-use",
  );
  const guardian = spent(
    alwaysCard("class.guardian", "guardian"),
    "unstoppable",
    "unstoppable-use",
  );
  const cards = [goblin, guardian];
  const used = (result: { cards: CharacterCardInstance[] }, id: string, key: string) =>
    result.cards.find((card) => card.id === id)?.states[key];

  it("refreshes per-rest uses on a Short Rest and keeps per-Long-Rest ones", () => {
    const short = applyRest(rest({ cards }));
    expect(used(short, "goblin", "danger-sense.danger-sense-use")).toEqual({
      kind: "usage",
      used: 0,
    });
    expect(used(short, "guardian", "unstoppable.unstoppable-use")).toEqual({
      kind: "usage",
      used: 1,
    });
    const long = applyRest(rest({ cards, kind: "long" }));
    expect(used(long, "guardian", "unstoppable.unstoppable-use")).toEqual({
      kind: "usage",
      used: 0,
    });
  });

  it("applies only the moves when the refresh is off", () => {
    const result = applyRest(
      rest({
        cards,
        kind: "long",
        refresh: false,
        character: character({ hp: 3 }),
        companion: { ...createRangerCompanion(), creatureComfortUsed: true },
        moves: [{ move: "tend-to-all-wounds" }],
      }),
    );
    expect(result.character.marked.hp).toBe(0);
    expect(result.cards).toEqual(cards);
    expect(result.companion?.creatureComfortUsed).toBe(true);
  });
});

describe("what a rest will change", () => {
  it("lists exactly the differences the rest makes", () => {
    const goblin = spent(
    alwaysCard("ancestry.goblin", "goblin"),
    "danger-sense",
    "danger-sense-use",
  );
    // An unused per-rest feature is not listed.
    const orderborne = alwaysCard("community.orderborne", "orderborne");
    const input = rest({
      character: character({ stress: 3, hope: 2 }),
      cards: [goblin, orderborne],
      moves: [{ move: "clear-stress", amount: 2 }, { move: "prepare" }],
    });
    const plan = planRest(input);
    expect(plan.result).toEqual(applyRest(input));
    expect(plan.moves).toEqual(["applies", "applies"]);
    expect(
      plan.changes.map((change) =>
        change.kind === "resource"
          ? `${change.resource} ${change.before}→${change.after}`
          : change.kind === "cardState"
            ? `${change.definitionId}#${change.featureId}.${change.state.id}`
            : change.field,
      ),
    ).toEqual([
      "stress 3→1",
      "hope 2→3",
      "ancestry.goblin#danger-sense.danger-sense-use",
    ]);
  });

  it("is empty when the rest changes nothing", () => {
    const plan = planRest(
      rest({
        character: character({ stress: 0, hp: 0, armorSlots: 0 }),
        cards: [alwaysCard("ancestry.goblin", "goblin")],
        moves: [null, null],
      }),
    );
    expect(plan.changes).toEqual([]);
    expect(plan.moves).toEqual(["empty", "empty"]);
  });

  it("marks a move that finds nothing to clear as having no effect", () => {
    const plan = planRest(
      rest({
        character: character({ stress: 0 }),
        moves: [{ move: "clear-stress", amount: 3 }],
      }),
    );
    expect(plan.moves).toEqual(["no-effect"]);
  });
});

describe("the Ranger Companion in a rest", () => {
  const out = { ...createRangerCompanion(), markedStress: 3, available: false };

  it("clears its Stress on a Short Rest without bringing it back", () => {
    const result = applyRest(
      rest({
        character: character({ stress: 2 }),
        companion: out,
        moves: [{ move: "clear-stress", amount: 2 }],
      }),
    );
    expect(result.character.marked.stress).toBe(0);
    expect(result.companion).toMatchObject({
      markedStress: 1,
      available: false,
    });
  });

  it("returns it at the start of a Long Rest, before the moves", () => {
    const result = applyRest(
      rest({
        kind: "long",
        character: character({ stress: 3 }),
        companion: out,
        moves: [{ move: "clear-all-stress" }],
      }),
    );
    expect(result.character.marked.stress).toBe(0);
    expect(result.companion).toMatchObject({
      markedStress: 0,
      available: true,
    });
  });

  it("clears the number of the move, even when its owner had less to clear", () => {
    const result = applyRest(
      rest({
        character: character({ stress: 1 }),
        companion: { ...createRangerCompanion(), markedStress: 3 },
        moves: [{ move: "clear-stress", amount: 5 }],
      }),
    );
    // Both clear 5: the owner had 1 to clear, the Companion 3.
    expect(result.character.marked.stress).toBe(0);
    expect(result.companion?.markedStress).toBe(0);
  });

  it("clears less than the Companion has when the move clears less", () => {
    const result = applyRest(
      rest({
        character: character({ stress: 4 }),
        companion: { ...createRangerCompanion(), markedStress: 3 },
        moves: [{ move: "clear-stress", amount: 2 }],
      }),
    );
    expect(result.character.marked.stress).toBe(2);
    expect(result.companion?.markedStress).toBe(1);
  });

  it("clears all of the Companion's Stress with Clear All Stress", () => {
    const result = applyRest(
      rest({
        kind: "long",
        character: character({ stress: 0 }),
        companion: { ...createRangerCompanion(), markedStress: 3 },
        moves: [{ move: "clear-all-stress" }],
      }),
    );
    expect(result.companion?.markedStress).toBe(0);
  });

  it("returns on a Long Rest even with the refresh off, and keeps its uses", () => {
    const result = applyRest(
      rest({
        kind: "long",
        refresh: false,
        companion: { ...out, creatureComfortUsed: true },
      }),
    );
    expect(result.companion).toMatchObject({
      markedStress: 2,
      available: true,
      creatureComfortUsed: true,
    });
  });

  it("lists its changes in the preview", () => {
    const plan = planRest(
      rest({
        kind: "long",
        companion: { ...out, creatureComfortUsed: true },
      }),
    );
    expect(
      plan.changes.flatMap((change) =>
        change.kind === "companion" ? [change.field] : [],
      ),
    ).toEqual(["markedStress", "available", "creatureComfortUsed"]);
  });
});

describe("what a session or scene event will change", () => {
  it("says Prayer Dice will be rolled without showing values", () => {
    const plan = planSessionEvent({
      character: character(),
      cards: [alwaysCard("class.seraph", "seraph")],
      event: "sessionStart",
    });
    const dice = plan.changes.find(
      (change) =>
        change.kind === "cardState" && change.state.id === "prayer-dice",
    );
    expect(dice).toMatchObject({ kind: "cardState", rollsDice: true });
  });

  it("lists the Hope a Halfling brings at the start of a session", () => {
    const plan = planSessionEvent({
      character: character({ hope: 2 }),
      cards: [alwaysCard("ancestry.halfling", "halfling")],
      event: "sessionStart",
    });
    expect(plan.changes).toMatchObject([
      { kind: "resource", resource: "hope", before: 2, after: 3 },
      {
        kind: "cardState",
        featureId: "luckbringer",
        before: { kind: "usage", used: 0 },
        after: { kind: "usage", used: 1 },
      },
    ]);
  });

  it("lists nothing when the event has nothing to do", () => {
    expect(
      planSessionEvent({
        character: character(),
        cards: [alwaysCard("ancestry.goblin", "goblin")],
        event: "sceneEnd",
      }).changes,
    ).toEqual([]);
  });
});

describe("features that change the rest", () => {
  const elf = alwaysCard("ancestry.elf", "elf");
  const trance = toggledOn(elf, "celestial-trance", "trance");
  const haven = toggledOn(
    domainCard("domain.codex.safe-haven", "loadout", "haven"),
    "main",
    "resting",
  );

  it("starts a rest with two rows, plus one for each extra move in use", () => {
    expect(downtimeMoveRows([], "short")).toBe(2);
    expect(downtimeMoveRows([elf], "short")).toBe(2);
    expect(downtimeMoveRows([trance], "short")).toBe(3);
    expect(downtimeMoveRows([trance, haven], "long")).toBe(4);
  });

  it("never starts with more than four rows", () => {
    const second = toggledOn(
    domainCard("domain.codex.safe-haven", "loadout", "haven-2"),
    "main",
    "resting",
  );
    expect(downtimeMoveRows([trance, haven, second], "short")).toBe(4);
  });

  it("shows a reminder only for an active card and only for its rest", () => {
    const clank = alwaysCard("ancestry.clank", "clank");
    const recovery = domainCard("domain.bone.recovery", "vault", "recovery");
    const ids = (kind: "short" | "long") =>
      downtimeReminders([clank, recovery, trance], kind).map(
        (reminder) => `${reminder.definitionId}#${reminder.featureId}`,
      );
    // Efficient applies to a Short Rest; Recovery sits in the Vault.
    expect(ids("short")).toEqual([
      "ancestry.clank#efficient",
      "ancestry.elf#celestial-trance",
    ]);
    expect(ids("long")).toEqual(["ancestry.elf#celestial-trance"]);
  });

  it("reports the toggle of an extra move", () => {
    expect(downtimeReminders([elf], "short")[0]).toMatchObject({
      toggleOn: false,
    });
    expect(downtimeReminders([trance], "short")[0]).toMatchObject({
      toggleOn: true,
    });
  });
});
