import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";

describe("CharacterCardsPanel collections and Recall", () => {
  it("renders advanced state, lifecycle controls, and partial external results", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en"
        character={hydrated.character}
        cards={hydrated.cards}
        resolvedCards={hydrated.resolvedCards}
        externalInstructions={[{
          id: "external-1",
          target: "ally",
          effect: "notify-table",
          amount: 2,
          source: {
            instanceId: "bard",
            definitionId: "class.bard",
            featureId: "example",
            actionId: "notify",
            mechanicId: "notification",
          },
        }]}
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
    expect(markup).toContain("Partial results");
    expect(markup).toContain("Notify Table: 2");
    expect(markup).toContain("Start session");
    expect(markup).toContain("End scene");
    expect(markup).toContain("Channel Raw Power");
  });

  it("labels Vault cards inactive and offers the Loadout and Vault manager", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "pt-br",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="pt"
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
    expect(markup).toContain("Inativa");
    expect(markup).toContain("Gerenciar Loadout e Cofre");
    // Cards no longer carry their own Recall control.
    expect(markup).not.toContain(">Recuperar<");
    expect(markup).toContain("Pick and Pull");
  });

  it("renders ownership-active cards in Features and warning-only immunities", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const notorious = createCharacterCardInstance({
      id: "notorious",
      definitionId: "domain.grace.notorious",
      location: { kind: "domain", zone: "loadout" },
    });
    const yarrow = createCharacterCardInstance({
      id: "yarrow",
      definitionId: "domain.codex.book-of-yarrow",
      location: { kind: "domain", zone: "loadout" },
    });
    yarrow.states["magic-immunity.immune"] = { kind: "toggle", value: true };
    const cards = [notorious, yarrow];
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) throw new Error("Missing ownership presentation fixture");

    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en"
        character={hydrated.character}
        cards={cards}
        resolvedCards={resolvedCards as NonNullable<(typeof resolvedCards)[number]>[]}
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
    expect(markup).toContain("Always-active features · 1");
    expect(markup).toContain("Notorious");
    expect(markup).toContain("Loadout · 1");
    expect(markup).toContain("Magic damage immunity is active");
    expect(markup).toContain("Damage application remains player-controlled");
  });

  it("keeps Vitality choices correctable in the Vault without Recall or rest movement", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const card = createCharacterCardInstance({ id: "vitality", definitionId: "domain.blade.vitality", location: { kind: "domain", zone: "vault" } });
    card.states["main.benefits"] = { kind: "multiSelect", values: ["stress-slot", "hit-point-slot"] };
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Vitality card");
    const markup = renderToStaticMarkup(<CharacterCardsPanel
      language="en" character={hydrated.character} cards={[card]} resolvedCards={[resolved]}
      externalInstructions={[]} restPlanning onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
      onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
    />);
    expect(markup).toContain("Permanent Benefits · 2/2");
    expect(markup).toContain("Confirm selection");
    expect(markup).not.toContain("Move to Loadout");
    expect(markup).not.toContain(">Recall<");
  });
});
