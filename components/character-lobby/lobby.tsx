"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  CharacterCard,
  DamagedCharacterCard,
} from "@/components/character-lobby/character-card";
import { characterLobbyCopy as copy } from "@/components/character-lobby/copy";
import {
  getLobbyCharacters,
  type CharacterClassNames,
} from "@/components/character-lobby/presentation";
import { CommunityIcon, PlusIcon, SwordIcon } from "@/components/icons";
import { downloadJsonFile } from "@/lib/browser-download";
import { useCharacterRepository } from "@/lib/character-storage";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { assessPlayerCharacter } from "@/lib/player-character-record";
import {
  CLONE_TAGS,
  characterFilename,
  clonePlayerCharacter,
  hasCloneTag,
  serializeCharacterFile,
} from "@/lib/player-character-transfer";
import { t, type Language } from "@/lib/i18n-core";
import { useClientMounted } from "@/lib/use-client-mounted";

const definitions = { equipment: equipmentDefinitions };

export function CharacterLobby({
  language,
  classNames,
}: {
  language: Language;
  classNames: CharacterClassNames;
}) {
  const repository = useCharacterRepository();
  const mounted = useClientMounted();
  const characters = useMemo(
    () => getLobbyCharacters(repository.records),
    [repository.records],
  );
  // Build status is derived on read and never stored.
  const summaries = useMemo(
    () =>
      new Map(
        characters.map((record) => [
          record.id,
          assessPlayerCharacter(record, definitions).summary,
        ]),
      ),
    [characters],
  );
  const names = characters.map((record) => record.identity.name);
  const total = characters.length + repository.damaged.length;

  return (
    <main className="animate-fade-in pb-24">
      <header className="relative overflow-hidden border-b border-edge bg-ink">
        <div className="absolute -top-28 left-[8%] size-72 rounded-full bg-gold/8 blur-3xl" />
        <div className="absolute -right-24 bottom-[-9rem] size-80 rounded-full bg-fear/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-14 sm:py-18">
          <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-gold uppercase">
            Dagacorazón · {t(copy.eyebrow, language)}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl leading-tight font-bold text-bone sm:text-5xl">
            {t(copy.title, language)}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist sm:text-lg">
            {t(copy.intro, language)}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-12 px-5 pt-10 sm:space-y-16 sm:pt-14">
        <section aria-labelledby="create-character-title">
          <Link
            href="/personaje/nuevo"
            className="group relative grid min-h-52 overflow-hidden rounded-[20px] border border-gold-dim bg-[linear-gradient(120deg,rgba(38,30,55,0.98),rgba(15,17,29,0.98))] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] transition-all hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_70px_rgba(0,0,0,0.38)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-7 sm:p-8"
          >
            <div className="grid size-16 place-items-center rounded-2xl border border-gold/50 bg-gold/12 text-gold shadow-[0_0_40px_rgba(198,155,73,0.12)] sm:size-20">
              <PlusIcon size={28} />
            </div>
            <div className="mt-5 sm:mt-0">
              <p className="font-display text-[10px] font-semibold tracking-[0.22em] text-gold uppercase">
                01 · {t(copy.begin, language)}
              </p>
              <h2
                id="create-character-title"
                className="mt-2 font-display text-2xl font-bold text-bone sm:text-3xl"
              >
                {t(copy.createTitle, language)}
              </h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-mist">
                {t(copy.createDescription, language)}
              </p>
            </div>
            <span className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-gold px-5 font-display text-[11px] font-bold tracking-wider text-abyss uppercase transition-colors group-hover:bg-gold-bright sm:mt-0">
              {t(copy.begin, language)} →
            </span>
          </Link>
        </section>

        <section aria-labelledby="my-characters-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-edge pb-4">
            <div>
              <p className="font-mono text-xs text-gold">02</p>
              <h2
                id="my-characters-title"
                className="mt-1 font-display text-2xl font-bold text-bone"
              >
                {t(copy.myCharacters, language)}
              </h2>
              <p className="mt-2 text-sm text-mist">
                {t(copy.myCharactersDescription, language)}
              </p>
            </div>
            {mounted && !repository.error ? (
              <span className="rounded-full border border-edge bg-white/3 px-3 py-1 font-mono text-xs text-haze">
                {total}
              </span>
            ) : null}
          </div>

          {repository.error ? (
            <div
              role="alert"
              className="mt-6 rounded-card border border-blood/60 bg-card p-6"
            >
              <h3 className="font-display text-xl font-semibold text-bone">
                {t(copy.recoveryTitle, language)}
              </h3>
              <p className="mt-3 max-w-3xl leading-relaxed text-mist">
                {t(copy.recoveryDescription, language)}
              </p>
              <code className="mt-4 block wrap-break-word rounded-lg border border-edge bg-ink p-3 text-xs text-haze">
                {repository.error.message}
              </code>
            </div>
          ) : !mounted ? (
            <div
              aria-busy="true"
              className="mt-6 grid gap-4 sm:grid-cols-2"
            >
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-card border border-edge bg-card"
                />
              ))}
            </div>
          ) : total > 0 ? (
            <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
              {repository.damaged.map((damaged) => (
                <DamagedCharacterCard
                  key={`damaged-${damaged.index}`}
                  damaged={damaged}
                  language={language}
                  onDownload={() =>
                    downloadJsonFile(
                      characterFilename(damaged.name),
                      JSON.stringify(damaged.raw, null, 2),
                    )
                  }
                  onDelete={() => repository.removeDamaged(damaged.index)}
                />
              ))}
              {characters.map((record) => (
                <CharacterCard
                  key={record.id}
                  record={record}
                  language={language}
                  classNames={classNames}
                  summary={summaries.get(record.id)!}
                  cloneBlocked={hasCloneTag(record.identity.name)}
                  onClone={() =>
                    repository.save(
                      clonePlayerCharacter(record, CLONE_TAGS[language], names),
                    )
                  }
                  onDownload={() =>
                    downloadJsonFile(
                      characterFilename(record.identity.name),
                      serializeCharacterFile(record),
                    )
                  }
                  onDelete={() => repository.remove(record.id)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-card border border-dashed border-edge bg-card/60 px-6 py-10 text-center">
              <SwordIcon size={28} className="mx-auto text-gold" />
              <h3 className="mt-4 font-display text-lg font-semibold text-bone">
                {t(copy.emptyTitle, language)}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-mist">
                {t(copy.emptyDescription, language)}
              </p>
            </div>
          )}
        </section>

        <section aria-labelledby="favorites-title">
          <div className="border-b border-edge pb-4">
            <p className="font-mono text-xs text-gold">03</p>
            <h2
              id="favorites-title"
              className="mt-1 font-display text-2xl font-bold text-bone"
            >
              {t(copy.favorites, language)}
            </h2>
            <p className="mt-2 text-sm text-mist">
              {t(copy.favoritesDescription, language)}
            </p>
          </div>
          <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-card border border-dashed border-edge bg-[radial-gradient(circle_at_50%_0%,rgba(103,83,164,0.12),transparent_65%)] px-6 py-9 text-center">
            <CommunityIcon size={28} className="text-haze" />
            <span className="mt-4 rounded-full border border-edge bg-white/3 px-3 py-1 font-display text-[10px] font-semibold tracking-wider text-haze uppercase">
              {t(copy.comingSoon, language)}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
