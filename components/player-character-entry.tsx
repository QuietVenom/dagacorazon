"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCharacterRepository } from "@/lib/character-storage";
import { t, type Language, type LocalizedText } from "@/lib/i18n-core";

const copy = {
  recoveryTitle: {
    en: "Character recovery required",
    es: "Se requiere recuperar el personaje",
    pt: "A recuperação do personagem é necessária",
  },
  loading: {
    en: "Loading character…",
    es: "Cargando personaje…",
    pt: "Carregando personagem…",
  },
} satisfies Record<string, LocalizedText>;

export function PlayerCharacterEntry({
  language,
}: {
  language: Language;
}) {
  const router = useRouter();
  const repository = useCharacterRepository();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current || repository.error) return;
    handled.current = true;
    const record = repository.create();
    router.replace(`/personaje/${record.id}/crear`);
  }, [repository, router]);

  if (repository.error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section role="alert" className="rounded-card border border-blood bg-card p-6">
          <h1 className="font-display text-xl text-bone">
            {t(copy.recoveryTitle, language)}
          </h1>
          <p className="mt-3 wrap-break-word text-mist">
            {repository.error.message}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main
      aria-busy="true"
      className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 text-mist"
    >
      {t(copy.loading, language)}
    </main>
  );
}
