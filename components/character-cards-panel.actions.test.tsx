import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance, mutateCardState } from "@/lib/card-runtime";

describe("CharacterCardsPanel actions and rolls", () => {
  it("offers an action that answers a roll with no roll recorded and no trigger confirmation", () => {
    // Strange Patterns follows a Duality Roll the Sheet may never have seen.
    const guardian = createCharacterCardInstance({ id: "wizard", definitionId: "class.wizard", location: { kind: "always" } });
    const resolved = getCard("class.wizard", "en");
    if (!resolved) throw new Error("Missing Wizard card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character}
        cards={[guardian]} resolvedCards={[resolved]} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    const control = markup.split("Resolve Strange Pattern")[1]?.split("</fieldset>")[0] ?? "";
    expect(markup).not.toContain("I confirm the trigger occurred");
    expect(markup).not.toContain("activation condition is not met");
    expect(control).not.toContain("Confirm the required triggering event and values.");
    expect(control).toContain("Execute");
    expect(control).not.toContain('disabled=""');
  });

  it("renders Rally as one upgraded die with a correctable session use", () => {
    const bard = createCharacterCardInstance({ id: "bard", definitionId: "class.bard", location: { kind: "always" } });
    const resolved = getCard("class.bard", "en");
    if (!resolved) throw new Error("Missing Bard card");
    const base = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character;
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={{ ...base, baseStats: { ...base.baseStats, level: 5 } }}
        cards={[bard]} resolvedCards={[resolved]} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()}
        onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("Rally Die");
    expect(markup).toContain("Feature Roll");
    expect(markup).toContain("1d8");
    expect(markup).toContain('aria-label="Rally: use 1 of 1"');
    expect(markup).toContain("Per session");
    expect(markup).not.toContain("Rally Dice:");
    expect(markup).not.toContain("Spend Rally On");
  });

  it("links completed rolls only when a feature defines result processing", () => {
    const arcaneCharge = createCharacterCardInstance({ id: "arcane-charge", definitionId: "subclass.sorcerer.primal-origin.mastery", location: { kind: "always" } });
    arcaneCharge.states["arcane-charge.charged"] = { kind: "mode", value: "active" };
    const resolvedArcaneCharge = getCard("subclass.sorcerer.primal-origin.mastery", "en");
    if (!resolvedArcaneCharge) throw new Error("Missing Arcane Charge card");
    const character = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment }).character;
    const arcaneMarkup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={character} cards={[arcaneCharge]} resolvedCards={[resolvedArcaneCharge]}
        completedRoll={{ id: "damage", characterId: character.id, rollType: "damage", dice: [{ sides: 10, value: 6 }], modifier: 0, total: 6 }}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
        onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    const empowerControl = arcaneMarkup.split("Empower Damage")[1]?.split("</fieldset>")[0] ?? "";
    expect(empowerControl).not.toContain('disabled=""');

    const expertise = createCharacterCardInstance({ id: "expertise", definitionId: "subclass.wizard.school-of-knowledge.mastery", location: { kind: "always" } });
    const resolvedExpertise = getCard("subclass.wizard.school-of-knowledge.mastery", "en");
    if (!resolvedExpertise) throw new Error("Missing Honed Expertise card");
    const expertiseMarkup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={character} cards={[expertise]} resolvedCards={[resolvedExpertise]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
        onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(expertiseMarkup).toContain("Roll Honed Expertise");
    expect(expertiseMarkup).toContain("Feature Roll");
    expect(expertiseMarkup).toContain("1d6");
    expect(expertiseMarkup).not.toContain("Resolve Honed Expertise");
    expect(expertiseMarkup).not.toContain("Confirm result 5+");
  });

  it("renders shared Domain spell, token, note, and roll-purpose controls", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const ids = [
      "domain.codex.book-of-ava",
      "domain.sage.thorn-skin",
      "domain.grace.copycat",
      "domain.midnight.spellcharge",
      "domain.valor.ground-pound",
    ];
    const cards = ids.map((definitionId, index) => createCharacterCardInstance({ id: `reviewed-${index}`, definitionId, location: { kind: "domain", zone: "loadout" } }));
    cards[1].states["main.current-tokens"] = { kind: "tokens", value: 1 };
    const resolvedCards = ids.map((id) => getCard(id, "en"));
    if (resolvedCards.some((card) => !card)) throw new Error("Missing reviewed Domain card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={hydrated.character} cards={cards} resolvedCards={resolvedCards as NonNullable<(typeof resolvedCards)[number]>[]}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
        onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("Power Push");
    expect(markup).toContain("Ice Spike");
    expect(markup).toContain("Spellcast Roll");
    expect(markup).toContain("Damage Roll");
    expect(markup).toContain("Feature Roll");
    expect(markup).toContain("Current Tokens: 1 /");
    expect(markup).toContain("Tokens Spent");
    expect(markup).toContain("Copied Card or Feature");
    expect(markup).toContain('maxLength="120"');
    expect(markup).toContain("Spend Tokens And Damage Roll");
    expect(markup).toContain(">Spend Hope</legend>");
    expect(markup).toContain(">Damage Roll</legend>");
    expect(markup).not.toContain(">Strength Roll</legend>");
  });

  it("offers Banish's highest Feature Roll as an explicit, correctable Difficulty update", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const banish = createCharacterCardInstance({ id: "banish", definitionId: "domain.codex.banish", location: { kind: "domain", zone: "loadout" } });
    const resolved = getCard(banish.definitionId, "en");
    if (!resolved) throw new Error("Missing Banish card");
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={hydrated.character} cards={[banish]} resolvedCards={[resolved]}
        completedRoll={{
          id: "banish-roll", characterId: hydrated.character.id, rollType: "feature",
          dice: [{ sides: 20, value: 7 }, { sides: 20, value: 18 }], modifier: 0, total: 25,
          summary: "highest", summaryValue: 18,
          source: { instanceId: banish.id, definitionId: banish.definitionId, featureId: "main", actionId: "roll-feature", mechanicId: "feature-roll" },
        }}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
        onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
      />,
    );
    expect(markup).toContain("Set Difficulty to 18");
    expect(markup).toContain('aria-label="Decrease Difficulty"');
    expect(markup).toContain('aria-label="Increase Difficulty"');
  });

  it("renders eligible Damage dice for Not Good Enough and disables other faces", () => {
    const hydrated = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const card = createCharacterCardInstance({ id: "not-good-enough", definitionId: "domain.blade.not-good-enough", location: { kind: "domain", zone: "loadout" } });
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Not Good Enough card");
    const markup = renderToStaticMarkup(<CharacterCardsPanel
      language="en" character={hydrated.character} cards={[card]} resolvedCards={[resolved]}
      completedRoll={{ id: "damage", characterId: hydrated.character.id, rollType: "damage", dice: [{ sides: 8, value: 1 }, { sides: 8, value: 5 }, { sides: 8, value: 2 }], modifier: 0, total: 8 }}
      externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()}
      onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
    />);
    expect(markup).toContain("Eligible dice");
    expect(markup).toContain("d8: 1");
    expect(markup).toContain("d8: 5 · ineligible");
    expect(markup).toContain("d8: 2");
    expect(markup.match(/type="checkbox"/g)).toHaveLength(3);
    expect(markup.match(/disabled=""/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("explains derived conditions and reveals Force of Nature actions only while transformed", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const character = {
      ...hydrated.character,
      equipment: [],
      marked: {
        ...hydrated.character.marked,
        stress: hydrated.character.baseStats.maxStress,
      },
    };
    const cards = [
      createCharacterCardInstance({
        id: "bare-bones",
        definitionId: "domain.valor.bare-bones",
        location: { kind: "domain", zone: "loadout" },
      }),
      createCharacterCardInstance({
        id: "voice",
        definitionId: "domain.splendor.voice-of-reason",
        location: { kind: "domain", zone: "loadout" },
      }),
      createCharacterCardInstance({
        id: "force",
        definitionId: "domain.sage.force-of-nature",
        location: { kind: "domain", zone: "loadout" },
      }),
    ];
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) {
      throw new Error("Missing derived-condition presentation fixture");
    }
    const props = {
      language: "en" as const,
      character,
      resolvedCards: resolvedCards as NonNullable<(typeof resolvedCards)[number]>[],
      externalInstructions: [],
      restPlanning: false,
      onExecute: vi.fn(),
      onRecall: vi.fn(),
      onStateChange: vi.fn(),
      onRestMove: vi.fn(),
      onToggleRestPlanning: vi.fn(),
      onCompleteShortRest: vi.fn(),
      onCompleteLongRest: vi.fn(),
      onLifecycle: vi.fn(),
    };
    const inactive = renderToStaticMarkup(
      <CharacterCardsPanel {...props} cards={cards} />,
    );
    expect(inactive).toContain("Automatic unarmored benefits are active.");
    expect(inactive).toContain(
      "Damage Roll Proficiency +1 is active while Stress is full.",
    );
    expect(inactive).toContain("Mark Stress");
    expect(inactive).not.toContain(">Spend Hope</legend>");
    expect(inactive).not.toContain(">Clear Armor Slot</legend>");

    const transformed = mutateCardState({
      character,
      cards,
      instanceId: "force",
      featureId: "main",
      stateId: "transformed",
      operation: "set",
      value: true,
    });
    const active = renderToStaticMarkup(
      <CharacterCardsPanel {...props} cards={transformed} />,
    );
    expect(active).toContain(">Spend Hope</legend>");
    expect(active).toContain(">Clear Armor Slot</legend>");
  });
});
