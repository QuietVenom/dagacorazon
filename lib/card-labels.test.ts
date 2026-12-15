import { burdenCopy, burdenLabel } from "@/lib/game-terms";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS, getCard, getCardContent } from "@/lib/card-catalog";
import { translatedCardDocumentErrors } from "@/lib/card-content-localization";
import { cardLabeler, cardVocabulary } from "@/lib/card-labeler";
import { cardLabelKey, englishFeatureLabels, humanizeId } from "@/lib/card-labels";

// What the Sheet used before labels had languages.
const legacyHumanize = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

describe("English control labels", () => {
  it("are what the Sheet showed before: identifiers in words and the definitions' labels", () => {
    for (const card of CARD_DEFINITIONS) {
      for (const feature of card.features) {
        const labels = englishFeatureLabels(feature);
        for (const action of feature.actions) {
          expect(labels[cardLabelKey.action(action.id)]).toBe(legacyHumanize(action.id));
        }
        for (const state of feature.states) {
          expect(labels[cardLabelKey.state(state.id)]).toBe(state.label);
          for (const option of "options" in state ? state.options : []) {
            expect(labels[cardLabelKey.option(state.id, option)]).toBe(legacyHumanize(option));
          }
        }
      }
    }
  });

  it("are served with the English card and read by the labeler", () => {
    const feature = getCardContent("class.guardian", "en")?.content.features.find(
      (item) => item.id === "unstoppable",
    );
    expect(feature?.labels).toBeDefined();
    const definition = CARD_DEFINITIONS.find((card) => card.id === "class.guardian")!;
    const declared = definition.features.find((item) => item.id === "unstoppable")!;
    const labels = cardLabeler("class.guardian", "en");
    expect(labels.language).toBe("en");
    expect(labels.state("unstoppable", declared.states[0])).toBe(declared.states[0].label);
    expect(labels.rollType("spellcast")).toBe("Spellcast Roll");
    expect(getCard("class.guardian", "en")?.englishName).toBeUndefined();
  });

  it("fall back with the card: an untranslated card reads whole in English", () => {
    const untranslated = CARD_DEFINITIONS.find(
      (card) => getCardContent(card.id, "es")?.language === "en",
    );
    // Nothing to check once every card has a Spanish version.
    if (!untranslated) return;
    const labels = cardLabeler(untranslated.id, "es");
    expect(labels.language).toBe("en");
    expect(labels.rollType("spellcast")).toBe("Spellcast Roll");
    expect(getCard(untranslated.id, "es")?.englishName).toBeUndefined();
  });

  it("read each feature of a Mixed Ancestry from the card that owns it", () => {
    const ancestries = CARD_DEFINITIONS.filter((card) => card.family === "ancestry");
    const bottomOwner = ancestries.find((card) =>
      card.features.some((feature) => feature.position === "bottom" && feature.states.length > 0),
    )!;
    const bottom = bottomOwner.features.find(
      (feature) => feature.position === "bottom" && feature.states.length > 0,
    )!;
    const topOwner = ancestries.find((card) => card.id !== bottomOwner.id)!;
    const top = topOwner.features.find((feature) => feature.position === "top")!;
    const labels = cardLabeler(
      {
        id: "mixed",
        definitionId: topOwner.id,
        composition: {
          kind: "mixedAncestry",
          name: "",
          top: { definitionId: topOwner.id, featureId: top.id },
          bottom: { definitionId: bottomOwner.id, featureId: bottom.id },
        },
        location: { kind: "always" },
        states: {},
      },
      "en",
    );
    const english = getCardContent(bottomOwner.id, "en")!.content.features.find(
      (feature) => feature.id === bottom.id,
    )!;
    expect(labels.featureName(bottom.id)).toBe(english.name);
    expect(labels.state(bottom.id, { id: bottom.states[0].id, label: "wrong" })).toBe(
      bottom.states[0].label,
    );
  });

  it("fall back to the identifier in words for a control the card does not declare", () => {
    expect(cardLabeler("class.guardian", "en").action("unstoppable", "not-declared")).toBe(
      humanizeId("not-declared"),
    );
  });
});

describe("shared terms", () => {
  it("follow the glossary in each language", () => {
    expect(cardVocabulary("es").rollType("spellcast")).toBe("Tirada de conjuro");
    expect(cardVocabulary("pt").rollType("damage")).toBe("Rolagem de dano");
    expect(cardVocabulary("es").damageType("Physical")).toBe("Físico");
    expect(cardVocabulary("es").trait("agility")).toBe("Agilidad");
    expect(cardVocabulary("es").target("gm")).toBe("MJ");
    expect(cardVocabulary("en").trait("agility")).toBe("Agility");
  });
  it("names a weapon's Burden and its two values in the three languages", () => {
    for (const text of [burdenLabel, ...Object.values(burdenCopy)]) {
      for (const language of ["en", "es", "pt"] as const) expect(text[language]).toBeTruthy();
    }
    // One word for the field in the Builder, the Sheet, and the Workshop.
    expect(burdenLabel.es).toBe("Carga");
  });

  it("names every card family and Domain Card type in the three languages", async () => {
    const { cardFamilyCopy, domainCardTypeCopy } = await import("@/lib/game-terms");
    const { CARD_FAMILIES, DOMAIN_CARD_TYPES } = await import("@/lib/card-types/primitives");
    for (const family of CARD_FAMILIES) {
      for (const language of ["en", "es", "pt"] as const) expect(cardFamilyCopy[family][language]).toBeTruthy();
    }
    for (const type of DOMAIN_CARD_TYPES) {
      for (const language of ["en", "es", "pt"] as const) expect(domainCardTypeCopy[type][language]).toBeTruthy();
    }
    expect(cardFamilyCopy.ancestry.es).toBe("Ascendencia");
    expect(domainCardTypeCopy.spell.pt).toBe("Feitiço");
  });
});

describe("labels in a language version", () => {
  const english = {
    schemaVersion: 1,
    cards: [
      {
        id: "card.one",
        name: "One",
        features: [
          {
            id: "rage",
            name: "Rage",
            rulesText: "Spend 1 Hope.",
            labels: { "action.enter-rage": "Enter Rage", "state.rage": "Rage" },
          },
        ],
      },
    ],
  };
  const version = (labels: unknown) => ({
    schemaVersion: 1,
    language: "es",
    cards: [
      {
        id: "card.one",
        name: "Uno",
        features: [{ id: "rage", name: "Furia", rulesText: "Gasta 1 Esperanza.", labels }],
      },
    ],
  });

  it("accepts one text per control of the feature", () => {
    expect(
      translatedCardDocumentErrors(
        english,
        version({ "action.enter-rage": "Entrar en furia", "state.rage": "Furia" }),
        "es",
      ),
    ).toEqual([]);
  });

  it("rejects a missing, empty, or unknown label", () => {
    expect(translatedCardDocumentErrors(english, version(undefined), "es")).toEqual([
      'card.one#rage: label "action.enter-rage" missing',
      'card.one#rage: label "state.rage" missing',
    ]);
    expect(
      translatedCardDocumentErrors(
        english,
        version({ "action.enter-rage": " ", "state.rage": "Furia", "action.other": "Otra" }),
        "es",
      ),
    ).toEqual([
      'card.one#rage: label "action.other" is not a control of the feature',
      'card.one#rage: label "action.enter-rage" is empty',
    ]);
  });
});

// `CARDS_I18N_LABELS=<file> pnpm cards:i18n:labels` writes every card's English
// control labels, by card and feature, for a translation context pack.
it.runIf(process.env.CARDS_I18N_LABELS)("writes the English labels for translators", () => {
  const labels = Object.fromEntries(
    CARD_DEFINITIONS.map((card) => [
      card.id,
      Object.fromEntries(
        card.features
          .map((feature) => [feature.id, englishFeatureLabels(feature)] as const)
          .filter(([, entries]) => Object.keys(entries).length > 0),
      ),
    ]).filter(([, features]) => Object.keys(features).length > 0),
  );
  writeFileSync(process.env.CARDS_I18N_LABELS!, `${JSON.stringify(labels, null, 2)}\n`);
});
