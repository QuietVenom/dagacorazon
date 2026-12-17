import type { ResourceLanguage } from "@/lib/resource-types";
import type {
  CardSourceRef,
  MechanicalCoverage,
} from "@/lib/card-types/primitives";
import type { PlayerTraitKey } from "@/lib/player-character";

export const BEASTFORM_TIERS = [1, 2, 3, 4] as const;
export type BeastformTier = (typeof BEASTFORM_TIERS)[number];

export interface BeastformAttackDefinition {
  range: "Melee" | "Very Close" | "Close" | "Far" | "Very Far";
  trait: PlayerTraitKey;
  damage: string;
  damageType: "Physical";
}

export type BeastformFeatureEffect =
  | { kind: "thresholdModifier"; value: number }
  | { kind: "physicalResistance" }
  | { kind: "contextual"; effect: string };

export interface BeastformFeatureActionDefinition {
  id: string;
  label: string;
  costs: Array<{
    resource: "hope" | "stress" | "armorSlots";
    operation: "spend" | "mark";
    amount: number;
  }>;
  roll?: { rollType: "feature" | "damage"; die: 4 | 6 | 8 | 10 | 12; count?: number };
  instructions: Array<{
    target: "ally" | "gm" | "table";
    effect: string;
  }>;
  refresh?: "rest";
}

export interface BeastformFeatureDefinition {
  id: string;
  mechanicalCoverage: MechanicalCoverage;
  manualReason?: string;
  effects: BeastformFeatureEffect[];
  actions: BeastformFeatureActionDefinition[];
}

export interface StandardBeastformComposition {
  kind: "standard";
}

export interface EvolvedBeastformComposition {
  kind: "evolved";
  sourceTierMaximum: 1 | 2;
  damageBonus: number;
  traitBonus: number;
  evasionBonus: number;
  damageDieSteps: number;
}

export interface HybridBeastformComposition {
  kind: "hybrid";
  sourceTierMaximum: 2 | 3;
  sourceCount: 2 | 3;
  advantageCount: 4 | 5;
  featureCount: 2 | 3;
  additionalStress: 1 | 2;
}

export type BeastformComposition =
  | StandardBeastformComposition
  | EvolvedBeastformComposition
  | HybridBeastformComposition;

export interface BeastformDefinition {
  id: string;
  tier: BeastformTier;
  sourceRef: CardSourceRef;
  trait?: PlayerTraitKey;
  traitBonus?: number;
  evasionBonus?: number;
  attack?: BeastformAttackDefinition;
  advantageIds: string[];
  features: BeastformFeatureDefinition[];
  composition: BeastformComposition;
}

export interface BeastformFeatureContent {
  id: string;
  name: string;
  rulesText: string;
}

export interface BeastformContent {
  id: string;
  name: string;
  examples: string[];
  advantages: Array<{ id: string; label: string }>;
  features: BeastformFeatureContent[];
}

export interface BeastformDefinitionDocument {
  schemaVersion: 1;
  source: string;
  beastforms: BeastformDefinition[];
}

export interface BeastformContentDocument {
  schemaVersion: 1;
  language: ResourceLanguage;
  beastforms: BeastformContent[];
}

/** How many favourite builds a character keeps, and how long a name is. */
export const BEASTFORM_FAVORITE_LIMIT = 12;
export const BEASTFORM_FAVORITE_NAME_LENGTH = 40;

/**
 * A build the player saved to enter again: a name and the composition. It is
 * a shortcut for the form picker and holds no state of a form in use.
 */
export interface BeastformFavorite {
  name: string;
  selection: Omit<BeastformSelection, "usedActionIds">;
}

export interface BeastformSelection {
  definitionId: string;
  sourceDefinitionIds: string[];
  advantageIds: string[];
  featureIds: string[];
  usedActionIds?: string[];
}

export interface ResolvedBeastform {
  definitionId: string;
  name: string;
  tier: BeastformTier;
  trait: PlayerTraitKey;
  traitBonus: number;
  evasionBonus: number;
  /**
   * The form's "bonus to damage rolls": added to every Damage Roll of the
   * character while the form lasts, never folded into the form's attack.
   */
  damageRollBonus?: number;
  attack: BeastformAttackDefinition;
  advantages: Array<{ id: string; label: string }>;
  features: Array<BeastformFeatureDefinition & BeastformFeatureContent>;
  sourceDefinitionIds: string[];
}
