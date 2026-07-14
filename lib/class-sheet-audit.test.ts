import { describe, expect, it } from "vitest";
import {
  checkClassSheetAudit,
  impliedAdvancement,
  verifyClassSheetAudit,
} from "@/scripts/card-catalog/class-sheet-audit-check.mjs";
import { RANGER_COMPANION_TRAINING } from "@/lib/ranger-companion";
import audit from "@/resources/character-creation/class-sheet-audit.json";
import definitions from "@/resources/character-creation/definitions.json";
import classes from "@/resources/cards/definitions/classes.json";
import content from "@/resources/character-creation/content/en.json";

const inputs = () => ({
  audit: structuredClone(audit),
  definitions: structuredClone(definitions),
  classCards: structuredClone(classes.cards),
  content: structuredClone(content),
});

describe("creation catalog agrees with the audited class sheets", () => {
  it("matches every verified fact using the committed mapping alone", async () => {
    const result = await verifyClassSheetAudit();
    // 9 classes × (6 + 9 + 9) options, plus Evasion, Hit Points, Domains per
    // class, plus 8 guide-page facts per class.
    expect(result).toEqual({ compared: 9 * 24 + 9 * 3 + 9 * 8, skipped: 0 });
  });

  it("covers the nine core classes and records its provenance", () => {
    expect(Object.keys(audit.levelUp).sort()).toEqual(
      classes.cards.map((card) => card.id).sort(),
    );
    expect(audit.source.classesBeyondCore).toEqual([]);
    expect(audit.source.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(audit.source.pages).toBe(22);
  });

  it("reads a framed pair of boxes as one two-slot choice", () => {
    expect(impliedAdvancement({ advancement: "proficiency", boxes: 2, framed: true })).toEqual({ marks: 1, slotCost: 2 });
    expect(impliedAdvancement({ advancement: "traits", boxes: 3, framed: false })).toEqual({ marks: 3, slotCost: 1 });
  });

  it("fails naming the class, Tier, and option when a limit differs", () => {
    const changed = inputs();
    changed.definitions.advancements.traits.marksBySourceTier["3"] = 2;
    expect(() => checkClassSheetAudit(changed)).toThrow(
      /class\.bard Tier 3 traits: catalog allows 2 mark\(s\) at 1 slot\(s\), sheet shows 3 at 1/,
    );
  });

  it("fails when the additional Domain Card cap differs from the sheet", () => {
    const changed = inputs();
    changed.definitions.advancements.domainCard.cardLevelCapBySourceTier["2"] = 5;
    expect(() => checkClassSheetAudit(changed)).toThrow(
      /Tier 2 domainCard: catalog caps the card at 5, sheet prints 4/,
    );
  });

  it("fails when the catalog offers an option the sheet does not print", () => {
    const changed = inputs();
    (
      changed.definitions.advancements.subclass.marksBySourceTier as Record<
        string,
        number
      >
    )["2"] = 1;
    expect(() => checkClassSheetAudit(changed)).toThrow(
      /Tier 2: catalog offers subclass, sheet does not/,
    );
  });

  it("fails when a class starting value differs", () => {
    const changed = inputs();
    changed.classCards.find((card) => card.id === "class.guardian")!.startingHitPoints = 6;
    expect(() => checkClassSheetAudit(changed)).toThrow(
      /class\.guardian startingHitPoints: catalog has 6, sheet shows 7/,
    );
  });

  it("skips a disputed fact instead of comparing it", () => {
    const changed = inputs();
    const option = changed.audit.levelUp["class.bard"].tiers["2"][0];
    option.status = "disputed";
    option.boxes = 99;
    expect(checkClassSheetAudit(changed)).toEqual({
      compared: 9 * 24 + 9 * 3 + 9 * 8 - 1,
      skipped: 1,
    });
  });

  it("fails without a mapping or without provenance", () => {
    expect(() => checkClassSheetAudit({ ...inputs(), audit: undefined })).toThrow(
      "mapping is missing",
    );
    const noSource = inputs();
    noSource.audit.source.sha256 = "";
    expect(() => checkClassSheetAudit(noSource)).toThrow("lacks its provenance");
  });
});

describe("Companion training limits agree with the audited Companion sheet", () => {
  it("allows each option as many times as the sheet draws boxes", () => {
    const sheet = Object.fromEntries(
      audit.companionTraining.options.map((option) => [option.id, option]),
    );
    expect(Object.keys(sheet).sort()).toEqual(
      Object.keys(RANGER_COMPANION_TRAINING).sort(),
    );
    for (const [id, definition] of Object.entries(RANGER_COMPANION_TRAINING)) {
      expect(sheet[id].status).toBe("verified");
      expect(definition.maximum, id).toBe(sheet[id].boxes);
      expect(definition.label).toBe(sheet[id].name);
    }
  });
});

describe("creation catalog agrees with the audited class guide pages", () => {
  it("covers the nine classes without storing the page wording", () => {
    expect(Object.keys(audit.guides).sort()).toEqual(
      classes.cards.map((card) => card.id).sort(),
    );
    for (const guide of Object.values(audit.guides)) {
      expect(guide.backgroundQuestions).toMatchObject({ count: 3, status: "verified" });
      expect(guide.connectionQuestions.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(JSON.stringify(guide)).not.toContain("?");
    }
  });

  it("fails naming the class when a suggested Trait differs", () => {
    const changed = inputs();
    changed.definitions.classes["class.guardian"].traits.finesse = 1;
    expect(() => checkClassSheetAudit(changed)).toThrow(
      /class\.guardian guide suggestedTraits/,
    );
  });

  it("fails when suggested equipment or a class item differs", () => {
    const weapon = inputs();
    weapon.definitions.classes["class.wizard"].equipment.primaryWeaponDefinitionId =
      "equipment.magic-weapons.dualstaff";
    expect(() => checkClassSheetAudit(weapon)).toThrow(
      /class\.wizard guide primaryWeapon/,
    );
    const item = inputs();
    item.definitions.classes["class.bard"].classItemOptionIds.reverse();
    expect(() => checkClassSheetAudit(item)).toThrow(/class\.bard guide classItems/);
  });

  it("detects a reworded question but ignores typography", () => {
    const typography = inputs();
    typography.content.backgroundQuestions["class.bard"][2] =
      typography.content.backgroundQuestions["class.bard"][2]
        .replace("'", "’")
        .replace(". ", ".  ");
    expect(() => checkClassSheetAudit(typography)).not.toThrow();

    const reworded = inputs();
    reworded.content.connectionQuestions["class.druid"][1] += " Why?";
    expect(() => checkClassSheetAudit(reworded)).toThrow(
      /class\.druid guide connectionQuestions/,
    );
  });

  it("skips a guide fact that is not verified", () => {
    const disputed = inputs();
    disputed.audit.guides["class.seraph"].armor.status = "disputed";
    disputed.definitions.classes["class.seraph"].equipment.armorDefinitionId = "x";
    expect(checkClassSheetAudit(disputed).skipped).toBe(1);
  });
});
