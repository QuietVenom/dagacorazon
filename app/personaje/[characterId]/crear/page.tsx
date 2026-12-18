import type { Metadata } from "next";
import { Suspense } from "react";
import { CharacterRouteError } from "@/components/character-route-error";
import { PlayerCharacterBuilderContainer } from "@/components/player-character-builder/container";
import { isUuidV7 } from "@/lib/id";
import { t, type LocalizedText } from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";
import { PRIVATE_PAGE } from "@/lib/page-metadata";
import { PLAYER_CHARACTER_REFERENCE_RECORD } from "@/lib/player-character-record";

const metadataTitle = {
  en: "Character Builder — Dagacorazón",
  es: "Creador de personaje — Dagacorazón",
  pt: "Criador de personagem — Dagacorazón",
} satisfies LocalizedText;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getCurrentLanguage();
  return { title: t(metadataTitle, language), ...PRIVATE_PAGE };
}

export default async function CharacterBuilderPage({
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
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 text-mist"
        >
          …
        </main>
      }
    >
      <PlayerCharacterBuilderContainer
        language={language}
        characterId={characterId}
        referenceRecord={
          characterId === PLAYER_CHARACTER_REFERENCE_RECORD.id
            ? PLAYER_CHARACTER_REFERENCE_RECORD
            : undefined
        }
      />
    </Suspense>
  );
}
