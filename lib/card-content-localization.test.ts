import { describe, expect, it } from "vitest";
import { getBeastformContent, resolveBeastformSelection } from "@/lib/beastform-catalog";
import type { BeastformContent } from "@/lib/beastform-types";
import { getCard, getCardContent, getCards, resolveCardContentLanguage } from "@/lib/card-catalog";
import {
  assertNoTranslationErrors,
  servedBeastformContent,
  servedCardContent,
  translatedBeastformDocumentErrors,
  translatedCardDocumentErrors,
} from "@/lib/card-content-localization";
import type { CardContent } from "@/lib/card-types";
import spanishBeastforms from "@/resources/cards/content/es/beastforms.json";
import portugueseBeastforms from "@/resources/cards/content/pt-br/beastforms.json";

const englishCard: CardContent = {
  id: "class.sample",
  name: "Sample",
  description: "A sample class.",
  guide: "# Sample\n\nA long guide.",
  details: { classItems: "A relic or a letter" },
  features: [
    { id: "first", name: "First", rulesText: "Spend 1 Hope." },
    { id: "second", name: "Second", rulesText: "Mark 1 Stress." },
  ],
};
const english = { schemaVersion: 2, cards: [englishCard, { id: "class.other", name: "Other", features: [] }] };
const spanishCard = {
  id: "class.sample",
  name: "Muestra",
  description: "Una clase de muestra.",
  details: { classItems: "Una reliquia o una carta" },
  features: [
    { id: "second", name: "Segundo", rulesText: "Marca 1 de Estrés." },
    { id: "first", name: "Primero", rulesText: "Gasta 1 de Esperanza." },
  ],
};
const document = (cards: unknown[], extra: Record<string, unknown> = {}) => ({
  schemaVersion: 2,
  language: "es",
  cards,
  ...extra,
});
const errors = (card: Record<string, unknown>) =>
  translatedCardDocumentErrors(english, document([card]), "es");

describe("a translated card document", () => {
  it("is valid when it holds the text of some cards, complete", () => {
    expect(translatedCardDocumentErrors(english, document([spanishCard]), "es")).toEqual([]);
    expect(translatedCardDocumentErrors(english, document([]), "es")).toEqual([]);
    expect(errors({ ...spanishCard, guide: "# Muestra" })).toEqual([]);
  });

  it("must carry the language of its folder", () => {
    expect(translatedCardDocumentErrors(english, document([]), "pt-br")).toEqual([
      'document: language "es" does not match its folder "pt-br"',
    ]);
  });

  it("rejects a card or a feature the English document does not have", () => {
    expect(errors({ ...spanishCard, id: "class.ghost" })).toEqual(["class.ghost: unknown card"]);
    expect(
      errors({ ...spanishCard, features: [...spanishCard.features, { id: "third", name: "Tercero", rulesText: "Texto." }] }),
    ).toEqual(["class.sample#third: unknown feature"]);
  });

  it("rejects a card that lacks something its English card has", () => {
    expect(errors({ ...spanishCard, features: [spanishCard.features[0]] })).toEqual(["class.sample#first: feature missing"]);
    expect(errors({ ...spanishCard, description: undefined })).toEqual(["class.sample: description missing"]);
    expect(errors({ ...spanishCard, details: {} })).toEqual(['class.sample: detail "classItems" missing']);
  });

  it("rejects empty text", () => {
    expect(errors({ ...spanishCard, name: " " })).toEqual(["class.sample: name is empty"]);
    expect(
      errors({ ...spanishCard, features: [spanishCard.features[0], { id: "first", name: "Primero", rulesText: "" }] }),
    ).toEqual(["class.sample#first: rulesText is empty"]);
  });

  it("rejects any field that is not text of the English document", () => {
    expect(errors({ ...spanishCard, states: [] })).toEqual([
      'class.sample: field "states" is not text of the English document',
    ]);
    expect(
      errors({ ...spanishCard, features: [spanishCard.features[0], { ...spanishCard.features[1], actions: [] }] }),
    ).toEqual(['class.sample#first: field "actions" is not text of the English document']);
    expect(errors({ id: "class.other", name: "Otra", description: "Sobra.", features: [] })).toEqual([
      'class.other: field "description" is not text of the English document',
    ]);
    expect(translatedCardDocumentErrors(english, document([], { mechanics: {} }), "es")).toEqual([
      'document: field "mechanics" is not allowed',
    ]);
  });

  it("stops the load with every problem named", () => {
    expect(() => assertNoTranslationErrors("es/sample.json", ["a: one", "b: two"])).toThrow(
      "Invalid translated card content in es/sample.json:\n- a: one\n- b: two",
    );
    expect(() => assertNoTranslationErrors("es/sample.json", [])).not.toThrow();
  });
});

describe("a card as served", () => {
  it("is the English card when there is no translation", () => {
    expect(servedCardContent(englishCard, undefined)).toBe(englishCard);
  });

  it("is the translated card, in the English feature order, with the English guide until its own exists", () => {
    const served = servedCardContent(englishCard, spanishCard as CardContent);
    expect(served.name).toBe("Muestra");
    expect(served.features.map((feature) => feature.name)).toEqual(["Primero", "Segundo"]);
    expect(served.guide).toBe(englishCard.guide);
    expect(servedCardContent(englishCard, { ...spanishCard, guide: "# Muestra" } as CardContent).guide).toBe("# Muestra");
  });
});

const englishForm: BeastformContent = {
  id: "beastform.sample",
  name: "Sample Beast",
  examples: ["Fox", "Mouse"],
  advantages: [
    { id: "sneak", label: "sneak" },
    { id: "locate", label: "locate" },
  ],
  features: [{ id: "agile", name: "Agile", rulesText: "Your movement is silent." }],
};
const spanishForm = {
  id: "beastform.sample",
  name: "Bestia de muestra",
  examples: ["Zorro", "Ratón"],
  advantages: [
    { id: "locate", label: "localizar" },
    { id: "sneak", label: "moverte con sigilo" },
  ],
  features: [{ id: "agile", name: "Ágil", rulesText: "Te mueves en silencio." }],
};
const formErrors = (form: Record<string, unknown>) =>
  translatedBeastformDocumentErrors(
    { schemaVersion: 1, beastforms: [englishForm] },
    { schemaVersion: 1, language: "es", beastforms: [form] },
    "es",
  );

describe("a translated Beastform document", () => {
  it("is valid when complete, and served in the English order", () => {
    expect(formErrors(spanishForm)).toEqual([]);
    const served = servedBeastformContent(englishForm, spanishForm);
    expect(served.advantages.map((advantage) => advantage.id)).toEqual(["sneak", "locate"]);
    expect(servedBeastformContent(englishForm, undefined)).toBe(englishForm);
  });

  it("rejects a form that differs in shape from its English form", () => {
    expect(formErrors({ ...spanishForm, examples: ["Zorro"] })).toEqual([
      "beastform.sample: examples must be 2 texts, as in English",
    ]);
    expect(formErrors({ ...spanishForm, advantages: [spanishForm.advantages[0]] })).toEqual([
      'beastform.sample: advantage "sneak" missing',
    ]);
    expect(formErrors({ ...spanishForm, trait: "agility" })).toEqual([
      'beastform.sample: field "trait" is not text of the English document',
    ]);
    expect(formErrors({ ...spanishForm, features: [] })).toEqual(["beastform.sample#agile: feature missing"]);
  });
});

describe("the catalogs, while a card has no translation", () => {
  it("serve it whole in English and say so", () => {
    for (const language of ["es", "pt-br"] as const) {
      for (const card of getCards(language)) {
        if (resolveCardContentLanguage(language, card.id) !== "en") continue;
        expect(card.contentLanguage).toBe("en");
        expect(card.content).toBe(getCardContent(card.id, "en")?.content);
      }
    }
  });

  it("report the requested language for a translated card", () => {
    for (const language of ["es", "pt-br"] as const) {
      for (const card of getCards(language)) {
        expect(card.contentLanguage).toBe(resolveCardContentLanguage(language, card.id));
        expect(getCard(card.id, language)?.contentLanguage).toBe(card.contentLanguage);
      }
    }
  });

  it("do the same for a Beastform", () => {
    const id = "beastform.agile-scout";
    const translated = { es: spanishBeastforms, "pt-br": portugueseBeastforms };
    for (const language of ["es", "pt-br"] as const) {
      if (translated[language].beastforms.some((form: { id: string }) => form.id === id)) continue;
      expect(getBeastformContent(id, language)).toBe(getBeastformContent(id));
      const selection = { definitionId: id, sourceDefinitionIds: [], advantageIds: [], featureIds: [], usedActionIds: [] };
      expect(resolveBeastformSelection(selection, 1, language)).toEqual(resolveBeastformSelection(selection, 1));
    }
  });
});
