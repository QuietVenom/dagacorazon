import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/resources/[type]/[language]/route";
import { getResourcesResponse, selectResourceLanguage } from "@/lib/resources";
import { validateEquipmentEffects } from "@/lib/equipment-effects";

describe("resource resolver", () => {
  it("returns available languages and resources for a type", () => {
    const result = getResourcesResponse("adversary", "es");

    expect(result.type).toBe("adversary");
    expect(result.requestedLanguage).toBe("es");
    expect(result.selectedLanguage).toBe("es");
    expect(result.availableLanguages).toEqual(["en", "es", "pt-br"]);
    expect(result.resources.length).toBeGreaterThan(0);
    expect(result.resources.every((resource) => resource.language === "es")).toBe(true);
  });

  it("falls back to the first available language when the requested one is absent", () => {
    expect(selectResourceLanguage(["en", "es"], "pt-br")).toBe("en");
  });

  it("returns 404 for invalid resource type", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ type: "monster", language: "es" }),
    });

    expect(response.status).toBe(404);
  });

  it("returns 400 for invalid resource language", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ type: "adversary", language: "fr" }),
    });

    expect(response.status).toBe(400);
  });

  it("exposes valid canonical effects on the audited English equipment", () => {
    const result = getResourcesResponse("equipment", "en");
    const byName = (name: string) => result.resources.find((resource) => resource.data.name === name);

    expect(byName("Broadsword")?.effects).toContainEqual(
      expect.objectContaining({ stat: "attackRolls", value: 1, scope: "self" }),
    );
    expect(byName("Warhammer")?.effects).toContainEqual(
      expect.objectContaining({ stat: "evasion", value: -1 }),
    );
    expect(byName("Round Shield")?.effects).toContainEqual(
      expect.objectContaining({ stat: "armorScore", value: 1 }),
    );
    expect(byName("Channeling Armor")?.effects).toContainEqual(
      expect.objectContaining({ stat: "spellcastRolls", value: 1 }),
    );
    expect(byName("Rapier")?.effects).toContainEqual(
      expect.objectContaining({ resource: "stress", operation: "mark" }),
    );
    expect(byName("Bolster Relic")?.effects).toContainEqual(
      expect.objectContaining({ stat: "strength", value: 1, scope: "character" }),
    );
    expect(byName("Honing Relic")?.effects).toEqual([]);
    for (const resource of result.resources) {
      expect(validateEquipmentEffects(resource.effects ?? [])).toEqual([]);
    }
  });

  it("keeps official equipment effects identical across all content languages", () => {
    const english = getResourcesResponse("equipment", "en").resources;
    const spanish = getResourcesResponse("equipment", "es").resources;
    const portuguese = getResourcesResponse("equipment", "pt-br").resources;
    const structuralKeys = [
      "category",
      "tier",
      "trait",
      "range",
      "damage",
      "damageType",
      "burden",
      "thresholds",
      "score",
    ];

    expect(spanish).toHaveLength(english.length);
    expect(portuguese).toHaveLength(english.length);

    for (const localized of [spanish, portuguese]) {
      localized.forEach((resource, index) => {
        const canonical = english[index];
        expect(resource.effects, `${resource.language}[${index}] effects`).toEqual(
          canonical.effects,
        );
        expect(validateEquipmentEffects(resource.effects ?? [])).toEqual([]);
        for (const key of structuralKeys) {
          expect(resource.data[key], `${resource.language}[${index}] ${key}`).toBe(
            canonical.data[key],
          );
        }
      });
    }

    const countEffectful = (resources: typeof english) =>
      resources.filter((resource) => (resource.effects?.length ?? 0) > 0).length;
    expect(countEffectful(english)).toBe(107);
    expect(countEffectful(spanish)).toBe(107);
    expect(countEffectful(portuguese)).toBe(107);
  });
});
