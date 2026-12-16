import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { BeastformContent } from "@/lib/beastform-types";
import {
  TRANSLATED_LANGUAGES,
  beastformTextEntries,
  cardTextEntries,
} from "@/lib/card-content-localization";
import {
  coverageErrors,
  currentStamp,
  familyCoverage,
  forbiddenRenderingErrors,
  isNameKey,
  mechanicalTokens,
  parityErrors,
  requiredRenderingErrors,
  guideConsistencyErrors,
  sharedTextErrors,
  requiredRenderingSource,
  staleSourceErrors,
  type ForbiddenRule,
  type RequiredRendering,
  type TextItem,
  type TranslationFamily,
  type TranslationStamp,
  type TranslationStatus,
  withoutMetricEquivalents,
} from "@/lib/card-translation-checks";
import {
  batchTexts,
  glossaryRows,
  glossaryRowsIn,
  phraseMemory,
  publishedNames,
  renderContextPack,
  sentences,
} from "@/lib/card-translation-pack";
import { getCardContent } from "@/lib/card-catalog";
import type { CardContent } from "@/lib/card-types";
import { assembleArtifacts } from "@/scripts/card-catalog/assembly.mjs";
import { createCatalog } from "@/scripts/card-catalog/pipeline.mjs";

const root = join(process.cwd(), "resources/cards/content");
const readJson = <T,>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;

function items(language: string, file: string): TextItem[] {
  const document = readJson<{ cards?: CardContent[]; beastforms?: BeastformContent[] }>(join(root, language, file));
  return [
    ...(document.cards ?? []).map((card) => ({
      id: card.id,
      // English labels are derived, not written: read them as the catalog serves them.
      texts: cardTextEntries(
        language === "en" ? (getCardContent(card.id, "en")?.content ?? card) : card,
      ),
    })),
    ...(document.beastforms ?? []).map((form) => ({ id: form.id, texts: beastformTextEntries(form) })),
  ];
}

const files = readdirSync(join(root, "en")).filter((file) => file.endsWith(".json")).sort();
const families: TranslationFamily[] = files.map((file) => ({
  family: file.replace(/\.json$/, ""),
  english: items("en", file),
  translated: { es: items("es", file), "pt-br": items("pt-br", file) },
}));
const skill = join(process.cwd(), ".codex/skills/daggerheart-localization/references");
const status = readJson<TranslationStatus>(join(root, "translation-status.json"));
const stampPath = join(root, "translation-sources.json");

describe("translated card content, as it stands", () => {
  it("has a document per family in every language", () => {
    for (const language of TRANSLATED_LANGUAGES) {
      expect(readdirSync(join(root, language)).sort()).toEqual(files);
    }
  });

  it("is complete in every family declared complete", () => {
    expect(coverageErrors(families, status)).toEqual([]);
  });

  it("declares every family complete in every language, with its guides", () => {
    // The translation program is closed: a new family or a new guide is
    // translated in the change that adds it.
    const coverage = familyCoverage(families);
    for (const language of TRANSLATED_LANGUAGES) {
      const rows = coverage.filter((row) => row.language === language);
      expect([...(status.complete[language] ?? [])].sort()).toEqual(rows.map((row) => row.family).sort());
      expect([...(status.guidesComplete[language] ?? [])].sort()).toEqual(
        rows.filter((row) => row.guides > 0).map((row) => row.family).sort(),
      );
    }
  });

  it("was made from the English text that stands today", () => {
    // `pnpm cards:i18n:stamp` rewrites the stamp after a translation is
    // written or reviewed against a changed English text.
    if (process.env.CARDS_I18N_STAMP === "1") {
      writeFileSync(stampPath, `${JSON.stringify(currentStamp(families), null, 2)}\n`);
    }
    expect(staleSourceErrors(families, readJson<TranslationStamp>(stampPath))).toEqual([]);
  });

  it("keeps every number, die, and placeholder of its source", () => {
    expect(parityErrors(families, status.allowedParityDifferences)).toEqual([]);
  });

  it("uses no forbidden rendering", () => {
    const rules = readJson<{ resources: Record<"es" | "pt-br", ForbiddenRule[]> }>(
      join(skill, "forbidden-renderings.json"),
    );
    expect(forbiddenRenderingErrors(families, rules.resources)).toEqual([]);
  });

  it("renders every machine-checked glossary term as the glossary gives it", () => {
    const { terms } = readJson<{ terms: RequiredRendering[] }>(join(skill, "required-renderings.json"));
    expect(requiredRenderingErrors(families, terms)).toEqual([]);
  });

  it("translates a text several items share the same way in each", () => {
    expect(sharedTextErrors(families)).toEqual([]);
  });

  it("carries a card's translation wherever a guide repeats the card's text", () => {
    expect(guideConsistencyErrors(families)).toEqual([]);
  });

  it("has no dead glossary rule: each one names a term some English card uses", () => {
    const { terms } = readJson<{ terms: RequiredRendering[] }>(join(skill, "required-renderings.json"));
    const english = families.flatMap((family) =>
      family.english.flatMap((item) => item.texts.filter((entry) => !isNameKey(entry.key)).map((entry) => entry.text)),
    );
    expect(terms.filter((rule) => !english.some(requiredRenderingSource(rule))).map((rule) => rule.english)).toEqual([]);
  });

  it("reports coverage for every family and language", () => {
    const coverage = familyCoverage(families);
    expect(coverage).toHaveLength(files.length * TRANSLATED_LANGUAGES.length);
    for (const row of coverage) expect(row.translated + row.missing.length).toBe(row.total);
  });

  it("is never written by the card generator", async () => {
    const { groups, beastforms } = await createCatalog();
    for (const artifact of assembleArtifacts(groups, beastforms)) {
      expect(artifact.relativePath).toMatch(/^(definitions|content\/en)\//);
    }
  });
});

const english: TextItem[] = [
  {
    id: "card.a",
    texts: [
      { key: "name", text: "Charge" },
      { key: "guide", text: "A long guide." },
      { key: "feature.rush.rulesText", text: "Mark 3 Stress to deal 1d12+2 damage to {target}." },
    ],
  },
  { id: "card.b", texts: [{ key: "name", text: "Ward" }] },
];
const family = (es: TextItem[]): TranslationFamily[] => [
  { family: "sample", english, translated: { es, "pt-br": [] } },
];
const translatedA: TextItem = {
  id: "card.a",
  texts: [
    { key: "name", text: "Carga" },
    { key: "feature.rush.rulesText", text: "Marca 3 de Estrés para infligir 1d12+2 de daño a {target}." },
  ],
};
const noStatus: TranslationStatus = {
  complete: { es: [], "pt-br": [] },
  guidesComplete: { es: [], "pt-br": [] },
  allowedParityDifferences: [],
};

describe("translation checks", () => {
  it("counts cards and guides apart", () => {
    const [es] = familyCoverage(family([translatedA]));
    expect(es).toMatchObject({ total: 2, translated: 1, missing: ["card.b"], guides: 1, guidesTranslated: 0, guidesMissing: ["card.a"] });
  });

  it("fails a family declared complete that is not", () => {
    expect(coverageErrors(family([translatedA]), { ...noStatus, complete: { es: ["sample"], "pt-br": [] } })).toEqual([
      "es/sample: card card.b is not translated",
    ]);
    expect(coverageErrors(family([translatedA]), { ...noStatus, guidesComplete: { es: ["sample"], "pt-br": [] } })).toEqual([
      "es/sample: guide card.a is not translated",
    ]);
    expect(coverageErrors(family([]), { ...noStatus, complete: { es: ["nothing"], "pt-br": [] } })).toEqual([
      'es: "nothing" is declared complete but is not a family',
    ]);
    expect(coverageErrors(family([translatedA]), noStatus)).toEqual([]);
  });

  it("flags a translation whose English text changed, or that was never stamped", () => {
    const stamp = currentStamp(family([translatedA]));
    expect(staleSourceErrors(family([translatedA]), stamp)).toEqual([]);
    const edited: TranslationFamily[] = [
      {
        family: "sample",
        english: [{ ...english[0], texts: english[0].texts.map((entry) => (entry.key === "name" ? { ...entry, text: "Rush" } : entry)) }, english[1]],
        translated: { es: [translatedA], "pt-br": [] },
      },
    ];
    expect(staleSourceErrors(edited, stamp)).toEqual([
      "es/card.a name: the English text changed after it was translated",
    ]);
    expect(staleSourceErrors(family([translatedA]), { es: {}, "pt-br": {} })).toHaveLength(2);
  });

  it("reads dice, numbers, and placeholders, whatever the line wraps", () => {
    expect(mechanicalTokens("Mark 3 Stress to deal\n1d12+2 damage to {target}.")).toEqual(["1d12+2", "3", "{target}"]);
    expect(mechanicalTokens("Roll a d6 and 2d10 − 1")).toEqual(["2d10-1", "d6"]);
    expect(mechanicalTokens("hand2 and1")).toEqual(["1", "2"]);
  });

  it("counts only the source's figure when a measure is given in metres first", () => {
    const tokens = (text: string) => mechanicalTokens(withoutMetricEquivalents(text));
    expect(tokens("de 1,5 a 2,1 metros (de 5 a 7 pies) de media")).toEqual(mechanicalTokens("from 5 feet to 7 feet on average"));
    expect(tokens("cerca de 1,8 metro (6 pés)")).toEqual(["6"]);
    // A metric figure with no imperial figure after it is the text's own number.
    expect(tokens("a 3 metros de distancia")).toEqual(["3"]);
    expect(tokens("gasta 2 Esperanzas (5 pies)")).toEqual(["2", "5"]);
  });

  it("flags a shared text translated two ways", () => {
    const item = (id: string, text: string): TextItem => ({ id, texts: [{ key: "feature.fragile.rulesText", text }] });
    const shared = (a: string, b: string): TranslationFamily[] => [{
      family: "sample",
      english: [item("form.a", "You drop out."), item("form.b", "You drop out.")],
      translated: { es: [item("form.a", a), item("form.b", b)], "pt-br": [] },
    }];
    expect(sharedTextErrors(shared("Abandonas la forma.", "Abandonas la forma."))).toEqual([]);
    expect(sharedTextErrors(shared("Abandonas la forma.", "Sales de la forma."))).toEqual([
      "es/form.b feature.fragile.rulesText: differs from form.a for the same English text",
    ]);
  });

  it("flags a number that differs, unless a reviewer allowed it", () => {
    const wrong: TextItem = {
      id: "card.a",
      texts: [{ key: "feature.rush.rulesText", text: "Marca 2 de Estrés para infligir 1d12+2 de daño a {target}." }],
    };
    const errors = parityErrors(family([wrong]));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("es/card.a feature.rush.rulesText");
    expect(
      parityErrors(family([wrong]), [{ language: "es", id: "card.a", key: "feature.rush.rulesText", reason: "test" }]),
    ).toEqual([]);
    expect(parityErrors(family([translatedA]))).toEqual([]);
  });

  it("flags a forbidden rendering and honours its allowed contexts", () => {
    const text = (value: string): TranslationFamily[] => family([{ id: "card.b", texts: [{ key: "name", text: value }] }]);
    const rules = { es: [{ pattern: "\\bHP\\b", reason: "Hit Points is PV", allow: ["HP Lovecraft"] }], "pt-br": [] };
    expect(forbiddenRenderingErrors(text("Marca 1 HP"), rules)).toEqual(["es/card.b name: Hit Points is PV"]);
    expect(forbiddenRenderingErrors(text("HP Lovecraft"), rules)).toEqual([]);
    const sticky = { es: [{ pattern: "HP", reason: "PV", flags: "g" }], "pt-br": [] };
    expect(forbiddenRenderingErrors([...text("1 HP"), ...text("2 HP")], sticky)).toHaveLength(2);
  });
});

// `CARDS_I18N_BATCH=<family>[:<card id>,…] CARDS_I18N_PACK=<file> pnpm cards:i18n:pack`
// writes the deterministic part of a batch's context pack.
// `CARDS_I18N_GUIDES=without|only` leaves the guides out, or packs them alone.
it.runIf(process.env.CARDS_I18N_PACK)("writes the context pack of a batch", () => {
  const [familyName, ids] = (process.env.CARDS_I18N_BATCH ?? "").split(":");
  const family = families.find((candidate) => candidate.family === familyName);
  if (!family) throw new Error(`CARDS_I18N_BATCH names no family: "${familyName}"`);
  const wanted = ids ? ids.split(",").map((id) => id.trim()) : null;
  const unknown = (wanted ?? []).filter((id) => !family.english.some((item) => item.id === id));
  if (unknown.length > 0) throw new Error(`CARDS_I18N_BATCH names cards "${familyName}" does not hold: ${unknown.join(", ")}`);
  const guides = process.env.CARDS_I18N_GUIDES ?? "with";
  if (guides !== "with" && guides !== "without" && guides !== "only") {
    throw new Error(`CARDS_I18N_GUIDES is "with", "without", or "only", not "${guides}"`);
  }
  const batch = batchTexts(family.english.filter((item) => !wanted || wanted.includes(item.id)), guides);
  const text = batch.flatMap((item) => item.texts.map((entry) => entry.text)).join("\n");
  const names = batch.flatMap((item) => item.texts.filter((entry) => isNameKey(entry.key)).map((entry) => entry.text));
  const resources = join(process.cwd(), "resources");
  // A translated file that is missing is no precedent; one that is malformed is an error.
  const translatedFile = (file: string, language: string) => {
    const path = join(resources, file.replace(/-en(?=[-.])/, `-${language}`));
    return existsSync(path) ? readJson<unknown>(path) : undefined;
  };
  const published = readdirSync(resources, { recursive: true, encoding: "utf8" })
    .filter((file) => /-en(-[a-z-]+)?\.json$/.test(file) && !file.startsWith("cards"))
    .sort()
    .flatMap((file) =>
      publishedNames(
        names,
        readJson<unknown>(join(resources, file)),
        { es: translatedFile(file, "es"), "pt-br": translatedFile(file, "pt-br") },
        file,
      ),
    );
  mkdirSync(dirname(process.env.CARDS_I18N_PACK!), { recursive: true });
  writeFileSync(
    process.env.CARDS_I18N_PACK!,
    renderContextPack({
      batch: process.env.CARDS_I18N_BATCH!,
      items: batch,
      glossary: glossaryRowsIn(text, glossaryRows(readFileSync(join(skill, "glossary.md"), "utf8"))),
      memory: phraseMemory(batch, families),
      published,
    }),
  );
});

describe("guide consistency", () => {
  const card = (id: string, texts: Array<[string, string]>): TextItem => ({ id, texts: texts.map(([key, text]) => ({ key, text })) });
  const english = [
    card("class.a", [["name", "A"], ["guide", "## One\n\n- **Rush:** You move up to Far range without rolling a die.\n\n### Two\n\nNew prose."]]),
    card("sub.a", [["feature.rush.rulesText", "You move up to Far range without rolling a die."]]),
  ];
  const sub = card("sub.a", [["feature.rush.rulesText", "Te mueves hasta el alcance Lejos sin tirar un dado."]]);
  const guides = (guide: string): TranslationFamily[] => [{
    family: "sample",
    english,
    translated: { es: [card("class.a", [["name", "A"], ["guide", guide]]), sub], "pt-br": [] },
  }];

  it("accepts a guide that carries the card's line", () => {
    expect(guideConsistencyErrors(guides("## Uno\n\n- **Carrera:** Te mueves hasta el alcance Lejos sin tirar un dado.\n\n### Dos\n\nProsa nueva."))).toEqual([]);
  });

  it("names a guide line that differs from the card, and headings that do not line up", () => {
    expect(guideConsistencyErrors(guides("## Uno\n\n- **Carrera:** Avanzas hasta Lejos sin tirar.\n\n## Dos\n\nProsa nueva."))).toEqual([
      "es/class.a guide: heading levels differ from the English guide",
      expect.stringContaining("es/class.a guide: no line carries the card's translation of"),
    ]);
  });
});

describe("context pack", () => {
  const entry = (text: string, key = "feature.a.rulesText") => [{ key, text }];

  it("finds the glossary rows a text uses: whole words, plurals, either apostrophe, and conventions", () => {
    const rows = glossaryRows(
      [
        "## Canonical Adversary Roles",
        "| `Social` | `Social` |",
        "## Terms",
        "| English | Spanish |",
        "| --- | --- |",
        "| `Hope` | `Esperanza` |",
        "| `Fear` / `Fear Die` | `Miedo` |",
        "| `Domain Card` | `Carta de Dominio` |",
        "| `Won't Stay Dead` | `Se niega a morir` |",
        "| `Trait` | `Atributo` |",
        "| Not a term row | `x` |",
        "## Canonical Rules Phrasing",
        "| Roll names | lowercase after `tirada de` |",
      ].join("\n"),
    );
    const used = (text: string) => glossaryRowsIn(text, rows).map((row) => row.terms[0] ?? "convention");
    expect(used("Spend a Hope, fearless.")).toEqual(["Hope", "convention"]);
    expect(used("Two domain cards, a trait, and social mobility.")).toEqual(["Domain Card", "Trait", "convention"]);
    expect(used("Won’t Stay Dead, a Social adversary.")).toEqual(["Social", "Won't Stay Dead", "convention"]);
  });

  it("remembers a sentence another card already carries, and never from the batch itself", () => {
    const other: TranslationFamily = {
      family: "f",
      english: [{ id: "a", texts: entry("Mark a Stress. Gain a Hope.") }, { id: "b", texts: entry("Mark a Stress.") }],
      translated: { es: [{ id: "a", texts: entry("Marca un Estrés. Gana una Esperanza.") }], "pt-br": [] },
    };
    expect(sentences("Spend a Hope: one. Two!  Three")).toEqual(["Spend a Hope: one.", "Two!", "Three"]);
    expect(phraseMemory([other.english[1]!], [other])).toEqual([
      { english: "Mark a Stress.", translations: { es: "Marca un Estrés." }, from: "a" },
    ]);
    expect(phraseMemory([other.english[0]!], [other])).toEqual([]);
  });

  it("forgets a pair whose numbers differ, a text of another length, and a sentence translated two ways", () => {
    const batch = [{ id: "z", texts: entry("Deal 2d6 damage. Mark a Stress. Gain a Hope.") }];
    const family = (translations: Record<string, string>, english: Record<string, string>): TranslationFamily => ({
      family: "f",
      english: Object.entries(english).map(([id, text]) => ({ id, texts: entry(text) })),
      translated: { es: Object.entries(translations).map(([id, text]) => ({ id, texts: entry(text) })), "pt-br": [] },
    });
    // Same number of sentences, but the sentence that lines up carries other dice.
    expect(phraseMemory(batch, [family({ a: "Marca un Estrés. Inflige 3d6 de daño." }, { a: "Mark a Stress. Deal 2d6 damage." })])
      .map((phrase) => phrase.english)).toEqual(["Mark a Stress."]);
    expect(phraseMemory(batch, [family({ a: "Gana una Esperanza. Solo una vez." }, { a: "Gain a Hope." })])).toEqual([]);
    expect(
      phraseMemory(batch, [family({ a: "Gana una Esperanza.", b: "Obtén una Esperanza." }, { a: "Gain a Hope.", b: "Gain a Hope." })]),
    ).toEqual([]);
  });

  it("finds a name in a published resource at the same place, once per rendering", () => {
    const english = { GHOST: { name: "Ghost" }, WRAITH: { title: "Ghost" } };
    expect(publishedNames(["Ghost"], english, { es: { FANTASMA: { name: "Fantasma" }, ESPECTRO: { title: "Fantasma" } } }, "x.json")).toEqual([
      { english: "Ghost", es: "Fantasma", "pt-br": undefined, where: "x.json › GHOST.name" },
    ]);
    // A translated object of another size is not read by position.
    expect(publishedNames(["Bite"], { X: { flavor: "f", name: "Bite" } }, { es: { X: { nombre: "Mordida" } } }, "x.json")[0]?.es).toBeUndefined();
  });

  it("leaves the guides out of a pack, or packs them alone", () => {
    const items = [{ id: "a", texts: [{ key: "name", text: "A" }, { key: "guide", text: "## Long\ntext" }] }];
    expect(batchTexts(items, "without")[0]?.texts.map((text) => text.key)).toEqual(["name"]);
    expect(batchTexts(items, "only")[0]?.texts.map((text) => text.key)).toEqual(["guide"]);
    const pack = renderContextPack({ batch: "b", items: batchTexts(items, "only"), glossary: [], memory: [], published: [] });
    expect(pack).toContain("~~~text\n## Long\ntext\n~~~");
    expect(pack.match(/^None\.$/gm)).toHaveLength(3);
  });
});

describe("required renderings", () => {
  const family = (key: string, english: string, es: string, pt = es): TranslationFamily => ({
    family: "f",
    english: [{ id: "a", texts: [{ key: "feature.a.name", text: "Last Hope" }, { key, text: english }] }],
    translated: {
      es: [{ id: "a", texts: [{ key: "feature.a.name", text: "Último aliento" }, { key, text: es }] }],
      "pt-br": [{ id: "a", texts: [{ key: "feature.a.name", text: "Último fôlego" }, { key, text: pt }] }],
    },
  });
  const hope = { english: "\\bHope\\b", es: "Esperanza", "pt-br": "Esperança", reason: "Hope" };

  it("reports a translation that drops a glossary term its English names", () => {
    expect(requiredRenderingErrors([family("feature.a.rulesText", "Spend a Hope.", "Gasta una Fe.", "Gaste uma Esperança.")], [hope]))
      .toEqual(["es/a feature.a.rulesText: Hope"]);
  });

  it("leaves a name free, and a label that repeats its feature's name", () => {
    expect(requiredRenderingErrors([family("feature.a.label.action.x", "Last Hope", "Último aliento", "Último fôlego")], [hope])).toEqual([]);
    expect(requiredRenderingErrors([family("feature.a.label.action.x", "Spend Hope", "Gastar", "Gastar")], [hope])).toHaveLength(2);
  });

  it("honours flags and allowed contexts, and does not take the opposite for the term", () => {
    const vault = { english: "\\bvault\\b", flags: "i", allow: ["vault obstacles"], es: "Bóveda", "pt-br": "Cofre", reason: "Vault" };
    expect(requiredRenderingErrors([family("feature.a.rulesText", "You vault obstacles.", "Saltas obstáculos.")], [vault])).toEqual([]);
    expect(requiredRenderingErrors([family("feature.a.rulesText", "Your Vault is full.", "Está llena.")], [vault])).toHaveLength(2);
    const { terms } = readJson<{ terms: RequiredRendering[] }>(join(skill, "required-renderings.json"));
    const advantage = terms.filter((rule) => rule.english.includes("advantage"));
    expect(
      requiredRenderingErrors(
        [family("feature.a.rulesText", "You have advantage.", "Tienes desventaja.", "Você tem desvantagem.")],
        advantage,
      ),
    ).toHaveLength(2);
    const damage = terms.filter((rule) => rule.english.includes("damage rolls"));
    expect(requiredRenderingErrors([family("feature.a.rulesText", "Add it to your attack and damage rolls.", "Súmalo a tus tiradas de ataque y daño.", "Some aos testes de ataque e às rolagens de dano.")], damage)).toEqual([]);
    expect(requiredRenderingErrors([family("feature.a.rulesText", "Add a d8 to your damage roll.", "Añade un d8 de daño a tu ataque.", "Adicione um d8 de dano ao ataque.")], damage)).toHaveLength(2);
  });
});
