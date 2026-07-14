import { describe, expect, it } from "vitest";
import { getCards } from "@/lib/card-catalog";
import {
  REST_WINDOWS,
  downtimeRestWindows,
  namedRestWindows,
  stateRestWindows,
} from "@/lib/card-rest-windows";
import {
  completeLongRest,
  completeShortRest,
  createCharacterCardInstance,
  mutateCardState,
} from "@/lib/card-runtime";
import type { CardCatalogValidationIssue } from "@/lib/card-validation/primitives";
import { validateFeature } from "@/lib/card-validation/features";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import exceptions from "@/resources/cards/rest-window-exceptions.json";

const key = (feature: string, window: string) => `${feature} @ ${window}`;

describe("windows named by the official text", () => {
  it("reads each window from its own phrases", () => {
    expect([...namedRestWindows("Once per rest, mark a Stress.")]).toEqual([
      "rest",
    ]);
    expect([
      ...namedRestWindows("Once per long rest, spend 2 Hope."),
    ]).toEqual(["longRest"]);
    expect([
      ...namedRestWindows("During a short rest, you can choose a move."),
    ]).toEqual(["shortRest"]);
    expect([...namedRestWindows("You can use it once per session.")]).toEqual([
      "session",
    ]);
    expect([
      ...namedRestWindows("This lasts until the end of the scene."),
    ]).toEqual(["scene"]);
  });

  it("does not read a Long Rest as any rest, and reads both when both are named", () => {
    expect(namedRestWindows("until your next long rest").has("rest")).toBe(
      false,
    );
    expect([
      ...namedRestWindows(
        "Once per long rest, do this. It lasts until your next rest.",
      ),
    ]).toEqual(["rest", "longRest"]);
  });

  it("joins a phrase the source wraps across lines", () => {
    expect(namedRestWindows("lasts until your next\n  rest.").has("rest")).toBe(
      true,
    );
  });

  it("ignores another character's rest and unrelated uses of the word", () => {
    expect(
      namedRestWindows("Give them a move during their next rest.").size,
    ).toBe(0);
    expect(namedRestWindows("Add it to the rest of your roll.").size).toBe(0);
  });
});

describe("rest, session, and scene windows on cards", () => {
  const undeclared: string[] = [];
  const unnamed: string[] = [];
  const knownFeatures = new Set<string>();
  for (const card of getCards("en")) {
    for (const feature of card.features) {
      const id = `${card.id}#${feature.id}`;
      knownFeatures.add(id);
      const text =
        card.content.features.find((item) => item.id === feature.id)
          ?.rulesText ?? "";
      const named = namedRestWindows(text);
      const state = stateRestWindows(feature);
      const downtime = downtimeRestWindows(feature);
      for (const window of named) {
        if (!state.has(window) && !downtime.has(window)) {
          undeclared.push(key(id, window));
        }
      }
      for (const window of state) {
        if (!named.has(window)) unnamed.push(key(id, window));
      }
    }
  }

  it("declares every window the text names, or records why not", () => {
    // A failure here means a card's text names a rest, session, or scene
    // window that nothing declares. Declare it in the card's curation, or add
    // a reviewed entry to resources/cards/rest-window-exceptions.json.
    expect(undeclared.sort()).toEqual(
      exceptions.undeclaredWindows
        .map((entry) => key(entry.feature, entry.window))
        .sort(),
    );
  });

  it("names in the text every window a state declares, or records the basis", () => {
    expect(unnamed.sort()).toEqual(
      exceptions.unnamedDeclarations
        .map((entry) => key(entry.feature, entry.window))
        .sort(),
    );
  });

  it("keeps the exceptions well formed", () => {
    const reasons = Object.keys(exceptions.reasons);
    const windows: readonly string[] = REST_WINDOWS;
    for (const entry of exceptions.undeclaredWindows) {
      expect(knownFeatures.has(entry.feature), entry.feature).toBe(true);
      expect(windows).toContain(entry.window);
      expect(reasons).toContain(entry.reason);
      expect(entry.note.trim().length, entry.feature).toBeGreaterThan(0);
    }
    for (const entry of exceptions.unnamedDeclarations) {
      expect(knownFeatures.has(entry.feature), entry.feature).toBe(true);
      expect(windows).toContain(entry.window);
      expect(entry.basis.trim().length, entry.feature).toBeGreaterThan(0);
    }
    const all = [
      ...exceptions.undeclaredWindows,
      ...exceptions.unnamedDeclarations,
    ].map((entry) => key(entry.feature, entry.window));
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("features that change the rest itself", () => {
  it("are declared on exactly the reviewed features", () => {
    const declared = getCards("en").flatMap((card) =>
      card.features.flatMap((feature) =>
        feature.downtime
          ? [
              `${card.id}#${feature.id} ${feature.downtime.rest} ${feature.downtime.effect}${
                feature.downtime.move ? ` ${feature.downtime.move}` : ""
              }${feature.downtime.toggle ? ` while:${feature.downtime.toggle}` : ""}`,
            ]
          : [],
      ),
    );
    expect(declared.sort()).toEqual([
      "ancestry.clank#efficient short long-move-on-short-rest",
      "ancestry.elf#celestial-trance any extra-move while:trance",
      "domain.bone.recovery#main short long-move-on-short-rest",
      "domain.codex.safe-haven#main any extra-move while:resting",
      "domain.grace.soothing-speech#main short move-modifier tend-to-wounds",
      "domain.sage.forager#main any move-option",
      "domain.valor.armorer#main any move-modifier repair-armor",
      "subclass.warrior.call-of-the-slayer.mastery#martial-preparation any move-option",
      "transformation.reanimated#corpse any restriction tend-to-wounds",
      "transformation.shapeshifter#change-shape any move-option",
      "transformation.shapeshifter#only-skin-deep any move-option",
    ]);
  });

  it("rejects a malformed declaration", () => {
    const issuesFor = (downtime: unknown) => {
      const issues: CardCatalogValidationIssue[] = [];
      validateFeature(
        {
          id: "main",
          mechanicalCoverage: "partial",
          states: [],
          mechanics: [],
          actions: [],
          downtime,
        },
        "feature",
        "domain",
        issues,
      );
      return issues.filter((issue) => issue.path === "feature.downtime");
    };
    expect(issuesFor({ rest: "any", effect: "extra-move" })).toHaveLength(0);
    expect(
      issuesFor({
        rest: "short",
        effect: "move-modifier",
        move: "tend-to-wounds",
      }),
    ).toHaveLength(0);
    // Unknown rest or effect, a move where none belongs, a missing move, and
    // an extra field are all refused.
    expect(issuesFor({ rest: "weekly", effect: "extra-move" })).toHaveLength(1);
    expect(issuesFor({ rest: "any", effect: "free-heal" })).toHaveLength(1);
    expect(
      issuesFor({ rest: "any", effect: "extra-move", move: "prepare" }),
    ).toHaveLength(1);
    expect(issuesFor({ rest: "any", effect: "restriction" })).toHaveLength(1);
    expect(
      issuesFor({ rest: "any", effect: "extra-move", amount: 2 }),
    ).toHaveLength(1);
    // A toggle must be a toggle state of the same feature.
    expect(
      issuesFor({ rest: "any", effect: "extra-move", toggle: "trance" }),
    ).toHaveLength(1);
  });
});

describe("corrections made by the audit", () => {
  // SRD, Copycat: "It lasts until your next rest or they place the card in
  // their vault."
  it.each([
    ["Short Rest", completeShortRest],
    ["Long Rest", completeLongRest],
  ] as const)("clears Copycat's note of the copied card on a %s", (_, rest) => {
    const character = createTestPlayerCharacter();
    const copycat = createCharacterCardInstance({
      id: "copycat",
      definitionId: "domain.grace.copycat",
      location: { kind: "domain", zone: "loadout" },
    });
    const noted = mutateCardState({
      character,
      cards: [copycat],
      instanceId: "copycat",
      featureId: "main",
      stateId: "copied-feature",
      operation: "set",
      value: "Arcane Reflection",
    });
    expect(noted[0].states["main.copied-feature"]).toEqual({
      kind: "textNote",
      value: "Arcane Reflection",
    });
    expect(rest(noted, character)[0].states["main.copied-feature"]).toEqual({
      kind: "textNote",
      value: "",
    });
  });

  // SRD, Celestial Trance: "During a rest, you can drop into a trance to
  // choose an additional downtime move." Safe Haven: "When you take a rest
  // within your own Safe Haven, you can choose an additional downtime move."
  it.each([
    ["ancestry.elf", "celestial-trance", "trance", { kind: "always" }],
    ["domain.codex.safe-haven", "main", "resting", { kind: "domain", zone: "loadout" }],
  ] as const)(
    "turns %s's rest toggle off when the rest completes",
    (definitionId, featureId, stateId, location) => {
      const character = createTestPlayerCharacter();
      const card = createCharacterCardInstance({
        id: "card",
        definitionId,
        location,
      });
      const on = mutateCardState({
        character,
        cards: [card],
        instanceId: "card",
        featureId,
        stateId,
        operation: "set",
        value: true,
      });
      const stateKey = `${featureId}.${stateId}`;
      expect(on[0].states[stateKey]).toEqual({ kind: "toggle", value: true });
      for (const rest of [completeShortRest, completeLongRest]) {
        expect(rest(on, character)[0].states[stateKey]).toEqual({
          kind: "toggle",
          value: false,
        });
      }
    },
  );
});
