import { beforeAll, describe, expect, it } from "vitest";
import { getCards } from "@/lib/card-catalog";
import { BOXES } from "@/lib/pdf-sheet/template";
import { openTestTemplate } from "@/lib/pdf-sheet/test-support";
import {
  fieldText,
  fitText,
  fittingSize,
  plainText,
  type TextMeasure,
} from "@/lib/pdf-sheet/text";

let measure: TextMeasure;
beforeAll(async () => {
  measure = (await openTestTemplate()).measure;
});

describe("plainText", () => {
  it("removes emphasis and quote marks and joins a paragraph's soft breaks", () => {
    expect(plainText("**Spend a Hope** to *move*\nwithin Close range.\n\n> Then\n> rest.")).toBe(
      "Spend a Hope to move within Close range.\nThen rest.",
    );
  });

  it("keeps one list item per line", () => {
    expect(plainText("Choose one:\n\n  - First option\n  - Second option")).toBe(
      "Choose one:\n• First option\n• Second option",
    );
  });
});

describe("fieldText", () => {
  it("keeps the accents of Spanish and Portuguese", () => {
    expect(fieldText("Íñigo, coração, “añoranza” — ¿sí?")).toBe(
      "Íñigo, coração, “añoranza” — ¿sí?",
    );
  });

  it("writes a character the font lacks in its plain form", () => {
    expect(fieldText("−1 → Ősz")).toBe("-1 -> Osz");
  });

  it("writes ? for a character with no plain form", () => {
    expect(fieldText("Dragón 🐉")).toBe("Dragón ?");
  });

  it("draws every card's text in the three languages without a fallback", () => {
    const missing = new Set<string>();
    for (const language of ["en", "es", "pt-br"] as const) {
      for (const card of getCards(language)) {
        for (const feature of card.content.features) {
          const plain = plainText(`${card.content.name} ${feature.name} ${feature.rulesText}`);
          const written = fieldText(plain);
          if ((written.match(/\?/g) ?? []).length !== (plain.match(/\?/g) ?? []).length) {
            [...plain].filter((character) => fieldText(character) === "?" && character !== "?")
              .forEach((character) => missing.add(character));
          }
        }
      }
    }
    expect([...missing]).toEqual([]);
  });
});

describe("fitText", () => {
  const box = BOXES.classFeature;

  it("writes a short text whole at the largest size", () => {
    expect(fitText("Short rule.", box, measure)).toEqual({
      text: "Short rule.",
      size: 7,
      whole: true,
    });
  });

  it("goes down in size before it cuts", () => {
    const text = "word ".repeat(70).trim();
    const size = fittingSize(text, box, measure);
    expect(size).not.toBeNull();
    expect(size).toBeLessThan(7);
    expect(fitText(text, box, measure).whole).toBe(true);
  });

  it("cuts at a word with a mark when the smallest size does not fit", () => {
    const fitted = fitText("word ".repeat(400).trim(), box, measure);
    expect(fitted.whole).toBe(false);
    expect(fitted.size).toBe(5);
    expect(fitted.text.endsWith("word…")).toBe(true);
    expect(fittingSize(fitted.text, box, measure)).toBe(5);
  });
});
