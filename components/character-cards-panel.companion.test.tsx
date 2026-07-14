import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/character-cards-panel";
import {
  normalizeProgressionLedger,
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { createRangerCompanion } from "@/lib/ranger-companion";

describe("CharacterCardsPanel Ranger Companion", () => {
  const beastbound = () => {
    const record = structuredClone(createTestPlayerCharacterRecord());
    record.level = 4;
    record.progression = normalizeProgressionLedger(4);
    record.creation.classCardInstanceId = "ranger";
    record.creation.foundationCardInstanceId = "beastbound";
    record.creation.domainCardInstanceIds = [null, null];
    record.cards = [
      createCharacterCardInstance({ id: "human", definitionId: "ancestry.human", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "loreborne", definitionId: "community.loreborne", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "ranger", definitionId: "class.ranger", location: { kind: "always" } }),
      createCharacterCardInstance({ id: "beastbound", definitionId: "subclass.ranger.beastbound.foundation", location: { kind: "always" } }),
    ];
    record.companion = { ...createRangerCompanion(), name: "Morrow", training: [{ optionId: "aware" }, { optionId: "creature-comfort" }] };
    return projectPlayerCharacterRecord(record, "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
  };

  it("renders the Beastbound Companion in blocks only when eligible", () => {
    const hydrated = beastbound();
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={hydrated.character} cards={hydrated.cards} resolvedCards={hydrated.resolvedCards}
        companion={hydrated.companion} externalInstructions={[]} restPlanning={false} longRestPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()} onToggleLongRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()}
        onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()} onCompanionChange={vi.fn()} onCompanionAction={vi.fn()}
      />,
    );
    expect(markup).toContain("Ranger Companion");
    for (const block of [
      "Companion profile",
      "Stress",
      "Companion Experiences",
      "Attack and damage",
      "Training 2/",
    ]) {
      expect(markup).toContain(`aria-label="${block}`);
    }
    // The Stress tracker prints marked and total: 0, then "/3".
    expect(markup).toMatch(/>0<span[^>]*>\/3<\/span>/);
    expect(markup).toContain("Gain a Hope");
    // The shared strip of look-alike buttons is gone.
    expect(markup).not.toContain("Confirmed actions");
    expect(markup).not.toContain("Correct:");
    expect(markup).toContain("max-w-full");
    expect(markup).not.toContain("adversary health");

    const ineligible = projectPlayerCharacterRecord(createTestPlayerCharacterRecord(), "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    const withoutCompanion = renderToStaticMarkup(
      <CharacterCardsPanel language="en" character={ineligible.character} cards={ineligible.cards} resolvedCards={ineligible.resolvedCards}
        companion={null} externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()}
        onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()}
        onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()} onCompanionChange={vi.fn()} onCompanionAction={vi.fn()} />,
    );
    expect(withoutCompanion).not.toContain("Ranger Companion");
  });

  it("offers Companion Stress and availability corrections", () => {
    const hydrated = beastbound();
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={hydrated.character} cards={hydrated.cards} resolvedCards={hydrated.resolvedCards}
        companion={hydrated.companion} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()}
        onLifecycle={vi.fn()} onCompanionChange={vi.fn()} onCompanionAction={vi.fn()}
      />,
    );
    expect(markup).toContain('aria-label="Clear a Companion Stress"');
    expect(markup).toContain('aria-label="Mark a Companion Stress"');
    expect(markup).toContain("Mark unavailable");
  });

  it("keeps Bonded as a narrative Feature Roll with its complete guidance", () => {
    const hydrated = beastbound();
    if (!hydrated.companion) throw new Error("Missing Ranger Companion");
    const companion = {
      ...hydrated.companion,
      markedStress: 1,
      training: [{ optionId: "bonded" as const }],
    };
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={{ ...hydrated.character, marked: { ...hydrated.character.marked, hp: 0 } }}
        cards={hydrated.cards} resolvedCards={hydrated.resolvedCards} companion={companion}
        externalInstructions={[]} restPlanning={false} onExecute={vi.fn()} onRecall={vi.fn()}
        onStateChange={vi.fn()} onRestMove={vi.fn()} onToggleRestPlanning={vi.fn()}
        onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()} onLifecycle={vi.fn()}
        onCompanionChange={vi.fn()} onCompanionAction={vi.fn()}
      />,
    );
    expect(markup).toContain("Roll the d6s");
    expect(markup).toContain("Roll a number of d6s equal to the unmarked Stress slots");
    expect(markup).toContain("Clear your last Hit Point and return to the scene");
    expect(markup).not.toContain("Confirm Bonded result");
  });

  it("offers Loyal Friend only with the Beastbound Mastery card", () => {
    const withMastery = (() => {
      const record = structuredClone(createTestPlayerCharacterRecord());
      record.level = 4;
      record.progression = normalizeProgressionLedger(4);
      record.creation.classCardInstanceId = "ranger";
      record.creation.foundationCardInstanceId = "beastbound";
      record.creation.domainCardInstanceIds = [null, null];
      record.cards = [
        createCharacterCardInstance({ id: "human", definitionId: "ancestry.human", location: { kind: "always" } }),
        createCharacterCardInstance({ id: "loreborne", definitionId: "community.loreborne", location: { kind: "always" } }),
        createCharacterCardInstance({ id: "ranger", definitionId: "class.ranger", location: { kind: "always" } }),
        createCharacterCardInstance({ id: "beastbound", definitionId: "subclass.ranger.beastbound.foundation", location: { kind: "always" } }),
        createCharacterCardInstance({ id: "beastbound-mastery", definitionId: "subclass.ranger.beastbound.mastery", location: { kind: "always" } }),
      ];
      record.companion = { ...createRangerCompanion(), name: "Morrow" };
      return projectPlayerCharacterRecord(record, "en", { equipment: createTestPlayerCharacterDefinitions().equipment });
    })();
    const markup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={withMastery.character} cards={withMastery.cards} resolvedCards={withMastery.resolvedCards}
        companion={withMastery.companion} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()}
        onLifecycle={vi.fn()} onCompanionChange={vi.fn()} onCompanionAction={vi.fn()}
      />,
    );
    // Loyal Friend is one more card of the Companion, with its official text.
    expect(markup).toMatch(/<h3[^>]*>Loyal Friend<\/h3>/);
    expect(markup).toContain("I take the hit");
    expect(markup).toContain("My companion takes it");
    expect(markup).toContain("Training 0/5");

    const withoutMastery = beastbound();
    const baseMarkup = renderToStaticMarkup(
      <CharacterCardsPanel
        language="en" character={withoutMastery.character} cards={withoutMastery.cards} resolvedCards={withoutMastery.resolvedCards}
        companion={withoutMastery.companion} externalInstructions={[]} restPlanning={false}
        onExecute={vi.fn()} onRecall={vi.fn()} onStateChange={vi.fn()} onRestMove={vi.fn()}
        onToggleRestPlanning={vi.fn()} onCompleteShortRest={vi.fn()} onCompleteLongRest={vi.fn()}
        onLifecycle={vi.fn()} onCompanionChange={vi.fn()} onCompanionAction={vi.fn()}
      />,
    );
    expect(baseMarkup).not.toContain("Loyal Friend");
  });
});
