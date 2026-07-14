import { describe, expect, it } from "vitest";
import { equipmentCategoryGroups, schemas } from "@/lib/creators";
import {
  equipmentCategoryUsesStatEffects,
  equipmentCategoryUsesTraits,
} from "@/lib/equipment-categories";
import { emptyBrewTemplate } from "@/lib/resource-transfer/templates";
import type { BrewPayload } from "@/lib/resource-transfer/contracts";

const schema = (type: BrewPayload["type"]) => {
  const match = schemas.find((candidate) => candidate.id === type);
  if (!match) throw new Error(`missing-schema:${type}`);
  return match;
};

describe("empty resource templates", () => {
  it("uses canonical metadata and documents Traits", () => {
    const adversary = JSON.parse(
      emptyBrewTemplate("adversary", schema("adversary").fields, "pt-br"),
    );
    expect(adversary).toMatchObject({
      format: "dagacorazon-brew",
      version: 3,
      type: "adversary",
      language: "pt-br",
      traits: [{ name: "", description: "", type: "Passive" }],
    });
    expect(adversary).not.toHaveProperty("segments");
  });

  it("documents the canonical Colossus segment shape", () => {
    const colossus = JSON.parse(
      emptyBrewTemplate("colossus", schema("colossus").fields, "es"),
    );
    expect(colossus.segments[0]).toMatchObject({
      name: "",
      count: 1,
      standardAttack: {
        range: "Melee",
        damageType: "phy",
      },
      adjacentSegments: [],
    });
  });

  for (const group of equipmentCategoryGroups) {
    it(`limits the ${group.id} equipment template to its category`, () => {
      const equipmentSchema = schema("equipment");
      const category = group.values[0];
      const template = JSON.parse(
        emptyBrewTemplate(
          "equipment",
          equipmentSchema.fields,
          "es",
          category,
        ),
      );
      const expectedKeys = equipmentSchema.fields
        .filter(
          (field) =>
            !field.categories || field.categories.includes(category),
        )
        .map((field) => field.key)
        .sort();
      expect(Object.keys(template.data).sort()).toEqual(expectedKeys);
      expect(template.data.category).toBe(category);
      expect(Boolean(template.traits)).toBe(
        equipmentCategoryUsesTraits(category),
      );
      expect(template.effects.length > 0).toBe(
        equipmentCategoryUsesStatEffects(category),
      );
    });
  }
});
