import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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
  mechanicalTokens,
  parityErrors,
  staleSourceErrors,
  type ForbiddenRule,
  type TextItem,
  type TranslationFamily,
  type TranslationStamp,
  type TranslationStatus,
} from "@/lib/card-translation-checks";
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
      join(process.cwd(), ".codex/skills/daggerheart-localization/references/forbidden-renderings.json"),
    );
    expect(forbiddenRenderingErrors(families, rules.resources)).toEqual([]);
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
