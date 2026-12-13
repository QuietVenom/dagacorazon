import { describe, expect, it } from "vitest";
import {
  resourceCodecs,
  serializeBrew,
} from "@/lib/resource-transfer/codecs";
import {
  adversaryFixture,
  colossusFixture,
  environmentFixture,
  equipmentFixture,
  portableFixtures,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";
import { detectResource } from "@/lib/resource-transfer/detection";

describe("individual resource codecs", () => {
  it("registers exactly the four canonical Brew types", () => {
    expect(Object.keys(resourceCodecs).sort()).toEqual(
      ["adversary", "colossus", "environment", "equipment"].sort(),
    );
  });

  it("round-trips every current payload", () => {
    for (const fixture of portableFixtures) {
      const detected = detectResource(serializeBrew(fixture));
      expect(detected.kind).toBe("brew");
      if (detected.kind === "brew") {
        expect(detected.payload).toEqual(fixture);
      }
    }
  });

  it("keeps exact flat keys and omits inapplicable segments", () => {
    expect(Object.keys(JSON.parse(serializeBrew(adversaryFixture))).sort()).toEqual(
      ["creator", "data", "format", "language", "trackers", "traits", "type", "version"].sort(),
    );
    expect(Object.keys(JSON.parse(serializeBrew(environmentFixture))).sort()).toEqual(
      ["creator", "data", "format", "language", "trackers", "traits", "type", "version"].sort(),
    );
    expect(
      Object.keys(
        JSON.parse(serializeBrew({ ...equipmentFixture, traits: [] })),
      ).sort(),
    ).toEqual(
      ["creator", "data", "effects", "format", "language", "trackers", "type", "version"].sort(),
    );
  });

  it("keeps the external Colossus shape and damage code", () => {
    const serialized = JSON.parse(serializeBrew(colossusFixture));
    expect(serialized.thresholdMinor).toBe("11");
    expect(serialized.thresholdMajor).toBe("22");
    expect(serialized.segments[0].standardAttack.damageType).toBe("phy");
    expect(serialized).not.toHaveProperty("traits");
  });

  it("normalizes localized enum values at the import boundary", () => {
    const detected = detectResource(
      JSON.stringify({
        type: "equipment",
        data: {
          category: "Arma mágica",
          trait: "Fuerza",
          range: "Cuerpo a cuerpo",
          damageType: "Mágico",
          burden: "Una mano",
        },
      }),
    );
    expect(detected.kind).toBe("brew");
    if (detected.kind === "brew") {
      expect(detected.payload.data).toMatchObject({
        category: "Magic Weapon",
        trait: "Strength",
        range: "Melee",
        damageType: "Magical",
        burden: "One-Handed",
      });
    }
  });
});
