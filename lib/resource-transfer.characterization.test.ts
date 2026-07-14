import { describe, expect, it } from "vitest";
import {
  BREW_FORMAT,
  BREW_VERSION,
  buildBackup,
  countMissingCanvasImages,
  detectResource,
  extractCanvasBrews,
  sanitizeBrewPayload,
  serializeBrew,
} from "@/lib/resource-transfer";
import {
  adversaryFixture,
  backupFixture,
  canvasFixture,
  fixtureSource,
  legacyV1WrapperFixture,
  legacyV2EquipmentFixture,
  portableFixtures,
  savedBrewFixture,
  unversionedColossusFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";

describe("portable resource characterization", () => {
  it("round-trips every current Brew type through the v3 facade", () => {
    for (const fixture of portableFixtures) {
      const source = serializeBrew(fixture);
      expect(JSON.parse(source)).toMatchObject({
        format: BREW_FORMAT,
        version: BREW_VERSION,
        type: fixture.type,
        language: fixture.language,
      });
      const detected = detectResource(source);
      expect(detected.kind).toBe("brew");
      if (detected.kind === "brew") {
        expect(detected.payload).toEqual(fixture);
      }
    }
  });

  it("keeps flat optional keys type-specific", () => {
    const source = JSON.parse(
      serializeBrew({
        ...adversaryFixture,
        traits: [],
        segments: [
          {
            name: "Ignored",
            count: 1,
            pluralName: "",
            difficulty: "",
            hp: "",
            attack: {
              modifier: "",
              name: "",
              range: "Melee",
              damage: "",
              damageType: "Physical",
            },
            features: [],
            adjacentSegments: [],
          },
        ],
      }),
    );
    expect(source).toHaveProperty("traits", []);
    expect(source).not.toHaveProperty("segments");
    expect(source).not.toHaveProperty("effects");
  });

  it("keeps equipment effects and omits empty optional traits", () => {
    const source = JSON.parse(
      serializeBrew({
        ...portableFixtures.find((fixture) => fixture.type === "equipment")!,
        traits: [],
      }),
    );
    expect(source).not.toHaveProperty("traits");
    expect(source.effects).toHaveLength(1);
  });

  it("preserves every supported compatibility input", () => {
    const v1 = detectResource(fixtureSource(legacyV1WrapperFixture));
    const v2 = detectResource(fixtureSource(legacyV2EquipmentFixture));
    const colossus = detectResource(fixtureSource(unversionedColossusFixture));
    expect(v1.kind).toBe("brew");
    expect(v2.kind).toBe("brew");
    expect(colossus.kind).toBe("brew");
    if (v1.kind === "brew") expect(v1.payload.type).toBe("adversary");
    if (v2.kind === "brew") {
      expect(v2.payload.type).toBe("equipment");
      expect(v2.payload.effects).toEqual([]);
    }
    if (colossus.kind === "brew") {
      expect(colossus.payload.type).toBe("colossus");
      expect(colossus.payload.language).toBeUndefined();
    }
  });

  it("retains current validation error codes", () => {
    expect(() => detectResource("{")).toThrowError("invalid-json");
    expect(() => detectResource("{}")).toThrowError("unrecognized");
    expect(() =>
      detectResource(
        fixtureSource({
          format: BREW_FORMAT,
          version: 999,
          type: "adversary",
        }),
      ),
    ).toThrowError("unsupported-version");
    expect(() =>
      detectResource(
        fixtureSource({
          format: BREW_FORMAT,
          version: BREW_VERSION,
          type: "adversary",
          data: {},
          traits: [],
          trackers: {},
        }),
      ),
    ).toThrowError("invalid-brew-language");
    expect(() => sanitizeBrewPayload({ type: "unknown" })).toThrowError(
      "invalid-brew-type",
    );
  });

  it("preserves Canvas extraction and missing-image inspection", () => {
    const source = fixtureSource(canvasFixture);
    expect(extractCanvasBrews(source)).toEqual([
      {
        name: "Lobo",
        payload: adversaryFixture,
      },
    ]);
    expect(countMissingCanvasImages(source)).toBe(1);
    const detected = detectResource(source);
    expect(detected).toMatchObject({
      kind: "canvas",
      name: "The Crossing",
      missingImages: 1,
    });
  });

  it("preserves backup IDs and Canvas documents", () => {
    const built = JSON.parse(buildBackup([savedBrewFixture], [canvasFixture]));
    expect(built).toMatchObject({
      format: backupFixture.format,
      version: backupFixture.version,
      brews: [savedBrewFixture],
      sessions: [canvasFixture],
    });
    const detected = detectResource(fixtureSource(backupFixture));
    expect(detected).toEqual({
      kind: "backup",
      brews: [savedBrewFixture],
      sessions: [fixtureSource(canvasFixture)],
      characters: [],
    });
  });

  it("carries characters in the backup and detects character files", () => {
    const character = { schemaVersion: 14, identity: { name: "Dakute" }, creation: {} };
    const built = buildBackup([], [], [character]);
    expect(JSON.parse(built).characters).toEqual([character]);
    expect(detectResource(built)).toMatchObject({ kind: "backup", characters: [character] });

    expect(detectResource(JSON.stringify(character))).toEqual({
      kind: "character",
      value: character,
      name: "Dakute",
    });
    expect(
      detectResource(
        JSON.stringify({ format: "dagacorazon-character", version: 1, character }),
      ),
    ).toMatchObject({ kind: "character", value: character });
    expect(() =>
      detectResource(JSON.stringify({ format: "dagacorazon-character", version: 2, character })),
    ).toThrow("unsupported-version");
  });
});
