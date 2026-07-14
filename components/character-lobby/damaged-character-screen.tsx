import Link from "next/link";
import { CharacterDamageDetails } from "@/components/character-lobby/damaged-character";
import { characterLobbyCopy as copy } from "@/components/character-lobby/copy";
import type { DamagedCharacter } from "@/lib/character-storage";
import { t, type Language } from "@/lib/i18n-core";

/** Shown by the Sheet and Builder routes instead of "not found". */
export function DamagedCharacterScreen({
  damaged,
  language,
}: {
  damaged: DamagedCharacter;
  language: Language;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <section role="alert" className="rounded-card border border-blood/60 bg-card p-6">
        <h1 className="font-display text-2xl font-bold text-bone">
          {t(copy.damagedTitle, language)}
        </h1>
        {damaged.name?.trim() ? (
          <p className="mt-1 font-display text-lg text-gold">{damaged.name}</p>
        ) : null}
        <CharacterDamageDetails error={damaged.error} language={language} />
        <Link
          href="/personaje"
          className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-gold px-4 font-semibold text-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {t(copy.backToCharacters, language)}
        </Link>
      </section>
    </main>
  );
}
