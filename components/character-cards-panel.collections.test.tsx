// @vitest-environment jsdom
import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel, mountedMarkup } from "@/components/test/character-sheet-fixtures";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";

describe("CharacterCardsPanel collections and Recall", () => {
  it("renders partial external results above the card area", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const markup = mountedMarkup(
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


      />,
    );
    expect(markup).toContain("Partial results");
    expect(markup).toContain("Notify Table: 2");
    // Rests and the session belong to the Rest module, never to the cards.
    expect(markup).not.toContain("Start session");
    expect(markup).not.toContain("End scene");
  });

  it("lists Vault cards with their placement and offers the Loadout and Vault manager", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "pt-br",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const markup = mountedMarkup(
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


      />,
    );
    // A Vault card states where it is; its controls are read-only there.
    expect(markup).toContain("Cofre · Nível 1");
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

    const panel = (view: "domain" | "features") => (
      <CharacterCardsPanel
        view={view}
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
      />
    );
    const text = (markup: string) => markup.replace(/<[^>]+>/g, "");
    // Notorious is always active, so it is a feature and not a Loadout card.
    const domain = mountedMarkup(panel("domain"));
    expect(text(domain)).toContain("Domain 1Features 1");
    expect(domain).not.toContain("Notorious");
    expect(domain).toContain("Magic damage immunity is active");
    expect(domain).toContain("Damage application remains player-controlled");
    expect(mountedMarkup(panel("features"))).toContain("Notorious");
  });

  it("keeps Vitality choices correctable in the Vault without Recall or rest movement", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const card = createCharacterCardInstance({ id: "vitality", definitionId: "domain.blade.vitality", location: { kind: "domain", zone: "vault" } });
    card.states["main.benefits"] = { kind: "multiSelect", values: ["stress-slot", "hit-point-slot"] };
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Vitality card");
    const markup = mountedMarkup(<CharacterCardsPanel
      language="en" character={hydrated.character} cards={[card]} resolvedCards={[resolved]}
      externalInstructions={[]} restPlanning onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
      onRestMove={vi.fn()}
    />, "Change");
    // The card states the choice; "Change" opens it for correction.
    expect(markup).toContain("Permanent Benefits: Stress Slot · Hit Point Slot");
    expect(markup).toContain("Permanent Vault");
    expect(markup).toContain("Permanent Benefits · 2/2");
    expect(markup).toContain("Confirm selection");
    expect(markup).not.toContain("Move to Loadout");
    expect(markup).not.toContain(">Recall<");
  });
});
