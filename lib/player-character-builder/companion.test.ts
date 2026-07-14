import { describe, expect, it } from "vitest";
import {
  companionCreationProgress,
  hasBeastboundCompanion,
} from "@/lib/player-character-builder/companion";
import {
  clearMulticlassSubchoice,
  selectFoundation,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  confirmPrimaryClassChange, selectPrimaryClass,
  setCharacterLevel,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import { createEmptyPlayerCharacterRecord } from "@/lib/player-character-record";
import { createRangerCompanion } from "@/lib/ranger-companion";

describe("Beastbound Companion creation", () => {
  it("appears only for the selected Beastbound Foundation", () => {
    const ranger = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    const beastbound = selectFoundation(ranger, "subclass.ranger.beastbound.foundation");
    expect(hasBeastboundCompanion(ranger)).toBe(false);
    expect(hasBeastboundCompanion(beastbound)).toBe(true);
    expect(hasBeastboundCompanion(selectFoundation(beastbound, "subclass.ranger.wayfinder.foundation"))).toBe(false);
    expect(hasBeastboundCompanion(confirmPrimaryClassChange(beastbound, "class.druid"))).toBe(false);
  });

  it("does not count whitespace and updates after correcting a field", () => {
    const companion = createRangerCompanion();
    expect(companionCreationProgress(null)).toEqual({ filled: 0, total: 5, complete: false });
    const partial = { ...companion, name: "Niffler", type: "  " };
    expect(companionCreationProgress(partial)).toEqual({ filled: 1, total: 5, complete: false });
    const complete = {
      ...partial,
      type: "Fox",
      experiences: companion.experiences.map((experience) => ({ ...experience, name: "Scout" })),
      attackDescription: "Bite",
    };
    expect(companionCreationProgress(complete)).toEqual({ filled: 5, total: 5, complete: true });
    expect(companionCreationProgress({ ...complete, attackDescription: " " }).complete).toBe(false);
  });

  it("recognizes a valid Ranger multiclass but not an orphaned Foundation", () => {
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.bard");
    record = selectFoundation(record, "subclass.bard.troubadour.foundation");
    record = setCharacterLevel(record, 5);
    record = startMulticlassAdvancement(record, { level: 5, slot: 0, sourceTier: 3 });
    record = selectMulticlassClass(record, { level: 5, slot: 0, sourceTier: 3, definitionId: "class.ranger" });
    record = selectMulticlassDomain(record, { level: 5, slot: 0, sourceTier: 3, domain: "Bone" });
    record = selectMulticlassFoundation(record, { level: 5, slot: 0, sourceTier: 3, definitionId: "subclass.ranger.beastbound.foundation" });
    expect(hasBeastboundCompanion(record)).toBe(true);
    const orphaned = clearMulticlassSubchoice(record, { level: 5, slot: 0, sourceTier: 3, field: "class" });
    expect(hasBeastboundCompanion(orphaned)).toBe(false);
  });
});
