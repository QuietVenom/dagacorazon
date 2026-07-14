import type { Language } from "@/lib/i18n-core";
import type {
  PlayerCharacterAssessment,
  PlayerCharacterRecord,
} from "@/lib/player-character-record";

export type BuilderSectionId =
  | "start"
  | "class"
  | "heritage"
  | "traits"
  | "equipment"
  | "background"
  | "experiences"
  | "domains"
  | "companion"
  | "connections"
  | "level-up";

export interface BuilderSectionProps {
  language: Language;
  record: PlayerCharacterRecord;
  assessment: PlayerCharacterAssessment;
  commit: (next: PlayerCharacterRecord) => void;
  report: (message: string) => void;
  selectedLevel: number;
}
