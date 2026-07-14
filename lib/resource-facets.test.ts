import { describe, expect, it } from "vitest";
import {
  buildFacetOptions,
  filterResourcesByFacets,
  resourceMatchesTab,
  sortFacetValues,
  visibleFacetFields,
} from "@/lib/resource-facets";
import { schemas } from "@/lib/creators";

const equipment = schemas.find((schema) => schema.id === "equipment");
if (!equipment) throw new Error("missing-equipment-schema");

const resources: Array<{
  language: "en" | "es" | "pt-br";
  data: Record<string, string>;
}> = [
  {
    language: "es",
    data: {
      name: "Espada",
      category: "Physical Weapon",
      tier: "10",
      trait: "Agility",
    },
  },
  {
    language: "en",
    data: {
      name: "Axe",
      category: "Physical Weapon",
      tier: "2",
      trait: "Strength",
    },
  },
  {
    language: "pt-br",
    data: {
      name: "Armadura",
      category: "Armor",
      tier: "3",
    },
  },
];

describe("resource facets", () => {
  it("sorts numeric and canonical string values without translating them", () => {
    expect(sortFacetValues(["10", "2", "2"])).toEqual(["2", "10"]);
    expect(sortFacetValues(["Strength", "Agility"])).toEqual([
      "Agility",
      "Strength",
    ]);
  });

  it("derives only facets that apply to the active canonical category", () => {
    const fields = visibleFacetFields(
      equipment.fields,
      equipment.groups?.field ?? "",
      ["Physical Weapon", "Magic Weapon", "Secondary Weapon"],
    );
    expect(fields.map((field) => field.key)).toEqual(["tier", "trait"]);
  });

  it("filters by active tab and canonical facet values", () => {
    const weapons = resources.filter((resource) =>
      resourceMatchesTab(
        resource.data,
        "category",
        ["Physical Weapon", "Magic Weapon", "Secondary Weapon"],
      ),
    );
    const fields = visibleFacetFields(equipment.fields, "category", [
      "Physical Weapon",
    ]);
    expect(buildFacetOptions(weapons, fields)).toEqual({
      tier: ["2", "10"],
      trait: ["Agility", "Strength"],
    });
    expect(
      filterResourcesByFacets(weapons, fields, { trait: "Strength" }),
    ).toEqual([resources[1]]);
  });

  it("does not let content language alter facet identity", () => {
    const fields = visibleFacetFields(equipment.fields, "category", []);
    const filtered = filterResourcesByFacets(resources, fields, {
      tier: "3",
    });
    expect(filtered.map((resource) => resource.language)).toEqual(["pt-br"]);
    expect(filtered[0].data.category).toBe("Armor");
  });
});
