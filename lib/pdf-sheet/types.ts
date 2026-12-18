import type { SubclassTier } from "@/lib/card-types/primitives";
import type { PlayerTraitKey } from "@/lib/player-character";
import type { RangerCompanionDamageDie } from "@/lib/ranger-companion";
import type { FittedText } from "@/lib/pdf-sheet/text";

/** A weapon as a sheet writes it. */
export interface WeaponLine {
  name: string;
  traitAndRange: string;
  damage: string;
  feature: FittedText;
}

/** A carried weapon: which hands it takes and the slot it would go in. */
export interface CarriedWeaponLine extends WeaponLine {
  hands: 0 | 1 | 2;
  slot: "primary" | "secondary";
}

export interface DomainCardEntry {
  name: string;
  domain: string;
  type: string;
  recallCost: string;
  text: FittedText;
  inVault: boolean;
}

export interface SubclassCardEntry {
  name: string;
  tier: SubclassTier;
  className: string;
  spellcastTrait: string;
  text: FittedText;
}

/** One card of a features sheet. */
export interface FeatureEntry {
  name: string;
  /** What kind of thing it is, as the app names it: Class, Subclass, Domain… */
  type: string;
  text: FittedText;
}

export interface NarrativeEntry {
  question: FittedText;
  answer: FittedText;
}

export interface MainSheet {
  kind: "main";
  name: string;
  pronouns: string;
  heritage: string;
  classAndSubclass: string;
  level: string;
  domains: string[];
  evasion: string;
  armorScore: string;
  traits: Record<PlayerTraitKey, string>;
  majorThreshold: string;
  severeThreshold: string;
  hitPointMaximum: string;
  stressMaximum: string;
  hopeFeature: FittedText;
  experiences: { name: string; bonus: string }[];
  gold: { handfuls: number; bags: number; chest: boolean };
  proficiency: number;
  hands: 0 | 1 | 2;
  classFeatures: FittedText[];
  primaryWeapon: WeaponLine | null;
  secondaryWeapon: WeaponLine | null;
  armor: {
    name: string;
    baseThresholds: string;
    baseScore: string;
    feature: FittedText;
  } | null;
  inventory: FittedText;
  carriedWeapons: CarriedWeaponLine[];
}

export interface HeritageSheet {
  kind: "heritage";
  ancestryName: string;
  ancestryFeatures: FittedText[];
  communityName: string;
  communityFeature: FittedText;
  subclassCards: SubclassCardEntry[];
  loadout: DomainCardEntry[];
}

/** One training of the Companion: its text and how many times it was taken. */
interface CompanionTrainingEntry {
  name: string;
  text: FittedText;
  marks: number;
}

/** The Ranger Companion's own sheet. */
export interface CompanionSheet {
  kind: "companion";
  name: string;
  type: string;
  evasion: string;
  stressMaximum: string;
  experiences: { name: string; bonus: string }[];
  attack: string;
  range: string;
  damageType: string;
  damageDie: RangerCompanionDamageDie;
  /** In the order the app lists the trainings. */
  training: CompanionTrainingEntry[];
}

export interface DomainCardsSheet {
  kind: "domainCards";
  cards: DomainCardEntry[];
}

export interface FeaturesSheet {
  kind: "features";
  features: FeatureEntry[];
}

export interface DetailsSheet {
  kind: "details";
  pronouns: string;
  description: Record<
    "clothes" | "eyes" | "body" | "color" | "attitude",
    FittedText
  >;
  notes: FittedText;
  background: NarrativeEntry[];
  connections: NarrativeEntry[];
}

interface PlayGuideSheet {
  kind: "playGuide";
}

export type SheetPage =
  | MainSheet
  | HeritageSheet
  | CompanionSheet
  | DomainCardsSheet
  | FeaturesSheet
  | DetailsSheet
  | PlayGuideSheet;

/** A character laid out on the sheets of the template, in order. */
export interface SheetDocument {
  title: string;
  pages: SheetPage[];
  /** The names of what had no room, for the player to read. */
  leftOut: string[];
}
