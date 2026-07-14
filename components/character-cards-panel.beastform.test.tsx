import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance, enterBeastform } from "@/lib/card-runtime";

describe("CharacterCardsPanel Beastform", () => {
  it("renders a tier-filtered Beastform selector and active profile", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const character = {
      ...hydrated.character,
      baseStats: { ...hydrated.character.baseStats, level: 1, maxStress: 10 },
      marked: { ...hydrated.character.marked, stress: 0, hope: 6 },
    };
    const druid = createCharacterCardInstance({ id: "druid", definitionId: "class.druid", location: { kind: "always" } });
    const resolved = getCard("class.druid", "en");
    if (!resolved) throw new Error("Missing Druid card");
    const selector = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={character} cards={[druid]} resolvedCards={[resolved]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()}
        onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
        onEnterBeastform={vi.fn()} onLeaveBeastform={vi.fn()}
        onExecuteBeastformAction={vi.fn()}
      />,
    );
    expect(selector).toContain("Agile Scout");
    expect(selector).not.toContain("Armored Sentry");
    expect(selector).toContain("Normal entry");
    expect(selector).toContain("Evolution (3 Hope)");

    const active = enterBeastform({
      character,
      cards: [druid],
      selection: { definitionId: "beastform.agile-scout", sourceDefinitionIds: [], advantageIds: [], featureIds: [] },
    });
    const activeMarkup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={active.character} cards={active.cards} resolvedCards={[resolved]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()}
        onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
        onEnterBeastform={vi.fn()} onLeaveBeastform={vi.fn()}
        onExecuteBeastformAction={vi.fn()}
      />,
    );
    expect(activeMarkup).toContain("Leave Beastform");
    expect(activeMarkup).toContain("Agility +1");
    expect(activeMarkup).toContain("Fragile");
    expect(activeMarkup).toContain("Move up to Far range");
  });
});
