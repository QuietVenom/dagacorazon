import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";

describe("CharacterCardsPanel state and lifecycle", () => {
  it("lets the player correct a consumed usage from the usage line", () => {
    const guardian = createCharacterCardInstance({ id: "guardian", definitionId: "class.guardian", location: { kind: "always" } });
    guardian.states["unstoppable.unstoppable-use"] = { kind: "usage", used: 1 };
    const resolved = getCard("class.guardian", "en");
    if (!resolved) throw new Error("Missing Guardian card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character}
        cards={[guardian]} resolvedCards={[resolved]} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    // The spent use is a ticked box the player can untick, with its window.
    const use = markup.match(/<button[^>]*aria-label="Unstoppable: use 1 of 1"[^>]*>/)?.[0] ?? "";
    expect(use).toContain('role="checkbox"');
    expect(use).toContain('aria-checked="true"');
    expect(use).not.toContain('disabled=""');
    expect(markup).toContain("Per long rest");
  });

  it("renders correctable Ancestry and Community controls without a feature-specific roller", () => {
    const cards = [
      createCharacterCardInstance({ id: "goblin", definitionId: "ancestry.goblin", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "galapa", definitionId: "ancestry.galapa", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "seaborne", definitionId: "community.seaborne", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "orderborne", definitionId: "community.orderborne", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "wanderborne", definitionId: "community.wanderborne", location: { kind: "always" } }),
    ];
    cards[0].states["danger-sense.danger-sense-use"] = { kind: "usage", used: 1 };
    cards[1].states["retract.retracted"] = { kind: "toggle", value: true };
    cards[2].states["know-the-tide.tide-tokens"] = { kind: "tokens", value: 2 };
    cards[3].states["dedicated.dedicated-use"] = { kind: "usage", used: 1 };
    cards[4].states["nomadic-pack.nomadic-pack-use"] = { kind: "usage", used: 1 };
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) throw new Error("Missing ancestry/community card");
    const character = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character;
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={character} cards={cards} resolvedCards={resolvedCards as NonNullable<(typeof resolvedCards)[number]>[]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()}
        onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toMatch(/aria-checked="true"[^>]*aria-label="Danger Sense: use 1 of 1"/);
    expect(markup).toContain("Know the Tide tokens: 2");
    expect(markup).toContain('aria-label="Decrease Know the Tide tokens"');
    expect(markup).toContain('aria-label="Increase Know the Tide tokens"');
    expect(markup).toMatch(/aria-checked="true"[^>]*aria-label="Dedicated: use 1 of 1"/);
    expect(markup).toMatch(/aria-checked="true"[^>]*aria-label="Nomadic Pack: use 1 of 1"/);
    expect(markup).toContain("Retracted");
    expect(markup).toContain('role="switch"');
    expect(markup).toContain('aria-checked="true"');
    expect(markup).not.toContain("Danger Sense dice roller");
    expect(markup).not.toContain("Dedicated d20");
  });

  it("makes stored Prayer Dice player-correctable", () => {
    const seraph = createCharacterCardInstance({ id: "seraph", definitionId: "class.seraph", location: { kind: "always" } });
    seraph.states["prayer-dice.prayer-dice"] = { kind: "storedResults", values: [2, 4] };
    const resolved = getCard("class.seraph", "en");
    if (!resolved) throw new Error("Missing Seraph card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character}
        cards={[seraph]} resolvedCards={[resolved]} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("Prayer Dice · d4");
    expect(markup).toContain('aria-label="Remove stored Prayer Dice 2"');
    expect(markup).toContain('aria-label="Remove stored Prayer Dice 4"');
    expect(markup).toContain('aria-label="Add Prayer Dice"');
  });

  it("shows amplified usage limits when the amplifier card is active", () => {
    const foundation = createCharacterCardInstance({ id: "divine-wielder", definitionId: "subclass.seraph.divine-wielder.foundation", location: { kind: "always" } });
    const devout = createCharacterCardInstance({ id: "devout", definitionId: "subclass.seraph.divine-wielder.specialization", location: { kind: "always" } });
    const resolvedFoundation = getCard("subclass.seraph.divine-wielder.foundation", "en");
    const resolvedDevout = getCard("subclass.seraph.divine-wielder.specialization", "en");
    if (!resolvedFoundation || !resolvedDevout) throw new Error("Missing Divine Wielder cards");
    const baseProps = {
      language: "en" as const,
      character: projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character,
      externalInstructions: [], restPlanning: false,
      onExecute: vi.fn(), onRecall: vi.fn(), onStateChange: vi.fn(), onRestMove: vi.fn(), onToggleRestPlanning: vi.fn(),
      onCompleteShortRest: vi.fn(), onCompleteLongRest: vi.fn(), onLifecycle: vi.fn(),
    };
    const amplified = renderToStaticMarkup(
      <CharacterCardsPanel {...baseProps} cards={[foundation, devout]} resolvedCards={[resolvedFoundation, resolvedDevout]} />,
    );
    expect(amplified).toContain('aria-label="Sparing Touch: use 2 of 2"');
    const base = renderToStaticMarkup(
      <CharacterCardsPanel {...baseProps} cards={[foundation]} resolvedCards={[resolvedFoundation]} />,
    );
    expect(base).toContain('aria-label="Sparing Touch: use 1 of 1"');
    expect(base).not.toContain("Sparing Touch: use 2 of");
  });

  it("renders Transcendence benefit selection through the generic mode controls", () => {
    const transcendence = createCharacterCardInstance({ id: "transcendence", definitionId: "subclass.sorcerer.elemental-origin.mastery", location: { kind: "always" } });
    const resolved = getCard("subclass.sorcerer.elemental-origin.mastery", "en");
    if (!resolved) throw new Error("Missing Transcendence card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character}
        cards={[transcendence]} resolvedCards={[resolved]} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("First benefit");
    expect(markup).toContain("Second benefit");
    expect(markup).toContain("Severe Threshold");
    expect(markup).toContain('aria-label="Transcendence: use 1 of 1"');
  });

  it("keeps Strange Patterns disabled outside the Long Rest window", () => {
    const wizard = createCharacterCardInstance({ id: "wizard", definitionId: "class.wizard", location: { kind: "always" } });
    const resolved = getCard("class.wizard", "en");
    if (!resolved) throw new Error("Missing Wizard card");
    const baseProps = {
      language: "en" as const, character: projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character,
      cards: [wizard], resolvedCards: [resolved], externalInstructions: [], restPlanning: false,
      onExecute: vi.fn(), onRecall: vi.fn(), onStateChange: vi.fn(), onRestMove: vi.fn(), onToggleRestPlanning: vi.fn(),
      onCompleteShortRest: vi.fn(), onCompleteLongRest: vi.fn(), onLifecycle: vi.fn(),
    };
    const closed = renderToStaticMarkup(<CharacterCardsPanel {...baseProps} longRestPlanning={false} />);
    expect(closed).toContain("This value can only change while preparing a Long Rest.");
    expect(closed).toMatch(/type="number"[^>]*disabled/);
    const open = renderToStaticMarkup(<CharacterCardsPanel {...baseProps} longRestPlanning />);
    expect(open).not.toContain("This value can only change while preparing a Long Rest.");
  });

  it("disables an empty token-spend selector until Current Tokens is restored", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const thornSkin = createCharacterCardInstance({ id: "thorn-skin", definitionId: "domain.sage.thorn-skin", location: { kind: "domain", zone: "loadout" } });
    const resolved = getCard(thornSkin.definitionId, "en");
    if (!resolved) throw new Error("Missing Thorn Skin card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={hydrated.character} cards={[thornSkin]} resolvedCards={[resolved]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
        onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    const control = markup.split("Spend Tokens And Roll")[1]?.split("</fieldset>")[0] ?? "";
    expect(control).toContain("Tokens Spent · 0 available");
    expect(control).toContain('value="0"');
    expect(control.match(/disabled=""/g)).toHaveLength(2);
  });
});
