import { PDFCheckBox, PDFDict, PDFName, PDFTextField, type PDFField } from "pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";
import { SUBCLASS_TIERS } from "@/lib/card-types/primitives";
import { filledTemplate } from "@/lib/pdf-sheet/fields";
import {
  BOXES,
  REPEATED_SHEETS,
  SLOTS,
  TEMPLATE_PAGES,
  cardsPerSheet,
} from "@/lib/pdf-sheet/template";
import { openTestTemplate } from "@/lib/pdf-sheet/test-support";
import { PLAYER_CHARACTER_MAX_LEVEL } from "@/lib/player-character-record-types";
import {
  DAMAGE_DIE_STEPS,
  RANGER_COMPANION_TRAINING,
  RANGER_COMPANION_TRAINING_IDS,
  createRangerCompanion,
  rangerCompanionExperienceLimit,
  resolveRangerCompanion,
} from "@/lib/ranger-companion";
import type {
  DomainCardEntry,
  SheetDocument,
  WeaponLine,
} from "@/lib/pdf-sheet/types";

const some = { text: "x", size: 7, whole: true };
const weapon: WeaponLine = { name: "x", traitAndRange: "x", damage: "x", feature: some };
const card = (inVault: boolean): DomainCardEntry => ({
  name: "x",
  domain: "x",
  type: "x",
  recallCost: "1",
  text: some,
  inVault,
});
const times = <Value>(count: number, value: (index: number) => Value): Value[] =>
  Array.from({ length: count }, (_, index) => value(index));

/** A document that writes in every field the app ever fills. */
function fullDocument(): SheetDocument {
  return {
    title: "x",
    leftOut: [],
    pages: [
      {
        kind: "main",
        name: "x",
        pronouns: "x",
        heritage: "x",
        classAndSubclass: "x",
        level: "1",
        domains: times(SLOTS.domains, () => "x"),
        evasion: "1",
        armorScore: "1",
        traits: { agility: "+1", strength: "+1", finesse: "+1", instinct: "+1", presence: "+1", knowledge: "+1" },
        majorThreshold: "1",
        severeThreshold: "1",
        hitPointMaximum: "1",
        stressMaximum: "1",
        hopeFeature: some,
        experiences: times(SLOTS.experiences, () => ({ name: "x", bonus: "+2" })),
        gold: { handfuls: SLOTS.goldHandfuls, bags: SLOTS.goldBags, chest: true },
        proficiency: SLOTS.proficiency,
        hands: 2,
        classFeatures: times(SLOTS.classFeatures, () => some),
        primaryWeapon: weapon,
        secondaryWeapon: weapon,
        armor: { name: "x", baseThresholds: "x", baseScore: "1", feature: some },
        inventory: some,
        carriedWeapons: times(SLOTS.inventoryWeapons, (index) => ({
          ...weapon,
          hands: 2,
          slot: index === 0 ? "primary" : "secondary",
        })),
      },
      {
        kind: "heritage",
        ancestryName: "x",
        ancestryFeatures: times(SLOTS.ancestryFeatures, () => some),
        communityName: "x",
        communityFeature: some,
        subclassCards: times(SLOTS.subclassCards, (index) => ({
          name: "x",
          tier: SUBCLASS_TIERS[index % SUBCLASS_TIERS.length],
          className: "x",
          spellcastTrait: "x",
          text: some,
        })),
        loadout: times(SLOTS.loadoutCards, () => card(true)),
      },
      {
        kind: "companion",
        name: "x",
        type: "x",
        evasion: "10",
        stressMaximum: "3",
        experiences: times(SLOTS.companionExperiences, () => ({ name: "x", bonus: "+2" })),
        attack: "x",
        range: "x",
        damageType: "x",
        damageDie: 6,
        training: RANGER_COMPANION_TRAINING_IDS.map((id) => ({
          name: "x",
          text: some,
          marks: RANGER_COMPANION_TRAINING[id].maximum,
        })),
      },
      ...times(REPEATED_SHEETS.domainCards.copies, () => ({
        kind: "domainCards" as const,
        cards: times(cardsPerSheet("domainCards"), () => card(true)),
      })),
      ...times(REPEATED_SHEETS.features.copies, () => ({
        kind: "features" as const,
        features: times(cardsPerSheet("features"), () => ({ name: "x", type: "x", text: some })),
      })),
      {
        kind: "details",
        pronouns: "x",
        description: { clothes: some, eyes: some, body: some, color: some, attitude: some },
        notes: some,
        background: times(SLOTS.narrativeResponses, () => ({ question: some, answer: some })),
        connections: times(SLOTS.narrativeResponses, () => ({ question: some, answer: some })),
      },
      { kind: "playGuide" },
    ],
  };
}

let fields: Map<string, PDFField>;
let pageCount: number;
beforeAll(async () => {
  const { document } = await openTestTemplate();
  fields = new Map(document.getForm().getFields().map((field) => [field.getName(), field]));
  pageCount = document.getPageCount();
});

const numbers = (field: PDFField, key: string): number[] => {
  const widget = field.acroField.getWidgets()[0];
  const entry = widget.dict.lookup(PDFName.of("MK"));
  const array = entry instanceof PDFDict ? entry.lookup(PDFName.of(key)) : undefined;
  return array ? (array.toString().match(/[\d.]+/g) ?? []).map(Number) : [];
};
const brightness = (rgb: number[]): number =>
  rgb.length === 3 ? 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] : 1;

describe("the character sheet template", () => {
  it("has the pages the declaration lists", () => {
    expect(pageCount).toBe(TEMPLATE_PAGES.length);
  });

  it("has every field the app fills, of the kind it is filled as", () => {
    const { values, keptPages } = filledTemplate(fullDocument());
    expect(keptPages).toEqual(TEMPLATE_PAGES.map((_, index) => index));
    const wrong = values
      .filter((value) => {
        const field = fields.get(value.name);
        return value.kind === "text"
          ? !(field instanceof PDFTextField)
          : !(field instanceof PDFCheckBox);
      })
      .map((value) => value.name);
    expect(wrong).toEqual([]);
  });

  it("draws the Companion's marks as the game counts them", () => {
    const count = (prefix: string) =>
      [...fields.keys()].filter((name) => new RegExp(`^${prefix}\\d+$`).test(name)).length;
    // No more marks than a training can be taken, and no fewer.
    expect(
      RANGER_COMPANION_TRAINING_IDS.map((_, index) => count(`companion_training_${index}_`)),
    ).toEqual(RANGER_COMPANION_TRAINING_IDS.map((id) => RANGER_COMPANION_TRAINING[id].maximum));
    // Stress: what a new Companion has, plus every Resilient.
    const stress =
      resolveRangerCompanion(createRangerCompanion(), 1).maxStress +
      RANGER_COMPANION_TRAINING.resilient.maximum;
    expect([count("companion_stress_"), SLOTS.companionStress]).toEqual([stress, stress]);
    expect(DAMAGE_DIE_STEPS.filter((die) => !fields.has(`companion_die_${die}`))).toEqual([]);
    // Every Experience a Companion can have has a row, so none is dropped.
    expect(SLOTS.companionExperiences).toBe(
      rangerCompanionExperienceLimit(PLAYER_CHARACTER_MAX_LEVEL),
    );
    expect(count("companion_experience_name_")).toBe(SLOTS.companionExperiences);
  });

  it("gives a multi-line field to every text written at a fitted size", () => {
    const single = filledTemplate(fullDocument())
      .values.filter((value) => value.kind === "text" && value.size !== undefined)
      .filter((value) => !(fields.get(value.name) as PDFTextField).isMultiline())
      .map((value) => value.name);
    expect(single).toEqual([]);
  });

  it("draws each box at the size text is fitted to", () => {
    for (const box of Object.values(BOXES)) {
      const field = fields.get(box.field);
      expect(field, box.field).toBeDefined();
      const { width, height } = field!.acroField.getWidgets()[0].getRectangle();
      expect([box.field, Math.round(width), Math.round(height)]).toEqual([
        box.field,
        box.width,
        box.height,
      ]);
    }
  });

  it("writes light text in every field drawn on a dark ground", () => {
    const dark = [...fields.values()].filter(
      (field) => field instanceof PDFTextField && brightness(numbers(field, "BG")) < 0.5,
    );
    expect(dark.length).toBeGreaterThan(0);
    const darkText = dark
      .filter((field) => {
        const color = /([\d.]+) ([\d.]+) ([\d.]+) rg/.exec(
          field.acroField.getDefaultAppearance() ?? "",
        );
        return !color || brightness(color.slice(1).map(Number)) < 0.7;
      })
      .map((field) => field.getName());
    expect(darkText).toEqual([]);
  });
});
