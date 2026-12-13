import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { fireEvent, render } from "@testing-library/react";
import { useLayoutEffect, useRef, type ReactElement } from "react";
import { copy as cardsCopy } from "@/components/character-cards/copy";
import { t } from "@/lib/i18n-core";
import { vi } from "vitest";
import { CharacterCardsWorkspace } from "@/components/character-cards/panel";
import type { CharacterCardsPanelProps } from "@/components/character-cards/types";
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
    ...overrides,
  };
}

/**
 * The Sheet's card area, as the Character Sheet mounts it, fed from one flat
 * set of props so a test states only what it cares about.
 */
export function CharacterCardsPanel({
  view = "auto",
  ...props
}: CharacterCardsPanelProps & {
  /**
   * Which carousel the test looks at. The Sheet opens on the Domain cards;
   * `auto` opens the features when the character has no card in the Loadout.
   */
  view?: "auto" | "domain" | "features";
}) {
  const host = useRef<HTMLDivElement>(null);
  const featuresFirst =
    view === "features" ||
    (view === "auto" &&
      !props.cards.some(
        (card) => card.location.kind === "domain" && card.location.zone === "loadout",
      ));
  useLayoutEffect(() => {
    if (!featuresFirst) return;
    const label = t(cardsCopy.subFeatures, props.language);
    Array.from(host.current?.querySelectorAll("button") ?? [])
      .find((button) => button.textContent?.startsWith(label))
      ?.click();
    // Once, on mount: the test drives the view from here on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const beastform =
    props.onEnterBeastform &&
    props.onLeaveBeastform &&
    props.onExecuteBeastformAction
      ? {
          enter: props.onEnterBeastform,
          leave: props.onLeaveBeastform,
          executeAction: props.onExecuteBeastformAction,
          restoreAction: props.onRestoreBeastformAction,
          saveFavorite: props.onSaveBeastformFavorite,
          removeFavorite: props.onRemoveBeastformFavorite,
        }
      : undefined;
  const rangerCompanion =
    props.onCompanionChange && props.onCompanionAction
      ? {
          companion: props.companion ?? null,
          change: props.onCompanionChange,
          execute: props.onCompanionAction,
        }
      : undefined;
  return (
    <div ref={host}>
    <CharacterCardsWorkspace
      model={{
        language: props.language,
        character: props.character,
        cards: props.cards,
        resolvedCards: props.resolvedCards,
      }}
      feedback={{
        notice: props.notice,
        completedRoll: props.completedRoll,
        externalInstructions: props.externalInstructions,
      }}
      lifecycle={{
        restPlanning: props.restPlanning,
        longRestPlanning: props.longRestPlanning ?? false,
      }}
      commands={{
        execute: props.onExecute,
        recall: props.onRecall,
        changeState: props.onStateChange,
        changeShapeshifterFeature: props.onShapeshifterFeatureChange,
        returnToOriginalForm: props.onShapeshifterReturn,
        moveForRest: props.onRestMove,
      }}
      beastform={beastform}
      rangerCompanion={rangerCompanion}
    />
    </div>
  );
}

/**
 * The markup of what the Sheet shows once mounted, floating modules included.
 * Use it where a test reads the rendered text instead of querying it.
 */
export function mountedMarkup(
  element: ReactElement,
  /** Press the control with this name first: an action opens its module. */
  open?: string,
): string {
  const view = render(element);
  if (open) {
    const control = Array.from(view.baseElement.querySelectorAll("button")).find(
      (button) =>
        (button.getAttribute("aria-label") ?? button.textContent ?? "").includes(open),
    );
    if (!control) throw new Error(`No control named "${open}" to open.`);
    fireEvent.click(control);
  }
  const markup = view.baseElement.innerHTML;
  view.unmount();
  return markup;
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

/** Show the other carousel of the card area, as the player does. */
export function showCardView(view: "domain" | "features", language: Language = "en") {
  const label = t(view === "domain" ? cardsCopy.subDomain : cardsCopy.subFeatures, language);
  const control = Array.from(document.querySelectorAll("button")).find(
    (button) => button.textContent?.startsWith(label) && button.hasAttribute("aria-pressed"),
  );
  if (!control) throw new Error(`No "${label}" view to show.`);
  fireEvent.click(control);
}

/**
 * A control wherever its card is: the Loadout carousel or the features one.
 * It shows the other carousel when the query finds nothing in this one.
 */
export function inCards<T>(find: () => T, language: Language = "en"): T {
  try {
    return find();
  } catch {
    const shown = Array.from(document.querySelectorAll('button[aria-pressed="true"]')).some(
      (button) => button.textContent?.startsWith(t(cardsCopy.subDomain, language)),
    );
    showCardView(shown ? "features" : "domain", language);
    return find();
  }
}

