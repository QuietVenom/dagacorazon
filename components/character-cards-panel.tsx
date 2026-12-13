"use client";

import { CharacterCardsWorkspace } from "@/components/character-cards/panel";
import type { CharacterCardsPanelProps } from "@/components/character-cards/types";

export type { CharacterCardsPanelProps } from "@/components/character-cards/types";

export function CharacterCardsPanel({
  longRestPlanning = false,
  onToggleLongRestPlanning = () => undefined,
  ...props
}: CharacterCardsPanelProps) {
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
      lifecycle={{ restPlanning: props.restPlanning, longRestPlanning }}
      commands={{
        execute: props.onExecute,
        recall: props.onRecall,
        changeState: props.onStateChange,
        changeShapeshifterFeature: props.onShapeshifterFeatureChange,
        returnToOriginalForm: props.onShapeshifterReturn,
        moveForRest: props.onRestMove,
        toggleRestPlanning: props.onToggleRestPlanning,
        toggleLongRestPlanning: onToggleLongRestPlanning,
        completeShortRest: props.onCompleteShortRest,
        completeLongRest: props.onCompleteLongRest,
        lifecycle: props.onLifecycle,
      }}
      beastform={beastform}
      rangerCompanion={rangerCompanion}
      compact={props.compact}
    />
  );
}
