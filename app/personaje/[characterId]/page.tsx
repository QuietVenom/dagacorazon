import type { Metadata } from "next";
import { CharacterRouteError } from "@/components/character-route-error";
import { PlayerCharacterContainer } from "@/components/player-character-container";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { isUuidV7 } from "@/lib/id";
import { t, type LocalizedText } from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";
import { PRIVATE_PAGE } from "@/lib/page-metadata";
import { PLAYER_CHARACTER_REFERENCE_RECORD } from "@/lib/player-character-record";

const metadataTitle = {
  en: "Character Sheet — Dagacorazón",
  es: "Hoja de personaje — Dagacorazón",
  pt: "Ficha de personagem — Dagacorazón",
} satisfies LocalizedText;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getCurrentLanguage();
  return { title: t(metadataTitle, language), ...PRIVATE_PAGE };
}

export default async function CharacterSheetPage({
  params,
}: {
  params: Promise<{ characterId: string }>;
}) {
  const [{ characterId }, language] = await Promise.all([
    params,
    getCurrentLanguage(),
  ]);
  if (!isUuidV7(characterId)) {
    return <CharacterRouteError language={language} />;
  }
  return (
    <PlayerCharacterContainer
      language={language}
      characterId={characterId}
      referenceRecord={
        characterId === PLAYER_CHARACTER_REFERENCE_RECORD.id
          ? PLAYER_CHARACTER_REFERENCE_RECORD
          : undefined
      }
      definitions={{ equipment: equipmentDefinitions }}
    />
  );
}
