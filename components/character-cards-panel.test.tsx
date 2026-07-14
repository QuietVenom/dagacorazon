import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";

describe("CharacterCardsPanel facade", () => {
  it("renders mobile-friendly Loadout, Vault, coverage, actions, and rest controls", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "es",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="es"
        character={hydrated.character}
        cards={hydrated.cards}
        resolvedCards={hydrated.resolvedCards}
        externalInstructions={[]}
        restPlanning={false}
        onExecute={vi.fn()}
        onRecall={vi.fn()}
        onStateChange={vi.fn()}
        onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()}
        onCompleteLongRest={vi.fn()}
        onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("Cartas y rasgos");
    expect(markup).toContain("Equipamiento");
    expect(markup).toContain("Bóveda");
    expect(markup).toContain("Arcana-Touched");
    expect(markup).toContain("Estructurada");
    expect(markup).toContain("Completar descanso corto");
    expect(markup).toContain("Switch Hope and Fear Dice");
    expect(markup).toContain("Rasgos siempre activos");
    expect(markup).toContain("Sorcerer");
    expect(markup).toContain("Arcane Sense");
    expect(markup).toContain("Manual");
    expect(markup).toContain("Channel Raw Power");
  });
});
