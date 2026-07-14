import type { Metadata } from "next";
import { CharacterLobby } from "@/components/character-lobby/lobby";
import { getCards } from "@/lib/card-catalog";
import {
  resourceLanguage,
  t,
  type LocalizedText,
} from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";

const metadataText = {
  title: {
    en: "Characters — Dagacorazón",
    es: "Personajes — Dagacorazón",
    pt: "Personagens — Dagacorazón",
  },
  description: {
    en: "Create and manage the Daggerheart characters saved in this browser.",
    es: "Crea y gestiona los personajes de Daggerheart guardados en este navegador.",
    pt: "Crie e gerencie os personagens de Daggerheart salvos neste navegador.",
  },
} satisfies Record<string, LocalizedText>;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getCurrentLanguage();
  return {
    title: t(metadataText.title, language),
    description: t(metadataText.description, language),
  };
}

export default async function CharacterPage() {
  const language = await getCurrentLanguage();
  const classNames = Object.fromEntries(
    getCards(resourceLanguage(language), { family: "class" }).map((card) => [
      card.id,
      card.content.name,
    ]),
  );
  return <CharacterLobby language={language} classNames={classNames} />;
}
