import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { render } from "@testing-library/react";
import { vi } from "vitest";
import {
  CharacterCardsPanel,
  type CharacterCardsPanelProps,
} from "@/components/character-cards-panel";
import {
  PlayerCharacterSheet,
  type PlayerCharacterSheetProps,
} from "@/components/player-character-sheet";
import {
  normalizeProgressionLedger,
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import type { Language } from "@/lib/i18n-core";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import {
  createRangerCompanion,
  type RangerCompanionRecord,
} from "@/lib/ranger-companion";

const resourceLanguage = (language: Language) =>
  language === "pt" ? "pt-br" : language;

export function createCharacterCardsPanelProps(
  overrides: Partial<CharacterCardsPanelProps> = {},
): CharacterCardsPanelProps {
  const language = overrides.language ?? "en";
  const hydrated = projectPlayerCharacterRecord(
    createTestPlayerCharacterRecord(),
    resourceLanguage(language),
    { equipment: createTestPlayerCharacterDefinitions().equipment },
  );

  return {
    language,
    character: hydrated.character,
    cards: hydrated.cards,
    resolvedCards: hydrated.resolvedCards,
    externalInstructions: [],
    restPlanning: false,
    onExecute: vi.fn<CharacterCardsPanelProps["onExecute"]>(),
    onRecall: vi.fn<CharacterCardsPanelProps["onRecall"]>(),
    onStateChange: vi.fn<CharacterCardsPanelProps["onStateChange"]>(),
    onRestMove: vi.fn<CharacterCardsPanelProps["onRestMove"]>(),
    onToggleRestPlanning:
      vi.fn<CharacterCardsPanelProps["onToggleRestPlanning"]>(),
    onToggleLongRestPlanning:
      vi.fn<
        NonNullable<CharacterCardsPanelProps["onToggleLongRestPlanning"]>
      >(),
    onCompleteShortRest:
      vi.fn<CharacterCardsPanelProps["onCompleteShortRest"]>(),
    onCompleteLongRest:
      vi.fn<CharacterCardsPanelProps["onCompleteLongRest"]>(),
    onLifecycle: vi.fn<CharacterCardsPanelProps["onLifecycle"]>(),
    ...overrides,
  };
}

export function renderCharacterCardsPanel(
  overrides: Partial<CharacterCardsPanelProps> = {},
) {
  const props = createCharacterCardsPanelProps(overrides);
  return {
    props,
    ...render(<CharacterCardsPanel {...props} />),
  };
}

export function createPlayerCharacterSheetProps(
  overrides: Partial<PlayerCharacterSheetProps> = {},
): PlayerCharacterSheetProps {
  const hydrated = projectPlayerCharacterRecord(
    createTestPlayerCharacterRecord(),
    resourceLanguage(overrides.language ?? "en"),
    { equipment: createTestPlayerCharacterDefinitions().equipment },
  );
  return {
    language: "en",
    character: hydrated.character,
    cards: hydrated.cards,
    ...overrides,
  };
}

export function renderPlayerCharacterSheet(
  overrides: Partial<PlayerCharacterSheetProps> = {},
) {
  const props = createPlayerCharacterSheetProps(overrides);
  return {
    props,
    ...render(<PlayerCharacterSheet {...props} />),
  };
}

export function createRangerCompanionFixture(
  companionOverrides: Partial<RangerCompanionRecord> = {},
) {
  const record = structuredClone(createTestPlayerCharacterRecord());
  record.level = 4;
  record.progression = normalizeProgressionLedger(4);
  record.creation.classCardInstanceId = "ranger";
  record.creation.foundationCardInstanceId = "beastbound";
  record.creation.domainCardInstanceIds = [null, null];
  record.cards = [
    createCharacterCardInstance({
      id: "human",
      definitionId: "ancestry.human",
      location: { kind: "always" },
    }),
    createCharacterCardInstance({
      id: "loreborne",
      definitionId: "community.loreborne",
      location: { kind: "always" },
    }),
    createCharacterCardInstance({
      id: "ranger",
      definitionId: "class.ranger",
      location: { kind: "always" },
    }),
    createCharacterCardInstance({
      id: "beastbound",
      definitionId: "subclass.ranger.beastbound.foundation",
      location: { kind: "always" },
    }),
  ];
  record.companion = {
    ...createRangerCompanion(),
    name: "Morrow",
    ...companionOverrides,
  };
  return projectPlayerCharacterRecord(record, "en", {
    equipment: createTestPlayerCharacterDefinitions().equipment,
  });
}
