import { CharacterLobby } from "@/components/character-lobby/lobby";
import { getCards } from "@/lib/card-catalog";
import { resourceLanguage, type LocalizedText } from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

const metadataText = {
  title: {
    en: "Characters",
    es: "Personajes",
    pt: "Personagens",
  },
  description: {
    en: "Create and manage the Daggerheart characters saved in this browser.",
    es: "Crea y gestiona los personajes de Daggerheart guardados en este navegador.",
    pt: "Crie e gerencie os personagens de Daggerheart salvos neste navegador.",
  },
} satisfies Record<string, LocalizedText>;

export const generateMetadata = () =>
  pageMetadata({ path: "/personaje", ...metadataText });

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
