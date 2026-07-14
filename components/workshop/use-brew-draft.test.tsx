import { describe, expect, it } from "vitest";
import { schemas } from "@/lib/creators";
import {
  adversaryFixture,
  equipmentFixture,
  savedBrewFixture,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";
import {
  createEmptyBrewDraft,
  deriveBrewPayload,
  loadSavedBrewDraft,
  startOfficialBrewDraft,
  startPortableBrewDraft,
} from "@/components/workshop/use-brew-draft";

const schema = (id: "adversary" | "equipment") => {
  const value = schemas.find((candidate) => candidate.id === id);
  if (!value) throw new Error(`missing-schema:${id}`);
  return value;
};

describe("Workshop draft transitions", () => {
  it("creates an empty type-aware draft", () => {
    expect(createEmptyBrewDraft(schema("adversary"))).toMatchObject({
      data: {},
      traits: [],
      effects: [],
      segments: [],
      trackers: { health: true, countdown: false, token: false },
      savedId: undefined,
    });
    expect(createEmptyBrewDraft(schema("equipment")).trackers.health).toBe(
      false,
    );
  });

  it("retains identity only when loading a saved Brew", () => {
    expect(
      loadSavedBrewDraft(schema("adversary"), savedBrewFixture).savedId,
    ).toBe("saved-lobo");
    expect(
      startOfficialBrewDraft(schema("adversary"), adversaryFixture).savedId,
    ).toBeUndefined();
    expect(
      startPortableBrewDraft(schema("adversary"), adversaryFixture).savedId,
    ).toBeUndefined();
  });

  it("keeps hidden canonical equipment values in the draft payload", () => {
    const draft = startOfficialBrewDraft(
      schema("equipment"),
      equipmentFixture,
    );
    draft.data = { ...draft.data, category: "Armor" };
    const payload = deriveBrewPayload(schema("equipment"), draft, "pt-br");
    expect(payload.data).toMatchObject({
      category: "Armor",
      trait: "Agility",
      damage: "1d8+1",
    });
    expect(payload.traits).toEqual(equipmentFixture.traits);
    expect(payload.language).toBe("pt-br");
  });

  it("normalizes enum-backed values without changing content language", () => {
    const draft = startPortableBrewDraft(schema("equipment"), {
      ...equipmentFixture,
      language: "es",
      data: {
        ...equipmentFixture.data,
        category: "Arma mágica",
        trait: "Fuerza",
      },
    });
    const payload = deriveBrewPayload(schema("equipment"), draft, "es");
    expect(payload.data.category).toBe("Magic Weapon");
    expect(payload.data.trait).toBe("Strength");
    expect(payload.language).toBe("es");
  });
});
