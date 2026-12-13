import type { PlayerDomain, PlayerTraitKey } from "@/lib/player-character";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { CardFeatureDefinition } from "@/lib/card-types/features";
import {
  CARD_CATALOG_SCHEMA_VERSION,
  type CardActivationMode,
  type CardFamily,
  type CardSourceRef,
  type DomainCardType,
  type SubclassTier,
} from "@/lib/card-types/primitives";

interface BaseCardDefinition {
  id: string;
  family: CardFamily;
  activationMode: CardActivationMode;
  sourceRef: CardSourceRef;
  features: CardFeatureDefinition[];
}

export interface AncestryCardDefinition extends BaseCardDefinition {
  family: "ancestry";
  activationMode: "always";
}

export interface CommunityCardDefinition extends BaseCardDefinition {
  family: "community";
  activationMode: "always";
}

export interface TransformationCardDefinition extends BaseCardDefinition {
  family: "transformation";
  activationMode: "always";
}

export interface ClassCardDefinition extends BaseCardDefinition {
  family: "class";
  activationMode: "always";
  domains: [PlayerDomain, PlayerDomain];
  startingEvasion: number;
  startingHitPoints: number;
}

export interface SubclassCardDefinition extends BaseCardDefinition {
  family: "subclass";
  activationMode: "always";
  classId: string;
  subclassId: string;
  tier: SubclassTier;
  spellcastTrait?: PlayerTraitKey;
}

export interface DomainCardDefinition extends BaseCardDefinition {
  family: "domain";
  activationMode: "loadout";
  domain: PlayerDomain;
  cardType: DomainCardType;
  level: number;
  recallCost: number;
  loadoutPolicy: {
    countsTowardLimit: boolean;
    vaultable: boolean;
    vaultPermanent?: boolean;
    presentation?: "features";
  };
}

export type CardDefinition =
  | AncestryCardDefinition
  | CommunityCardDefinition
  | TransformationCardDefinition
  | ClassCardDefinition
  | SubclassCardDefinition
  | DomainCardDefinition;

export interface CardFeatureContent {
  id: string;
  name: string;
  rulesText: string;
  /**
   * The label of each control the feature declares, by key
   * (`lib/card-labels.ts`). English is built from the definition when the
   * catalog loads and is not in the English file; a language version writes
   * one text per key.
   */
  labels?: Record<string, string>;
}

export interface CardContent {
  id: string;
  name: string;
  description?: string;
  guide?: string;
  details?: Record<string, string>;
  features: CardFeatureContent[];
}

export interface CardDefinitionDocument {
  schemaVersion: typeof CARD_CATALOG_SCHEMA_VERSION;
  source: string;
  cards: CardDefinition[];
}

export interface CardContentDocument {
  schemaVersion: typeof CARD_CATALOG_SCHEMA_VERSION;
  language: ResourceLanguage;
  cards: CardContent[];
}

export type ResolvedCard = CardDefinition & {
  contentLanguage: ResourceLanguage;
  content: CardContent;
  /** The English name, only when the card is served in another language. */
  englishName?: string;
};

export interface CardCatalogFilters {
  family?: CardFamily;
  domain?: PlayerDomain;
  level?: number;
  cardType?: DomainCardType;
  classId?: string;
  tier?: SubclassTier;
}
