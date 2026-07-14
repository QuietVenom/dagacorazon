import { describe, expect, it } from "vitest";
import { getCards } from "@/lib/card-catalog";
import { resolvePlayerCharacterStatsWithCards } from "@/lib/card-runtime";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import type { PlayerDomain } from "@/lib/player-character";
import {
  acquiredExperiences,
  multiclassDomainsAt,
} from "@/lib/player-character-acquisition";
import {
  advancementOptionStatus,
  assessPlayerCharacter,
} from "@/lib/player-character-assessment";
import {
  clearDomainGrant,
  clearProgressionAdvancement,
  confirmPrimaryClassChange,
  selectAdditionalDomainAdvancement,
  selectDomainGrant,
  selectFoundation,
  selectInitialDomainCard,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  selectPrimaryClass,
  selectProgressionDomainCard,
  selectSubclassAdvancement,
  setCharacterLevel,
  setProgressionAdvancement,
  setTierExperience,
  setInitialExperience,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import {
  createEmptyPlayerCharacterRecord,
  migratePlayerCharacterRecord,
  parsePlayerCharacterRecord,
  projectPlayerCharacterRecord,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

const context = { equipment: equipmentDefinitions };
const SOK = "subclass.wizard.school-of-knowledge";

function character(classId: string, foundationId: string, level = 1) {
  let record = createEmptyPlayerCharacterRecord({});
  record = selectPrimaryClass(record, classId);
  record = selectFoundation(record, foundationId);
  record = setInitialExperience(record, 0, "First");
  record = setInitialExperience(record, 1, "Second");
  return setCharacterLevel(record, level);
}

/** A not-yet-owned Domain Card of `domain` at exactly `level`. */
function domainCard(
  record: PlayerCharacterRecord,
  domain: PlayerDomain,
  level: number,
): string {
  const owned = new Set(record.cards.map((card) => card.definitionId));
  const card = getCards("en", { family: "domain" }).find(
    (candidate) =>
      candidate.family === "domain" &&
      candidate.domain === domain &&
      candidate.level === level &&
      !owned.has(candidate.id),
  );
  if (!card) throw new Error(`no ${domain} card at Level ${level}`);
  return card.id;
}

const status = (record: PlayerCharacterRecord, id: string) =>
  assessPlayerCharacter(record, context).nodes.find((node) => node.id === id)
    ?.status;

const resolved = (record: PlayerCharacterRecord) => {
  const projected = projectPlayerCharacterRecord(record, "en", context);
  return resolvePlayerCharacterStatsWithCards(
    projected.character,
    projected.cards,
  );
};

function multiclass(
  record: PlayerCharacterRecord,
  level: number,
  classId: string,
  domain: PlayerDomain,
  foundationId: string,
) {
  const input = { level, slot: 0 as const, sourceTier: 3 as const };
  let next = startMulticlassAdvancement(record, input);
  next = selectMulticlassClass(next, { ...input, definitionId: classId });
  next = selectMulticlassDomain(next, { ...input, domain });
  return selectMulticlassFoundation(next, {
    ...input,
    definitionId: foundationId,
  });
}

describe("Experience improvements respect acquisition chronology", () => {
  it("rejects improving an Experience gained at a later Level", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 8);
    record = setTierExperience(record, 5, "Level five");
    const future = record.progression.levels[3].tierExperienceId!;
    const [first] = record.creation.experienceIds;
    const before = structuredClone(record);

    expect(acquiredExperiences(record, 2).map((item) => item.id)).not.toContain(
      future,
    );
    expect(() =>
      setProgressionAdvancement(record, 2, 0, {
        kind: "experiences",
        sourceTier: 2,
        experienceIds: [first, future],
      }),
    ).toThrow("experience-not-yet-acquired");
    expect(record).toEqual(before);
  });

  it("allows the same Level's Tier Experience", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 5);
    record = setTierExperience(record, 5, "Level five");
    const current = record.progression.levels[3].tierExperienceId!;
    const [first] = record.creation.experienceIds;

    record = setProgressionAdvancement(record, 5, 0, {
      kind: "experiences",
      sourceTier: 3,
      experienceIds: [first, current],
    });
    expect(status(record, "level:5.advancement.0")).toBe("complete");
  });

  it("keeps a legacy future reference correctable and without effect", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 8);
    record = setTierExperience(record, 5, "Level five");
    const future = record.progression.levels[3].tierExperienceId!;
    const [first] = record.creation.experienceIds;
    const legacy = validatePlayerCharacterRecord({
      ...record,
      progression: {
        levels: record.progression.levels.map((entry) =>
          entry.level === 2
            ? {
                ...entry,
                advancements: [
                  {
                    kind: "experiences",
                    sourceTier: 2,
                    experienceIds: [first, future],
                  },
                  null,
                ],
              }
            : entry,
        ),
      },
    });

    expect(status(legacy, "level:2.advancement.0")).toBe("invalid");
    const experiences = projectPlayerCharacterRecord(legacy, "en", context)
      .character.experiences;
    expect(experiences.every((experience) => experience.modifier === 2)).toBe(
      true,
    );
    expect(() => clearProgressionAdvancement(legacy, 2, 0)).not.toThrow();
  });

  it("lets two source Tiers improve the same Experiences", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 5);
    const [first, second] = record.creation.experienceIds as [string, string];
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "experiences",
      sourceTier: 2,
      experienceIds: [first, second],
    });
    record = setProgressionAdvancement(record, 5, 1, {
      kind: "experiences",
      sourceTier: 3,
      experienceIds: [first, second],
    });
    expect(
      projectPlayerCharacterRecord(record, "en", context).character.experiences
        .map((experience) => experience.modifier),
    ).toEqual([4, 4]);
  });
});

describe("Domain acquisitions share historical eligibility", () => {
  function bardWithSage() {
    const record = character("class.bard", "subclass.bard.troubadour.foundation", 5);
    return multiclass(
      record,
      5,
      "class.ranger",
      "Sage",
      "subclass.ranger.wayfinder.foundation",
    );
  }

  it("offers the Multiclass Domain in the normal Level slot up to half Level", () => {
    const record = bardWithSage();
    expect([...multiclassDomainsAt(record, 5)]).toEqual(["Sage"]);

    const taken = selectProgressionDomainCard(record, {
      level: 5,
      definitionId: domainCard(record, "Sage", 3),
    });
    expect(status(taken, "level:5.domain-card")).toBe("complete");
    expect(() =>
      selectProgressionDomainCard(record, {
        level: 5,
        definitionId: domainCard(record, "Sage", 4),
      }),
    ).toThrow();
  });

  it("never grants Multiclass access before it was acquired", () => {
    const record = bardWithSage();
    const before = structuredClone(record);
    expect(multiclassDomainsAt(record, 4).size).toBe(0);
    expect(() =>
      selectProgressionDomainCard(record, {
        level: 4,
        definitionId: domainCard(record, "Sage", 1),
      }),
    ).toThrow();
    expect(record).toEqual(before);
  });

  it("applies the same policy to the additional-card Advancement", () => {
    const record = bardWithSage();
    expect(() =>
      selectAdditionalDomainAdvancement(record, {
        level: 4,
        slot: 0,
        sourceTier: 2,
        definitionId: domainCard(record, "Sage", 1),
      }),
    ).toThrow();
    const later = setCharacterLevel(record, 6);
    expect(
      status(
        selectAdditionalDomainAdvancement(later, {
          level: 6,
          slot: 0,
          sourceTier: 2,
          definitionId: domainCard(later, "Sage", 3),
        }),
        "level:6.advancement.0",
      ),
    ).toBe("complete");
  });
});

describe("the additional Domain Card option keeps its Tier's Level cap", () => {
  const bard = (level: number) =>
    character("class.bard", "subclass.bard.troubadour.foundation", level);
  const take = (
    record: PlayerCharacterRecord,
    level: number,
    sourceTier: 2 | 3 | 4,
    cardLevel: number,
  ) =>
    selectAdditionalDomainAdvancement(record, {
      level,
      slot: 0,
      sourceTier,
      definitionId: domainCard(record, "Grace", cardLevel),
    });

  it("limits a leftover Tier 2 option to Level 4 cards", () => {
    const record = bard(6);
    const before = structuredClone(record);
    expect(() => take(record, 6, 2, 5)).toThrow("domain-card-above-tier-cap");
    expect(record).toEqual(before);
    expect(status(take(record, 6, 2, 4), "level:6.advancement.0")).toBe(
      "complete",
    );
    // The same Level 6 card is fine through the Tier 3 option.
    expect(status(take(record, 6, 3, 6), "level:6.advancement.0")).toBe(
      "complete",
    );
  });

  it("frees the card when its Advancement is replaced by another kind", () => {
    const taken = take(bard(6), 6, 3, 6);
    const replaced = setProgressionAdvancement(taken, 6, 0, {
      kind: "stress",
      sourceTier: 3,
    });
    expect(replaced.cards).toHaveLength(taken.cards.length - 1);
    // The same card can be taken again in the other slot.
    const again = selectAdditionalDomainAdvancement(replaced, {
      level: 6,
      slot: 1,
      sourceTier: 3,
      definitionId: domainCard(replaced, "Grace", 6),
    });
    expect(status(again, "level:6.advancement.1")).toBe("complete");
  });

  it("limits a leftover Tier 3 option to Level 7 cards and leaves Tier 4 open", () => {
    const record = bard(9);
    expect(() => take(record, 9, 3, 8)).toThrow("domain-card-above-tier-cap");
    expect(status(take(record, 9, 3, 7), "level:9.advancement.0")).toBe(
      "complete",
    );
    expect(status(take(record, 9, 4, 9), "level:9.advancement.0")).toBe(
      "complete",
    );
  });

  it("still requires the card to be at the character's Level or lower", () => {
    // The cap is an extra limit, not a replacement: Level 5 cannot take Level 7.
    const record = bard(5);
    expect(() => take(record, 5, 3, 7)).toThrow();
    expect(() => take(record, 5, 3, 6)).toThrow();
    expect(status(take(record, 5, 3, 5), "level:5.advancement.0")).toBe(
      "complete",
    );
  });

  it("keeps a saved card above the cap for correction", () => {
    const taken = take(bard(6), 6, 3, 6);
    const legacy = validatePlayerCharacterRecord({
      ...taken,
      progression: {
        levels: taken.progression.levels.map((entry) =>
          entry.level === 6
            ? {
                ...entry,
                advancements: [
                  { ...entry.advancements[0]!, sourceTier: 2 },
                  null,
                ],
              }
            : entry,
        ),
      },
    });
    expect(status(legacy, "level:6.advancement.0")).toBe("invalid");
    expect(legacy.cards).toHaveLength(taken.cards.length);
    expect(() => clearProgressionAdvancement(legacy, 6, 0)).not.toThrow();
  });
});

describe("School of Knowledge grants independent Domain choices", () => {
  const wizard = (level = 1) =>
    character("class.wizard", `${SOK}.foundation`, level);
  const sourceId = (record: PlayerCharacterRecord, tier: string) =>
    record.cards.find((card) => card.definitionId === `${SOK}.${tier}`)!.id;

  it("adds Prepared as a third creation card without touching the other two", () => {
    let record = wizard();
    expect(status(record, "creation.domain-grant.prepared.0")).toBe("pending");
    record = selectInitialDomainCard(record, 0, domainCard(record, "Codex", 1));
    record = selectInitialDomainCard(record, 1, domainCard(record, "Splendor", 1));
    const initial = [...record.creation.domainCardInstanceIds];

    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "foundation"),
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 1),
    });

    expect(status(record, "creation.domain-grant.prepared.0")).toBe("complete");
    expect(record.creation.domainCardInstanceIds).toEqual(initial);
    expect(
      record.cards.filter((card) => card.location.kind === "domain"),
    ).toHaveLength(3);
  });

  it("rejects a card above the acquiring Level and an unknown grant", () => {
    const record = wizard(3);
    const source = sourceId(record, "foundation");
    expect(() =>
      selectDomainGrant(record, {
        sourceCardInstanceId: source,
        featureId: "prepared",
        grantIndex: 0,
        definitionId: domainCard(record, "Codex", 2),
      }),
    ).toThrow();
    expect(() =>
      selectDomainGrant(record, {
        sourceCardInstanceId: source,
        featureId: "adept",
        grantIndex: 0,
        definitionId: domainCard(record, "Codex", 1),
      }),
    ).toThrow("unknown-domain-grant");
    expect(() =>
      selectDomainGrant(record, {
        sourceCardInstanceId: source,
        featureId: "prepared",
        grantIndex: 1,
        definitionId: domainCard(record, "Codex", 1),
      }),
    ).toThrow("unknown-domain-grant");
  });

  function upgraded() {
    let record = wizard(8);
    record = selectSubclassAdvancement(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      definitionId: `${SOK}.specialization`,
    });
    return selectSubclassAdvancement(record, {
      level: 8,
      slot: 0,
      sourceTier: 4,
      definitionId: `${SOK}.mastery`,
    });
  }

  it("adds Accomplished and Brilliant at their acquiring Levels at no Advancement cost", () => {
    let record = upgraded();
    const assessment = assessPlayerCharacter(record, context);
    expect(status(record, "level:5.domain-grant.accomplished.0")).toBe("pending");
    expect(status(record, "level:8.domain-grant.brilliant.0")).toBe("pending");
    // Level 5: Experience, two Advancements, the grant, the normal card.
    expect(assessment.byScope["level:5"].total).toBe(5);
    expect(assessment.byScope["level:6"].total).toBe(3);

    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "specialization"),
      featureId: "accomplished",
      grantIndex: 0,
      definitionId: domainCard(record, "Splendor", 5),
    });
    record = selectProgressionDomainCard(record, {
      level: 5,
      definitionId: domainCard(record, "Codex", 5),
    });
    expect(status(record, "level:5.domain-grant.accomplished.0")).toBe("complete");
    expect(status(record, "level:5.domain-card")).toBe("complete");
    expect(status(record, "level:5.advancement.1")).toBe("pending");
    expect(advancementOptionStatus(record, 5, 1, "domainCard", 3).used).toBe(0);
  });

  it("keeps the card identity on reconfirmation and clears only its own choice", () => {
    let record = upgraded();
    const key = {
      sourceCardInstanceId: sourceId(record, "specialization"),
      featureId: "accomplished",
      grantIndex: 0,
    };
    const definitionId = domainCard(record, "Codex", 3);
    record = selectDomainGrant(record, { ...key, definitionId });
    const instanceId = record.domainGrants[0].cardInstanceId;
    record = selectProgressionDomainCard(record, {
      level: 5,
      definitionId: domainCard(record, "Codex", 5),
    });

    const again = selectDomainGrant(record, { ...key, definitionId });
    expect(again.domainGrants[0].cardInstanceId).toBe(instanceId);
    expect(again.cards).toHaveLength(record.cards.length);

    const cleared = clearDomainGrant(record, key);
    expect(cleared.domainGrants).toEqual([]);
    expect(cleared.cards.some((card) => card.id === instanceId)).toBe(false);
    expect(cleared.progression.levels).toEqual(record.progression.levels);
    expect(status(cleared, "level:5.domain-grant.accomplished.0")).toBe("pending");
  });

  it("rejects a duplicate card and exchanges atomically into a full Loadout", () => {
    let record = wizard(5);
    record = selectSubclassAdvancement(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      definitionId: `${SOK}.specialization`,
    });
    record = selectInitialDomainCard(record, 0, domainCard(record, "Codex", 1));
    record = selectInitialDomainCard(record, 1, domainCard(record, "Splendor", 1));
    for (const level of [2, 3, 4]) {
      record = selectProgressionDomainCard(record, {
        level,
        definitionId: domainCard(record, "Codex", level),
        destination: "loadout",
      });
    }
    const key = {
      sourceCardInstanceId: sourceId(record, "specialization"),
      featureId: "accomplished",
      grantIndex: 0,
    };
    const owned = record.cards.find((card) => card.location.kind === "domain")!;
    expect(() =>
      selectDomainGrant(record, { ...key, definitionId: owned.definitionId }),
    ).toThrow("domain-card-already-owned");

    const incoming = domainCard(record, "Splendor", 2);
    const before = structuredClone(record);
    expect(() =>
      selectDomainGrant(record, {
        ...key,
        definitionId: incoming,
        destination: "loadout",
      }),
    ).toThrow("loadout-exchange-required");
    expect(record).toEqual(before);

    const exchanged = selectDomainGrant(record, {
      ...key,
      definitionId: incoming,
      destination: "loadout",
      outgoingInstanceId: owned.id,
    });
    expect(
      exchanged.cards.find((card) => card.id === owned.id)?.location,
    ).toEqual({ kind: "domain", zone: "vault" });
    expect(
      exchanged.cards.find((card) => card.definitionId === incoming)?.location,
    ).toEqual({ kind: "domain", zone: "loadout" });
    expect(exchanged.marked).toEqual(record.marked);
  });

  it("gives Prepared at the Multiclass Level, not at creation", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 5);
    record = multiclass(record, 5, "class.wizard", "Codex", `${SOK}.foundation`);

    expect(status(record, "creation.domain-grant.prepared.0")).toBeUndefined();
    expect(status(record, "level:5.domain-grant.prepared.0")).toBe("pending");
    const source = sourceId(record, "foundation");
    // Splendor was not the chosen Multiclass Domain.
    expect(() =>
      selectDomainGrant(record, {
        sourceCardInstanceId: source,
        featureId: "prepared",
        grantIndex: 0,
        definitionId: domainCard(record, "Splendor", 1),
      }),
    ).toThrow();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: source,
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Grace", 5),
    });
    expect(status(record, "level:5.domain-grant.prepared.0")).toBe("complete");
  });

  it("hides a grant with its source Level and restores it unchanged", () => {
    let record = upgraded();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "specialization"),
      featureId: "accomplished",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 4),
      destination: "loadout",
    });
    const grant = record.domainGrants[0];
    const card = record.cards.find((item) => item.id === grant.cardInstanceId)!;

    const lowered = setCharacterLevel(record, 4);
    expect(lowered.domainGrants).toEqual([]);
    expect(lowered.cards.some((item) => item.id === card.id)).toBe(false);
    expect(lowered.dormantProgression.domainGrants).toEqual([grant]);
    expect(
      projectPlayerCharacterRecord(lowered, "en", context).cards.some(
        (item) => item.id === card.id,
      ),
    ).toBe(false);
    expect(
      parsePlayerCharacterRecord(serializePlayerCharacterRecord(lowered)),
    ).toEqual(lowered);

    const restored = setCharacterLevel(lowered, 8);
    expect(restored.domainGrants).toEqual([grant]);
    expect(restored.cards.find((item) => item.id === card.id)).toEqual(card);
    expect(restored.dormantProgression.domainGrants).toEqual([]);
  });

  it("parks a grant when the branch changes and returns it with the branch", () => {
    let record = wizard();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "foundation"),
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 1),
    });
    const cardId = record.domainGrants[0].cardInstanceId;

    const war = selectFoundation(
      record,
      "subclass.wizard.school-of-war.foundation",
    );
    expect(war.domainGrants).toEqual([]);
    expect(war.cards.some((card) => card.id === cardId)).toBe(false);
    expect(status(war, "creation.domain-grant.prepared.0")).toBeUndefined();
    expect(war.dormantProgression.domainGrants).toHaveLength(1);

    const back = selectFoundation(war, `${SOK}.foundation`);
    expect(back.domainGrants).toHaveLength(1);
    expect(back.domainGrants[0].cardInstanceId).toBe(cardId);
    expect(back.domainGrants[0].sourceCardInstanceId).toBe(
      sourceId(back, "foundation"),
    );
    expect(status(back, "creation.domain-grant.prepared.0")).toBe("complete");
  });

  it("clears grants on a confirmed Class change", () => {
    let record = wizard();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "foundation"),
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 1),
    });
    const bard = confirmPrimaryClassChange(record, "class.bard");
    expect(bard.domainGrants).toEqual([]);
    expect(bard.dormantProgression.domainGrants).toEqual([]);
    expect(bard.cards.some((card) => card.location.kind === "domain")).toBe(false);
  });

  it("migrates an older Wizard to a pending grant without guessing", () => {
    let current = upgraded();
    current = selectProgressionDomainCard(current, {
      level: 5,
      definitionId: domainCard(current, "Codex", 5),
    });
    const legacy: Record<string, unknown> = { ...current, schemaVersion: 12 };
    delete legacy.domainGrants;
    const dormant: Record<string, unknown> = { ...current.dormantProgression };
    delete dormant.domainGrants;
    legacy.dormantProgression = dormant;

    const { record, migrated } = migratePlayerCharacterRecord(legacy);
    expect(migrated).toBe(true);
    expect(record.cards).toEqual(current.cards);
    expect(record.domainGrants).toEqual([]);
    expect(status(record, "level:5.domain-grant.accomplished.0")).toBe("pending");
  });

  it.each([
    ["an undeclared feature", { featureId: "adept" }],
    ["an out-of-range index", { grantIndex: 1 }],
    ["a source that is not owned", { sourceCardInstanceId: "missing" }],
    ["an unknown key", { extra: true }],
  ])("rejects a grant with %s", (_label, patch) => {
    let record = wizard();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "foundation"),
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 1),
    });
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        domainGrants: [{ ...record.domainGrants[0], ...patch }],
      }),
    ).toThrow("invalid-character-record");
  });

  it("rejects duplicate grant identities", () => {
    let record = wizard();
    record = selectDomainGrant(record, {
      sourceCardInstanceId: sourceId(record, "foundation"),
      featureId: "prepared",
      grantIndex: 0,
      definitionId: domainCard(record, "Codex", 1),
    });
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        domainGrants: [record.domainGrants[0], record.domainGrants[0]],
      }),
    ).toThrow("invalid-character-record");
  });
});

describe("Hit Point and Stress capacity stay within 12", () => {
  const hp = (sourceTier: 2 | 3 | 4) =>
    ({ kind: "hitPoints", sourceTier }) as const;
  const stress = (sourceTier: 2 | 3 | 4) =>
    ({ kind: "stress", sourceTier }) as const;

  it.each([
    ["class.guardian", "subclass.guardian.stalwart.foundation"],
    ["class.seraph", "subclass.seraph.divine-wielder.foundation"],
  ])("%s with 7 base Hit Points cannot reach 13", (classId, foundationId) => {
    let record = character(classId, foundationId, 10);
    record = setProgressionAdvancement(record, 2, 0, hp(2));
    record = setProgressionAdvancement(record, 3, 0, hp(2));
    record = setProgressionAdvancement(record, 5, 0, hp(3));
    record = setProgressionAdvancement(record, 6, 0, hp(3));
    record = setProgressionAdvancement(record, 8, 0, hp(4));
    expect(resolved(record).maxHp.value).toBe(12);

    const before = structuredClone(record);
    expect(() => setProgressionAdvancement(record, 9, 0, hp(4))).toThrow(
      "capacity-limit",
    );
    expect(record).toEqual(before);
    expect(advancementOptionStatus(record, 9, 0, "hitPoints", 4).reason).toBe(
      "capacity",
    );
  });

  it("lets a 5 Hit Point class take all six Hit Point Advancements", () => {
    let record = character("class.bard", "subclass.bard.troubadour.foundation", 10);
    [
      [2, 2], [3, 2], [5, 3], [6, 3], [8, 4], [9, 4],
    ].forEach(([level, tier]) => {
      record = setProgressionAdvancement(record, level, 0, hp(tier as 2 | 3 | 4));
    });
    expect(resolved(record).maxHp.value).toBe(11);
    expect(status(record, "level:9.advancement.0")).toBe("complete");
  });

  it("caps Stress at 12 with all six Stress Advancements", () => {
    let record = character("class.rogue", "subclass.rogue.nightwalker.foundation", 10);
    [
      [2, 2], [3, 2], [5, 3], [6, 3], [8, 4], [9, 4],
    ].forEach(([level, tier]) => {
      record = setProgressionAdvancement(
        record,
        level,
        0,
        stress(tier as 2 | 3 | 4),
      );
    });
    expect(resolved(record).maxStress.value).toBe(12);
  });

  it("reports a legacy thirteenth Hit Point as ineffective without deleting it", () => {
    let record = character("class.guardian", "subclass.guardian.stalwart.foundation", 10);
    [
      [2, 2], [3, 2], [5, 3], [6, 3], [8, 4],
    ].forEach(([level, tier]) => {
      record = setProgressionAdvancement(record, level, 0, hp(tier as 2 | 3 | 4));
    });
    const legacy = validatePlayerCharacterRecord({
      ...record,
      progression: {
        levels: record.progression.levels.map((entry) =>
          entry.level === 9
            ? { ...entry, advancements: [hp(4), null] }
            : entry,
        ),
      },
    });

    expect(status(legacy, "level:8.advancement.0")).toBe("complete");
    expect(status(legacy, "level:9.advancement.0")).toBe("invalid");
    expect(resolved(legacy).maxHp.value).toBe(12);
    expect(
      parsePlayerCharacterRecord(serializePlayerCharacterRecord(legacy))
        .progression.levels[7].advancements[0],
    ).toEqual(hp(4));
    expect(() => clearProgressionAdvancement(legacy, 9, 0)).not.toThrow();
  });

  it("reconciles marks when a capacity Advancement is removed", () => {
    let record = character("class.guardian", "subclass.guardian.stalwart.foundation", 2);
    record = setProgressionAdvancement(record, 2, 0, hp(2));
    record = validatePlayerCharacterRecord({
      ...record,
      marked: { ...record.marked, hp: 8 },
    });

    const cleared = clearProgressionAdvancement(record, 2, 0);
    expect(resolved(cleared).maxHp.value).toBe(7);
    expect(cleared.marked.hp).toBe(7);

    const lowered = setCharacterLevel(record, 1);
    expect(lowered.marked.hp).toBe(7);
    expect(setCharacterLevel(lowered, 2).marked.hp).toBe(7);
  });
});
