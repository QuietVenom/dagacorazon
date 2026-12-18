import type { InventoryManagement } from "@/components/player-character-sheet/inventory-section";
import type { ReactNode } from "react";
import type { Language } from "@/lib/i18n-core";
import type { CharacterCardInstance } from "@/lib/card-runtime";
import type { ResolvedRangerCompanion } from "@/lib/ranger-companion";
import type { PlayerCharacterSheet as PlayerCharacterSheetData } from "@/lib/player-character";
import type {
  PlayerCharacterAssessment,
  PlayerCharacterProjectedStats,
} from "@/lib/player-character-record";

export interface PlayerCharacterSheetProps {
  language: Language;
  character: PlayerCharacterSheetData;
  cards?: readonly CharacterCardInstance[];
  /** The Ranger Companion as resolved; the PDF writes it. */
  companion?: ResolvedRangerCompanion | null;
  cardsContent?: ReactNode;
  /**
   * The Rest control shown beside the vitals. Without one, the Sheet offers a
   * slot that a card workspace fills with its own lifecycle buttons.
   */
  restControl?: ReactNode;
  subtitle?: string;
  assessment?: PlayerCharacterAssessment;
  projectedStats?: PlayerCharacterProjectedStats;
  /** Requested tab key, normally the `tab` URL parameter. */
  tab?: string | null;
  /** Called when the player picks a tab; the owner reflects it in the URL. */
  onTabChange?: (tab: string) => void;
  /** Builder URL for the "Edit character" control in the header. */
  editHref?: string;
  onCharacterChange?: (character: PlayerCharacterSheetData) => void;
  /** Removes a starting supply the character no longer carries. */
  onStartingSupplyRemove?: (supplyId: string) => void;
  /** Adding and removing inventory items; omitted for a read-only Sheet. */
  inventoryManagement?: InventoryManagement;
  onGoldChange?: (unit: "handfuls" | "bags" | "chests", value: number) => void;
}
