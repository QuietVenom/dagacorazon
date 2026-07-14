import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PlayerCharacterSheet } from "@/components/player-character-sheet";
import { createCharacterCardInstance, enterBeastform } from "@/lib/card-runtime";

describe("PlayerCharacterSheet attacks, effects, and equipment", () => {
  it("presents the form attack and visibly disables equipped weapons", () => {
    const character = {
      ...createTestPlayerCharacter(),
  baseStats: { ...createTestPlayerCharacter().baseStats, level: 1, maxStress: 10 },
      marked: { ...createTestPlayerCharacter().marked, stress: 0, hope: 6 },
    };
    const druid = createCharacterCardInstance({ id: "druid", definitionId: "class.druid", location: { kind: "always" } });
    const entered = enterBeastform({
      character,
      cards: [druid],
      selection: { definitionId: "beastform.agile-scout", sourceDefinitionIds: [], advantageIds: [], featureIds: [] },
    });
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet language="en" character={entered.character} cards={entered.cards} />,
    );
    expect(markup).toContain("Beastform attack");
    expect(markup).toContain("Agile Scout");
    expect(markup).toContain("Weapon attacks are unavailable while Beastform is active.");
    expect(markup).toContain('data-disabled="true"');
  });

  it("lists weapons only, with Giant Reach on a Melee weapon, and no attack a card declares", () => {
    const character = {
      ...createTestPlayerCharacter(),
  baseStats: { ...createTestPlayerCharacter().baseStats, proficiency: 3 },
      equipment: [{
        id: "sword", name: "Sword", category: "Physical Weapon" as const,
        equippedSlot: "primary" as const, trait: "strength" as const,
        range: "Melee" as const, damage: "d10", damageType: "Physical" as const,
        features: [], effects: [],
      }],
    };
    const cards = [
      createCharacterCardInstance({ id: "drakona", definitionId: "ancestry.drakona", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "ribbet", definitionId: "ancestry.ribbet", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "giant", definitionId: "ancestry.giant", location: { kind: "always" } }),
    ];
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet language="en" character={character} cards={cards} />,
    );
    // Attacks a card declares are used from the card, not from this module.
    expect(markup).not.toContain("Card attack");
    expect(markup).not.toContain("3d8");
    expect(markup).not.toContain("3d12");
    expect(markup).toContain("Sword");
    expect(markup).toContain("Very Close");
    expect(markup).toContain("wrap-break-word");
  });
});
