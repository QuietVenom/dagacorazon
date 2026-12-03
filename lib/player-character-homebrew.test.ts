import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createCharacterCardInstance,
  mutateCardState,
  rearrangeDomainCardsForRest,
  recallDomainCard,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import { assessPlayerCharacter } from "@/lib/player-character-assessment";
import {
  selectProgressionDomainCard,
  setCharacterLevel,
} from "@/lib/player-character-builder";
import {
  HomebrewCardError,
  addHomebrewDomainCard,
  hasHomebrew,
  homebrewCardInstanceIds,
  removeHomebrewDomainCard,
} from "@/lib/player-character-homebrew";
import { migratePlayerCharacterRecord } from "@/lib/player-character-migration";
import {
  parsePlayerCharacterRecord,
  projectPlayerCharacterRecord,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  clonePlayerCharacter,
  planCharacterImport,
} from "@/lib/player-character-transfer";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
  createVouchedTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const context = createTestPlayerCharacterDefinitions();
const BOOK_OF_AVA = "domain.codex.book-of-ava";
const ARCANE_REFLECTION = "domain.arcana.arcane-reflection";

const code = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error instanceof HomebrewCardError ? error.code : String(error);
  }
  return "no-error";
};

const cardOf = (record: PlayerCharacterRecord, definitionId: string) =>
  record.cards.find((card) => card.definitionId === definitionId);

describe("homebrew section of the record", () => {
  it("starts empty and migrates a version 14 record by adding it only", () => {
    const current = createTestPlayerCharacterRecord();
    const { homebrew, ...rest } = current;
    expect(homebrew).toEqual({ vault: [] });

    const migrated = migratePlayerCharacterRecord({ ...rest, schemaVersion: 14 });
    expect(migrated.migrated).toBe(true);
    expect(migrated.record).toEqual(current);
  });

  it("rejects an entry that names another card, a claimed card, or an extra key", () => {
    const { record } = addHomebrewDomainCard(
      createTestPlayerCharacterRecord(),
      BOOK_OF_AVA,
    );
    const [entry] = record.homebrew.vault;
    const invalid = (homebrew: unknown) =>
      expect(() =>
        validatePlayerCharacterRecord({ ...record, homebrew } as never),
      ).toThrow(/homebrew/);

    invalid({ vault: [{ ...entry, definitionId: ARCANE_REFLECTION }] });
    invalid({ vault: [entry, entry] });
    invalid({ vault: [entry], extra: true });
    invalid({ vault: [{ ...entry, cardInstanceId: null }] });

    const leveled = selectProgressionDomainCard(
      setCharacterLevel(createTestPlayerCharacterRecord(), 2),
      { level: 2, definitionId: "domain.arcana.cinder-grasp" },
    );
    const claimed = cardOf(leveled, "domain.arcana.cinder-grasp")!;
    expect(() =>
      validatePlayerCharacterRecord({
        ...leveled,
        homebrew: {
          vault: [
            { definitionId: claimed.definitionId, cardInstanceId: claimed.id },
          ],
        },
      }),
    ).toThrow(/homebrew/);
  });
});

describe("adding a homebrew Domain Card", () => {
  it("adds a card of any Domain and Level to the Vault without touching the build", () => {
    const before = createTestPlayerCharacterRecord();
    const { record, instanceId } = addHomebrewDomainCard(before, ARCANE_REFLECTION);
    const card = cardOf(record, ARCANE_REFLECTION)!;

    expect(card.id).toBe(instanceId);
    expect(card.location).toEqual({ kind: "domain", zone: "vault" });
    expect(record.homebrew.vault).toEqual([
      { definitionId: ARCANE_REFLECTION, cardInstanceId: instanceId },
    ]);
    expect(homebrewCardInstanceIds(record)).toEqual(new Set([instanceId]));
    expect(hasHomebrew(record)).toBe(true);
    expect(hasHomebrew(before)).toBe(false);
    expect({ ...record, cards: before.cards, homebrew: before.homebrew }).toEqual(
      before,
    );
  });

  it("puts a card that cannot be vaulted in the Loadout", () => {
    const { record } = addHomebrewDomainCard(
      createTestPlayerCharacterRecord(),
      "domain.grace.notorious",
    );
    expect(cardOf(record, "domain.grace.notorious")!.location).toEqual({
      kind: "domain",
      zone: "loadout",
    });
  });

  it("refuses an unknown card, a card of another family, and a card already owned", () => {
    const record = createTestPlayerCharacterRecord();
    expect(code(() => addHomebrewDomainCard(record, "domain.none.nothing"))).toBe(
      "card-not-found",
    );
    expect(code(() => addHomebrewDomainCard(record, "class.bard"))).toBe(
      "not-a-domain-card",
    );
    expect(
      code(() => addHomebrewDomainCard(record, "domain.arcana.rune-ward")),
    ).toBe("card-already-owned");
    const once = addHomebrewDomainCard(record, BOOK_OF_AVA).record;
    expect(code(() => addHomebrewDomainCard(once, BOOK_OF_AVA))).toBe(
      "card-already-owned",
    );
  });

  it("refuses a card saved in a hidden Level", () => {
    const leveled = selectProgressionDomainCard(
      setCharacterLevel(createTestPlayerCharacterRecord(), 2),
      { level: 2, definitionId: "domain.arcana.cinder-grasp" },
    );
    const lowered = setCharacterLevel(leveled, 1);
    expect(cardOf(lowered, "domain.arcana.cinder-grasp")).toBeUndefined();
    expect(
      code(() => addHomebrewDomainCard(lowered, "domain.arcana.cinder-grasp")),
    ).toBe("card-already-owned");
  });
});

describe("a homebrew card and the build", () => {
  it("leaves the assessment unchanged", () => {
    const before = createTestPlayerCharacterRecord();
    const { record } = addHomebrewDomainCard(before, ARCANE_REFLECTION);
    expect(assessPlayerCharacter(record, context)).toEqual(
      assessPlayerCharacter(before, context),
    );
  });

  it("survives a build edit and a Level lowered and raised", () => {
    const { record, instanceId } = addHomebrewDomainCard(
      setCharacterLevel(createTestPlayerCharacterRecord(), 3),
      BOOK_OF_AVA,
    );
    const edited = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.arcana.cinder-grasp",
    });
    const lowered = setCharacterLevel(edited, 1);
    const raised = setCharacterLevel(lowered, 3);

    for (const step of [edited, lowered, raised]) {
      expect(step.homebrew.vault).toEqual(record.homebrew.vault);
      expect(step.cards.find((card) => card.id === instanceId)).toEqual(
        record.cards.find((card) => card.id === instanceId),
      );
    }
  });

  it("becomes the level-up card when picked for a rules slot, keeping place and marks", () => {
    const added = addHomebrewDomainCard(
      setCharacterLevel(createTestPlayerCharacterRecord(), 2),
      "domain.arcana.cinder-grasp",
    );
    // A card the slot held before, so the pick also replaces a choice.
    const withChoice = selectProgressionDomainCard(added.record, {
      level: 2,
      definitionId: "domain.arcana.floating-eye",
    });
    const before = withChoice.cards.find((card) => card.id === added.instanceId);

    const picked = selectProgressionDomainCard(withChoice, {
      level: 2,
      definitionId: "domain.arcana.cinder-grasp",
    });

    expect(picked.homebrew.vault).toEqual([]);
    expect(picked.progression.levels[0].domainCardInstanceId).toBe(
      added.instanceId,
    );
    expect(picked.cards.find((card) => card.id === added.instanceId)).toEqual(
      before,
    );
    expect(
      picked.cards.filter(
        (card) => card.definitionId === "domain.arcana.cinder-grasp",
      ),
    ).toHaveLength(1);
    expect(cardOf(picked, "domain.arcana.floating-eye")).toBeUndefined();
    expect(() => validatePlayerCharacterRecord(picked)).not.toThrow();
  });

  it("still refuses a card another rules slot already holds", () => {
    const leveled = selectProgressionDomainCard(
      setCharacterLevel(createTestPlayerCharacterRecord(), 3),
      { level: 2, definitionId: "domain.arcana.cinder-grasp" },
    );
    expect(() =>
      selectProgressionDomainCard(leveled, {
        level: 3,
        definitionId: "domain.arcana.cinder-grasp",
      }),
    ).toThrow("domain-card-already-owned");
  });
});

describe("a homebrew card in play", () => {
  it("is the same instance a level-up creates, so the runtime cannot tell them apart", () => {
    const byRules = cardOf(
      selectProgressionDomainCard(
        setCharacterLevel(createTestPlayerCharacterRecord(), 2),
        { level: 2, definitionId: "domain.arcana.cinder-grasp", destination: "vault" },
      ),
      "domain.arcana.cinder-grasp",
    )!;
    const asHomebrew = cardOf(
      addHomebrewDomainCard(
        createTestPlayerCharacterRecord(),
        "domain.arcana.cinder-grasp",
      ).record,
      "domain.arcana.cinder-grasp",
    )!;
    expect({ ...asHomebrew, id: byRules.id }).toEqual(byRules);
  });

  it("is never read by the card runtime", () => {
    const directory = join(process.cwd(), "lib/card-runtime");
    const mentions = readdirSync(directory)
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
      .filter((file) =>
        /homebrew/i.test(readFileSync(join(directory, file), "utf8")),
      );
    expect(mentions).toEqual([]);
  });

  it("is recalled for its Recall Cost and held to the Loadout limit", () => {
    const { record, instanceId } = addHomebrewDomainCard(
      createTestPlayerCharacterRecord(),
      "domain.arcana.cinder-grasp",
    );
    const { character } = projectPlayerCharacterRecord(record, "en", context);
    const recalled = recallDomainCard({
      character,
      cards: record.cards,
      incomingInstanceId: instanceId,
    });
    expect(recalled.character.marked.stress).toBe(character.marked.stress + 1);
    expect(
      recalled.cards.find((card) => card.id === instanceId)!.location,
    ).toEqual({ kind: "domain", zone: "loadout" });

    const full = addHomebrewDomainCard(
      { ...record, cards: recalled.cards },
      BOOK_OF_AVA,
    );
    const fullCharacter = projectPlayerCharacterRecord(full.record, "en", context).character;
    expect(() =>
      recallDomainCard({
        character: fullCharacter,
        cards: full.record.cards,
        incomingInstanceId: full.instanceId,
      }),
    ).toThrow();
  });
});

describe("a rule that counts Loadout cards of a Domain", () => {
  it("counts homebrew cards: Splendor-Touched raises the Severe threshold with four", () => {
    const splendor = [
      "domain.splendor.splendor-touched",
      "domain.splendor.bolt-beacon",
      "domain.splendor.mending-touch",
      "domain.splendor.reassurance",
    ];
    let record = createVouchedTestPlayerCharacterRecord();
    const ids: string[] = [];
    for (const definitionId of splendor) {
      const added = addHomebrewDomainCard(record, definitionId);
      record = added.record;
      ids.push(added.instanceId);
    }
    const severe = (cards: PlayerCharacterRecord["cards"]) => {
      const { character } = projectPlayerCharacterRecord({ ...record, cards }, "en", context);
      return resolvePlayerCharacterStatsWithCards(character, cards).severeThreshold.value;
    };
    // Everything else leaves the Loadout so the four fit under the limit.
    const others = Object.fromEntries(
      record.cards
        .filter((card) => card.location.kind === "domain" && card.location.zone === "loadout")
        .map((card) => [card.id, "vault" as const]),
    );
    const place = (inLoadout: string[]) =>
      rearrangeDomainCardsForRest(record.cards, {
        ...others,
        ...Object.fromEntries(inLoadout.map((id) => [id, "loadout" as const])),
      });

    const three = severe(place(ids.slice(0, 3)));
    const four = severe(place(ids));
    expect(four).toBe(three + 3);
  });
});

describe("a permanent-Vault card added as homebrew", () => {
  const vitality = () => {
    const { record, instanceId } = addHomebrewDomainCard(
      createVouchedTestPlayerCharacterRecord(),
      "domain.blade.vitality",
    );
    const { character } = projectPlayerCharacterRecord(record, "en", context);
    const cards = mutateCardState({
      character,
      cards: record.cards,
      instanceId,
      featureId: "main",
      stateId: "benefits",
      operation: "set",
      value: ["stress-slot", "damage-thresholds"],
    });
    return { record: validatePlayerCharacterRecord({ ...record, cards }, context), instanceId };
  };
  const stats = (record: PlayerCharacterRecord) => {
    const { character, cards } = projectPlayerCharacterRecord(record, "en", context);
    return resolvePlayerCharacterStatsWithCards(character, cards);
  };

  it("projects its chosen benefits from the Vault and stops when removed", () => {
    const before = stats(createVouchedTestPlayerCharacterRecord());
    const { record, instanceId } = vitality();
    const withCard = stats(record);

    expect(withCard.maxStress.value).toBe(before.maxStress.value + 1);
    expect(withCard.majorThreshold.value).toBe(before.majorThreshold.value + 2);
    expect(withCard.severeThreshold.value).toBe(before.severeThreshold.value + 2);
    expect(withCard.maxHp.value).toBe(before.maxHp.value);

    const removed = stats(removeHomebrewDomainCard(record, instanceId));
    expect(removed.maxStress.value).toBe(before.maxStress.value);
    expect(removed.majorThreshold.value).toBe(before.majorThreshold.value);
  });

  it("cannot be recalled or moved to the Loadout", () => {
    const { record, instanceId } = vitality();
    const { character } = projectPlayerCharacterRecord(record, "en", context);
    expect(() =>
      recallDomainCard({ character, cards: record.cards, incomingInstanceId: instanceId }),
    ).toThrow();
    expect(() =>
      rearrangeDomainCardsForRest(record.cards, { [instanceId]: "loadout" }),
    ).toThrow();
  });

  it("keeps its benefits through a file round trip", () => {
    const { record } = vitality();
    const loaded = planCharacterImport(
      JSON.parse(serializePlayerCharacterRecord(record, context)),
      context,
    );
    expect(loaded.report).toEqual([]);
    expect(stats(loaded.record).maxStress.value).toBe(stats(record).maxStress.value);
  });
});

describe("removing a homebrew Domain Card", () => {
  it("removes the entry and the instance from the Vault", () => {
    const before = createTestPlayerCharacterRecord();
    const { record, instanceId } = addHomebrewDomainCard(before, BOOK_OF_AVA);
    expect(removeHomebrewDomainCard(record, instanceId)).toEqual(before);
  });

  it("refuses a card in the Loadout and a card that is not homebrew", () => {
    const { record, instanceId } = addHomebrewDomainCard(
      createTestPlayerCharacterRecord(),
      BOOK_OF_AVA,
    );
    const inLoadout = {
      ...record,
      cards: record.cards.map((card) =>
        card.id === "wall-walk"
          ? { ...card, location: { kind: "domain" as const, zone: "vault" as const } }
          : card.id === instanceId
            ? { ...card, location: { kind: "domain" as const, zone: "loadout" as const } }
            : card,
      ),
    };
    expect(code(() => removeHomebrewDomainCard(inLoadout, instanceId))).toBe(
      "card-not-in-vault",
    );
    expect(code(() => removeHomebrewDomainCard(record, "pick-and-pull"))).toBe(
      "not-homebrew",
    );
  });
});

describe("homebrew in exported and loaded files", () => {
  const withHomebrew = () =>
    addHomebrewDomainCard(createVouchedTestPlayerCharacterRecord(), BOOK_OF_AVA);

  it("round-trips through JSON and through a clone", () => {
    const { record } = withHomebrew();
    expect(
      parsePlayerCharacterRecord(serializePlayerCharacterRecord(record, context), context),
    ).toEqual(record);
    expect(planCharacterImport(record, context)).toEqual({ record, report: [] });

    const clone = clonePlayerCharacter(record, "[Clone]", []);
    expect(clone.homebrew).toEqual(record.homebrew);
    expect(clone.cards).toEqual(record.cards);
  });

  it("completes an entry written by hand", () => {
    const base = createVouchedTestPlayerCharacterRecord();
    const plan = planCharacterImport(
      {
        ...base,
        homebrew: { vault: [{ definitionId: BOOK_OF_AVA, cardInstanceId: null }] },
      },
      context,
    );
    const card = cardOf(plan.record, BOOK_OF_AVA)!;
    expect(plan.report).toEqual([]);
    expect(card.location).toEqual({ kind: "domain", zone: "vault" });
    expect(plan.record.homebrew.vault).toEqual([
      { definitionId: BOOK_OF_AVA, cardInstanceId: card.id },
    ]);
  });

  it("lists and drops entries it cannot accept", () => {
    const base = createVouchedTestPlayerCharacterRecord();
    const plan = planCharacterImport(
      {
        ...base,
        homebrew: {
          vault: [
            { definitionId: "domain.none.nothing", cardInstanceId: null },
            { definitionId: "class.bard", cardInstanceId: null },
            { definitionId: "domain.arcana.rune-ward", cardInstanceId: null },
            { definitionId: BOOK_OF_AVA, cardInstanceId: null },
          ],
        },
      },
      context,
    );
    expect(plan.report.map((entry) => [entry.kind, entry.path, entry.definitionId])).toEqual([
      ["homebrew-rejected", "homebrew.vault.0", "domain.none.nothing"],
      ["homebrew-rejected", "homebrew.vault.1", "class.bard"],
      ["homebrew-rejected", "homebrew.vault.2", "domain.arcana.rune-ward"],
    ]);
    expect(plan.record.homebrew.vault.map((entry) => entry.definitionId)).toEqual([
      BOOK_OF_AVA,
    ]);
    expect(plan.record.cards).toHaveLength(base.cards.length + 1);
  });

  it("empties a section that is not a list of entries", () => {
    const plan = planCharacterImport(
      { ...createVouchedTestPlayerCharacterRecord(), homebrew: { vault: "all" } },
      context,
    );
    expect(plan.record.homebrew).toEqual({ vault: [] });
    expect(plan.report.map((entry) => entry.kind)).toEqual(["homebrew-rejected"]);
  });
});

describe("a card in the file that no section vouches for", () => {
  const stray = (id: string, definitionId: string, zone: "vault" | "loadout" = "vault") =>
    createCharacterCardInstance({
      id,
      definitionId,
      location: { kind: "domain", zone },
    });
  const withStray = (...cards: ReturnType<typeof stray>[]) => {
    const base = createVouchedTestPlayerCharacterRecord();
    return { ...base, cards: [...base.cards, ...cards] };
  };

  it("is listed and left out unless the player keeps it as homebrew", () => {
    const file = withStray(stray("stray", BOOK_OF_AVA));
    const plan = planCharacterImport(file, context);

    expect(plan.report).toEqual([
      {
        kind: "unvouched-card",
        path: `cards.${file.cards.length - 1}`,
        definitionId: BOOK_OF_AVA,
        original: file.cards.at(-1),
        cardInstanceId: "stray",
        keepable: true,
      },
    ]);
    expect(cardOf(plan.record, BOOK_OF_AVA)).toBeUndefined();
    expect(plan.record.homebrew.vault).toEqual([]);

    const kept = planCharacterImport(file, context, {
      keepAsHomebrew: new Set(["stray"]),
    });
    expect(kept.report).toEqual([]);
    expect(cardOf(kept.record, BOOK_OF_AVA)).toEqual(file.cards.at(-1));
    expect(kept.record.homebrew.vault).toEqual([
      { definitionId: BOOK_OF_AVA, cardInstanceId: "stray" },
    ]);
  });

  it("keeps only the cards the player chose", () => {
    const file = withStray(
      stray("one", BOOK_OF_AVA),
      stray("two", ARCANE_REFLECTION),
    );
    const plan = planCharacterImport(file, context, {
      keepAsHomebrew: new Set(["two"]),
    });
    expect(plan.report.map((entry) => entry.cardInstanceId)).toEqual(["one"]);
    expect(plan.record.homebrew.vault).toEqual([
      { definitionId: ARCANE_REFLECTION, cardInstanceId: "two" },
    ]);
  });

  it("cannot keep a card of another family or a second copy of a card", () => {
    const base = createVouchedTestPlayerCharacterRecord();
    const file = {
      ...base,
      cards: [
        ...base.cards,
        createCharacterCardInstance({
          id: "extra-class",
          definitionId: "class.bard",
          location: { kind: "always" },
        }),
        stray("copy", "domain.arcana.rune-ward"),
      ],
    };
    const plan = planCharacterImport(file, context, {
      keepAsHomebrew: new Set(["extra-class", "copy"]),
    });
    expect(
      plan.report.map((entry) => [entry.kind, entry.cardInstanceId, entry.keepable]),
    ).toEqual([
      ["unvouched-card", "extra-class", false],
      ["unvouched-card", "copy", false],
    ]);
    expect(plan.record.cards).toEqual(base.cards);
    expect(plan.record.homebrew.vault).toEqual([]);
  });

  it("does not touch a card a rules slot or a homebrew entry vouches for", () => {
    const { record } = addHomebrewDomainCard(
      createVouchedTestPlayerCharacterRecord(),
      BOOK_OF_AVA,
    );
    expect(planCharacterImport(record, context)).toEqual({ record, report: [] });
  });
});
