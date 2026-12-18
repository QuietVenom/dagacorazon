import { describe, expect, it } from "vitest";
import { getCard } from "@/lib/card-catalog";
import {
  cardStateKey,
  createCharacterCardInstance,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { resourceLanguage } from "@/lib/i18n-core";
import { activeModes } from "@/lib/pdf-sheet/active-modes";
import { projectPlayerCharacterRecord } from "@/lib/player-character-record";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const hydrated = projectPlayerCharacterRecord(
  createTestPlayerCharacterRecord(),
  resourceLanguage("es"),
  { equipment: createTestPlayerCharacterDefinitions().equipment },
);
const modes = (
  cards: readonly CharacterCardInstance[] = hydrated.cards,
  character = hydrated.character,
) => activeModes({ character, cards, language: "es" });

describe("activeModes", () => {
  it("lists nothing for a character at rest, also with a charge that rests on", () => {
    // Rune Ward's "Charged" rests on: it is a mark, not a mode.
    expect(modes()).toEqual([]);
  });

  it("names a card's switch that is on, in the language", () => {
    const frenzy = (frenzied: boolean): CharacterCardInstance => ({
      ...createCharacterCardInstance({
        id: "frenzy",
        definitionId: "domain.blade.frenzy",
        location: { kind: "domain", zone: "loadout" },
      }),
      states: { [cardStateKey("main", "frenzied")]: { kind: "toggle", value: frenzied } },
    });
    const name = getCard("domain.blade.frenzy", "es")!.content.name;
    expect(modes([...hydrated.cards, frenzy(false)])).toEqual([]);
    expect(modes([...hydrated.cards, frenzy(true)])).toEqual([name]);
    // In the Vault the card is not active, and its switch changes nothing.
    expect(
      modes([
        ...hydrated.cards,
        { ...frenzy(true), location: { kind: "domain", zone: "vault" } },
      ]),
    ).toEqual([]);
  });

  it("names the character's conditions and an item's switch", () => {
    const character = {
      ...hydrated.character,
      conditions: ["vulnerable" as const],
      equipment: hydrated.character.equipment.map((item) =>
        item.equippedSlot === "armor" ? { ...item, switchesOn: ["reinforced"] } : item,
      ),
    };
    const armor = character.equipment.find((item) => item.equippedSlot === "armor")!;
    expect(modes(hydrated.cards, character)).toEqual([armor.name, "Vulnerable"]);
  });
});
