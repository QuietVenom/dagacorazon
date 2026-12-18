import { beforeAll, describe, expect, it } from "vitest";
import { getCards } from "@/lib/card-catalog";
import {
  createCharacterCardInstance,
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type { Language } from "@/lib/i18n-core";
import { resourceLanguage } from "@/lib/i18n-core";
import { projectPlayerCharacterRecord } from "@/lib/player-character-record";
import { createRangerCompanion, resolveRangerCompanion } from "@/lib/ranger-companion";
import { filledTemplate } from "@/lib/pdf-sheet/fields";
import { layoutCharacterSheet, type SheetSource } from "@/lib/pdf-sheet/layout";
import { REPEATED_SHEETS, cardsPerSheet } from "@/lib/pdf-sheet/template";
import { openTestTemplate } from "@/lib/pdf-sheet/test-support";
import type { TextMeasure } from "@/lib/pdf-sheet/text";
import type { SheetPage } from "@/lib/pdf-sheet/types";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

let measure: TextMeasure;
beforeAll(async () => {
  measure = (await openTestTemplate()).measure;
});

function source(
  language: Language = "en",
  change: (source: SheetSource) => SheetSource = (value) => value,
): SheetSource {
  const hydrated = projectPlayerCharacterRecord(
    createTestPlayerCharacterRecord(),
    resourceLanguage(language),
    { equipment: createTestPlayerCharacterDefinitions().equipment },
  );
  return change({
    character: hydrated.character,
    cards: hydrated.cards,
    companion: null,
    language,
    measure,
  });
}

const page = <Kind extends SheetPage["kind"]>(pages: SheetPage[], kind: Kind) =>
  pages.find((entry) => entry.kind === kind) as Extract<SheetPage, { kind: Kind }>;

const vaultCards = (count: number): CharacterCardInstance[] =>
  getCards("en", { family: "domain" })
    .filter((card) => card.family === "domain" && !card.loadoutPolicy.vaultPermanent)
    .slice(0, count)
    .map((card, index) =>
      createCharacterCardInstance({
        id: `extra-${index}`,
        definitionId: card.id,
        location: { kind: "domain", zone: "vault" },
      }),
    );

const withVault = (count: number) => (value: SheetSource): SheetSource => ({
  ...value,
  cards: [
    ...value.cards.filter((card) => card.location.kind !== "domain"),
    ...vaultCards(count),
  ],
});

describe("layoutCharacterSheet", () => {
  it("orders the sheets: main, heritage, domain cards, details, play guide", () => {
    const { pages, leftOut } = layoutCharacterSheet(source());
    expect(pages.map((entry) => entry.kind)).toEqual([
      "main",
      "heritage",
      "domainCards",
      "details",
      "playGuide",
    ]);
    expect(leftOut).toEqual([]);
  });

  it("writes the identity and the numbers the Sheet shows", () => {
    const value = source();
    const stats = resolvePlayerCharacterStatsWithCards(value.character, value.cards);
    const main = page(layoutCharacterSheet(value).pages, "main");
    expect(main).toMatchObject({
      name: "Aster Vale",
      pronouns: "they / them",
      classAndSubclass: "Sorcerer · Primal Origin — Foundation",
      level: "1",
      domains: ["Arcana", "Midnight"],
      evasion: String(stats.evasion.value),
      majorThreshold: String(stats.majorThreshold.value),
      severeThreshold: String(stats.severeThreshold.value),
      hitPointMaximum: String(stats.maxHp.value),
      stressMaximum: String(stats.maxStress.value),
      proficiency: stats.proficiency.value,
    });
    expect(main.traits.instinct).toBe("+2");
    expect(main.traits.strength).toBe("-1");
    expect(main.experiences).toEqual([
      { name: "Read the Room", bonus: "+2" },
      { name: "Keeper of Old Magic", bonus: "+2" },
    ]);
    expect(main.primaryWeapon?.name).toBeTruthy();
    expect(main.hopeFeature.text).toMatch(/^Volatile Magic: /);
  });

  it("puts the Loadout on the heritage sheet and the Vault on a domain cards sheet", () => {
    const { pages } = layoutCharacterSheet(source());
    expect(page(pages, "heritage").loadout.map((card) => [card.name, card.inVault])).toEqual([
      ["Rune Ward", false],
      ["Arcana-Touched", false],
      ["Unleash Chaos", false],
      ["Wall Walk", false],
    ]);
    expect(page(pages, "domainCards").cards).toMatchObject([
      { name: "Pick and Pull", domain: "Midnight", type: "Ability", inVault: true },
    ]);
  });

  it("leaves every Hit Point, Stress, Hope, Armor Slot, and use unmarked", () => {
    const marks = filledTemplate(layoutCharacterSheet(source()))
      .values.filter((value) => value.kind === "check")
      .map((value) => value.name)
      .filter((name) => /^(hp_|stress_|hope_|armor_slot_)|_marked$|_used_/.test(name));
    expect(marks).toEqual([]);
  });

  it("marks the Vault and each subclass card's tier", () => {
    const names = filledTemplate(layoutCharacterSheet(source()))
      .values.filter((value) => value.kind === "check")
      .map((value) => value.name);
    expect(names).toContain("domain_card_archived_vault_0_L");
    expect(names).toContain("subclass_foundation_1");
    expect(names.filter((name) => name.includes("archived_loadout"))).toEqual([]);
  });

  it("gets no domain cards sheet with nothing outside the Loadout", () => {
    const { pages } = layoutCharacterSheet(source("en", withVault(0)));
    expect(pages.map((entry) => entry.kind)).toEqual(["main", "heritage", "details", "playGuide"]);
  });

  it("repeats the domain cards sheet as the cards need", () => {
    const perSheet = cardsPerSheet("domainCards");
    const { pages } = layoutCharacterSheet(source("en", withVault(perSheet + 1)));
    const sheets = pages.filter((entry) => entry.kind === "domainCards");
    expect(sheets.map((sheet) => sheet.cards.length)).toEqual([perSheet, 1]);
    const { values, keptPages } = filledTemplate({ title: "", pages, leftOut: [] });
    expect(keptPages).toEqual([0, 1, 3, 4, 17, 18]);
    expect(values.map((value) => value.name)).toContain("domain_card_name_vault_0_L_p2");
  });

  it("names the cards that had no room past the template's copies", () => {
    const room = cardsPerSheet("domainCards") * REPEATED_SHEETS.domainCards.copies;
    const { pages, leftOut } = layoutCharacterSheet(source("en", withVault(room + 2)));
    expect(pages.filter((entry) => entry.kind === "domainCards")).toHaveLength(
      REPEATED_SHEETS.domainCards.copies,
    );
    expect(leftOut).toHaveLength(2);
    expect(leftOut.every((name) => typeof name === "string" && name !== "")).toBe(true);
  });

  it("sends a class feature that does not fit its box whole to a features sheet", () => {
    const long = "A long rule. ".repeat(80).trim();
    const { pages } = layoutCharacterSheet(
      source("en", (value) => ({
        ...value,
        character: {
          ...value.character,
          features: value.character.features.map((feature) =>
            feature.card?.featureId === "channel-raw-power"
              ? { ...feature, description: long }
              : feature,
          ),
        },
      })),
    );
    const main = page(pages, "main");
    expect(main.classFeatures.some((feature) => feature.text.includes("A long rule."))).toBe(false);
    expect(page(pages, "features").features).toMatchObject([
      { name: "Channel Raw Power", type: "Class", text: { text: long, whole: true } },
    ]);
  });

  it("sends Experiences past the fifth to a features sheet", () => {
    const { pages } = layoutCharacterSheet(
      source("en", (value) => ({
        ...value,
        character: {
          ...value.character,
          experiences: Array.from({ length: 6 }, (_, index) => ({
            id: `experience-${index}`,
            name: `Experience ${index + 1}`,
            modifier: 2,
          })),
        },
      })),
    );
    expect(page(pages, "main").experiences).toHaveLength(5);
    expect(page(pages, "features").features).toMatchObject([
      { name: "Experience 6", type: "Experience", text: { text: "+2" } },
    ]);
  });

  it("gives the Ranger Companion its own sheet, after the heritage sheet", () => {
    const base = createRangerCompanion();
    const companion = resolveRangerCompanion(
      {
        ...base,
        name: "Bramble",
        type: "Fox",
        attackDescription: "Bite",
        training: [{ optionId: "aware" }, { optionId: "aware" }, { optionId: "resilient" }],
      },
      { level: 4, joinedAtLevel: 1 },
    );
    const { pages } = layoutCharacterSheet(
      source("es", (value) => ({ ...value, companion })),
    );
    expect(pages.map((entry) => entry.kind).slice(0, 3)).toEqual([
      "main",
      "heritage",
      "companion",
    ]);
    const sheet = page(pages, "companion");
    expect(sheet).toMatchObject({
      name: "Bramble",
      type: "Fox",
      evasion: "14",
      stressMaximum: "4",
      attack: "Bite",
      range: "Cuerpo a cuerpo",
      damageType: "Físico",
      damageDie: 6,
    });
    // Every training is written, in the app's language; only the ones taken are marked.
    expect(sheet.training.map((entry) => [entry.name, entry.marks])).toEqual([
      ["Inteligente", 0],
      ["Luz en la oscuridad", 0],
      ["Consuelo animal", 0],
      ["Blindado", 0],
      ["Feroz", 0],
      ["Resiliente", 1],
      ["Vinculado", 0],
      ["Alerta", 2],
    ]);
    expect(sheet.training.every((entry) => entry.text.whole)).toBe(true);
  });

  it.each(["en", "es", "pt"] as const)(
    "fits every training's text in its box in %s",
    (language) => {
      const companion = resolveRangerCompanion(createRangerCompanion(), 1);
      const { pages } = layoutCharacterSheet(
        source(language, (value) => ({ ...value, companion })),
      );
      const cut = page(pages, "companion")
        .training.filter((entry) => !entry.text.whole)
        .map((entry) => entry.name);
      expect(cut).toEqual([]);
    },
  );

  it("gives no companion sheet to a character without a Companion", () => {
    const { pages } = layoutCharacterSheet(source());
    expect(pages.some((entry) => entry.kind === "companion")).toBe(false);
  });

  it("writes the content in the app's language", () => {
    const { pages } = layoutCharacterSheet(source("es"));
    const main = page(pages, "main");
    expect(main.classAndSubclass).toBe("Hechicero · Origen primigenio — Fundación");
    expect(main.domains).toEqual(["Arcana", "Medianoche"]);
    expect(page(pages, "domainCards").cards[0].type).toBe("Habilidad");
  });

  it("writes the narrative on the details sheet", () => {
    const { pages } = layoutCharacterSheet(
      source("en", (value) => ({
        ...value,
        character: {
          ...value.character,
          notes: "Owes the innkeeper.",
          narrative: {
            descriptionDetails: [{ key: "eyes", text: "Grey" }],
            background: "Raised by the sea.",
            connections: [],
            responses: [
              {
                kind: "connection",
                question: "Who do you trust?",
                customQuestion: false,
                answer: "No one.",
                sourceClassName: "Sorcerer",
                currentClass: true,
              },
            ],
          },
        },
      })),
    );
    const details = page(pages, "details");
    expect(details.description.eyes.text).toBe("Grey");
    expect(details.notes.text).toBe("Owes the innkeeper.");
    expect(details.background[0].answer.text).toBe("Raised by the sea.");
    expect(details.connections[0]).toMatchObject({
      question: { text: "Who do you trust?" },
      answer: { text: "No one." },
    });
  });
});
