import { describe, expect, it } from "vitest";
import {
  DEFAULT_LANGUAGE,
  htmlLang,
  isLanguage,
  languageFromAcceptLanguage,
  resourceLanguage,
  resolveLanguage,
  t,
  type LocalizedText,
} from "@/lib/i18n-core";

describe("i18n core", () => {
  it("recognizes every supported UI language", () => {
    expect(["en", "es", "pt"].every(isLanguage)).toBe(true);
    expect(isLanguage("pt-br")).toBe(false);
    expect(isLanguage("fr")).toBe(false);
  });

  it.each([
    ["en", "en"],
    ["es", "es-419"],
    ["pt", "pt-BR"],
  ] as const)("maps %s to its HTML locale", (language, expected) => {
    expect(htmlLang(language)).toBe(expected);
  });

  it.each([
    ["en", "en"],
    ["es", "es"],
    ["pt", "pt-br"],
  ] as const)("maps %s to its resource language", (language, expected) => {
    expect(resourceLanguage(language)).toBe(expected);
  });

  it("honors Accept-Language quality and regional variants", () => {
    expect(languageFromAcceptLanguage("fr-FR, pt-BR;q=0.9, en;q=0.8")).toBe("pt");
    expect(languageFromAcceptLanguage("es-MX, en;q=0.7")).toBe("es");
  });

  it("uses English when the browser has no supported preference", () => {
    expect(languageFromAcceptLanguage("fr-FR, de;q=0.8")).toBe(DEFAULT_LANGUAGE);
    expect(languageFromAcceptLanguage(null)).toBe("en");
  });

  it("gives a valid cookie precedence over the browser", () => {
    expect(resolveLanguage("es", "en-US")).toBe("es");
    expect(resolveLanguage("pt", "es-MX")).toBe("pt");
    expect(resolveLanguage("invalid", "en-US")).toBe("en");
  });

  it("selects all three required translations", () => {
    const text = {
      en: "Features",
      es: "Rasgos",
      pt: "Características",
    } satisfies LocalizedText;

    expect(t(text, "en")).toBe("Features");
    expect(t(text, "es")).toBe("Rasgos");
    expect(t(text, "pt")).toBe("Características");
  });
});
