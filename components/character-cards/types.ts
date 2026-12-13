import type { Language } from "@/lib/i18n-core";
import type {
  CardCompletedRollResult,
  CardExternalInstruction,
  CardStateOperation,
  CharacterCardInstance,
  ExecuteCardActionInput,
} from "@/lib/card-runtime";
import type { ResolvedCard } from "@/lib/card-types";
import type { BeastformSelection } from "@/lib/beastform-types";
import type { PlayerCharacterSheet, PlayerTraitKey } from "@/lib/player-character";
import type { MixedAncestryFeatureSource } from "@/lib/card-runtime/contracts";
import type {
  ExecuteRangerCompanionActionInput,
  RangerCompanionRecord,
  ResolvedRangerCompanion,
} from "@/lib/ranger-companion";

export interface CharacterCardsPanelProps {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  resolvedCards: readonly ResolvedCard[];
  notice?: string;
  completedRoll?: CardCompletedRollResult;
  externalInstructions: readonly CardExternalInstruction[];
  restPlanning: boolean;
  longRestPlanning?: boolean;
  onExecute: (input: ExecuteCardActionInput) => void;
  onRecall: (
    incomingId: string,
    outgoingId?: string,
    perfectRecall?: boolean,
  ) => void;
  onStateChange: (
    instanceId: string,
    featureId: string,
    stateId: string,
    operation: CardStateOperation,
    value?: number | string | boolean | string[],
  ) => void;
  onShapeshifterFeatureChange?: (source: MixedAncestryFeatureSource) => void;
  onShapeshifterReturn?: () => void;
  onRestMove: (instanceId: string, zone: "loadout" | "vault") => void;
  onToggleRestPlanning: () => void;
  onToggleLongRestPlanning?: () => void;
  onCompleteShortRest: () => void;
  onCompleteLongRest: () => void;
  onLifecycle: (event: "sessionStart" | "sessionEnd" | "sceneEnd") => void;
  onEnterBeastform?: (
    selection: BeastformSelection,
    evolutionTrait?: PlayerTraitKey,
  ) => void;
  onLeaveBeastform?: () => void;
  onExecuteBeastformAction?: (featureId: string, actionId: string) => void;
  onRestoreBeastformAction?: (featureId: string, actionId: string) => void;
  onSaveBeastformFavorite?: (name: string, selection: BeastformSelection) => void;
  onRemoveBeastformFavorite?: (name: string) => void;
  companion?: ResolvedRangerCompanion | null;
  onCompanionChange?: (companion: RangerCompanionRecord) => void;
  onCompanionAction?: (
    input: Omit<
      ExecuteRangerCompanionActionInput,
      "character" | "companion"
    >,
  ) => void;
  /** Compact entries with one inspector, as the Character Sheet shows them. */
  compact?: boolean;
}

export interface CharacterCardsViewModel {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  resolvedCards: readonly ResolvedCard[];
}

export interface CharacterCardsFeedback {
  notice?: string;
  /** Changes with every announcement, even one that repeats the last text. */
  noticeKey?: number;
  /** `error` when the notice is a reason the action could not be applied. */
  noticeTone?: "info" | "error";
  completedRoll?: CardCompletedRollResult;
  externalInstructions: readonly CardExternalInstruction[];
}

export interface CharacterCardsLifecycleState {
  restPlanning: boolean;
  longRestPlanning: boolean;
}

export interface CharacterCardsCommands {
  execute: (input: ExecuteCardActionInput) => void;
  recall: (
    incomingId: string,
    outgoingId?: string,
    perfectRecall?: boolean,
  ) => void;
  changeState: CharacterCardsPanelProps["onStateChange"];
  changeShapeshifterFeature?: NonNullable<CharacterCardsPanelProps["onShapeshifterFeatureChange"]>;
  returnToOriginalForm?: NonNullable<CharacterCardsPanelProps["onShapeshifterReturn"]>;
  moveForRest: CharacterCardsPanelProps["onRestMove"];
  toggleRestPlanning: () => void;
  toggleLongRestPlanning: () => void;
  completeShortRest: () => void;
  completeLongRest: () => void;
  lifecycle: CharacterCardsPanelProps["onLifecycle"];
}

export interface BeastformPanelContract {
  enter: NonNullable<CharacterCardsPanelProps["onEnterBeastform"]>;
  leave: NonNullable<CharacterCardsPanelProps["onLeaveBeastform"]>;
  executeAction: NonNullable<
    CharacterCardsPanelProps["onExecuteBeastformAction"]
  >;
  restoreAction?: CharacterCardsPanelProps["onRestoreBeastformAction"];
  saveFavorite?: CharacterCardsPanelProps["onSaveBeastformFavorite"];
  removeFavorite?: CharacterCardsPanelProps["onRemoveBeastformFavorite"];
}

export interface RangerCompanionPanelContract {
  companion: ResolvedRangerCompanion | null;
  /** Opens the Sheet's rest module, where downtime moves clear Stress. */
  openRest?: () => void;
  change: NonNullable<CharacterCardsPanelProps["onCompanionChange"]>;
  execute: NonNullable<CharacterCardsPanelProps["onCompanionAction"]>;
}

/** Domain Cards the player adds outside the build rules, from the Vault. */
export interface HomebrewCardsContract {
  /** Instances that are homebrew. */
  instanceIds: ReadonlySet<string>;
  /** Definitions the character owns, hidden Levels included. */
  ownedDefinitionIds: ReadonlySet<string>;
  add: (definitionId: string) => void;
  remove: (instanceId: string) => void;
}

export interface CharacterCardsWorkspaceProps {
  model: CharacterCardsViewModel;
  feedback: CharacterCardsFeedback;
  lifecycle: CharacterCardsLifecycleState;
  commands: CharacterCardsCommands;
  beastform?: BeastformPanelContract;
  rangerCompanion?: RangerCompanionPanelContract;
  homebrew?: HomebrewCardsContract;
  /**
   * Rest, session, and scene buttons in the workspace header. The Character
   * Sheet turns them off: its rest module owns those actions.
   */
  lifecycleControls?: boolean;
  /**
   * Compact entries that open the complete card in an inspector. Off, every
   * card is rendered in full (standalone use and review mode).
   */
  compact?: boolean;
}
