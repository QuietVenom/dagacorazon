import { PlayerCharacterEntry } from "@/components/player-character-entry";
import { getCurrentLanguage } from "@/lib/i18n-server";

export default async function NewCharacterPage() {
  const language = await getCurrentLanguage();
  return <PlayerCharacterEntry language={language} />;
}
