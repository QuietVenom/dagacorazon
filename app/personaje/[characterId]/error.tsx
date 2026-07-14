"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect } from "react";
import { t, type LocalizedText } from "@/lib/i18n-core";
import { useLanguage } from "@/lib/i18n";

const copy = {
  title: {
    en: "This character could not be displayed",
    es: "No se pudo mostrar este personaje",
    pt: "Não foi possível exibir este personagem",
  },
  body: {
    en: "Something failed while drawing this page. Your character is saved; try again or continue in the other view.",
    es: "Algo falló al dibujar esta página. Tu personaje está guardado; inténtalo de nuevo o continúa en la otra vista.",
    pt: "Algo falhou ao desenhar esta página. Seu personagem está salvo; tente novamente ou continue na outra visualização.",
  },
  retry: { en: "Try again", es: "Reintentar", pt: "Tentar novamente" },
  builder: {
    en: "Open the Builder",
    es: "Abrir el Creador",
    pt: "Abrir o Criador",
  },
  sheet: {
    en: "Open the Character Sheet",
    es: "Abrir la Hoja de personaje",
    pt: "Abrir a Ficha de personagem",
  },
} satisfies Record<string, LocalizedText>;

export default function CharacterError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const { language } = useLanguage();
  const { characterId } = useParams<{ characterId: string }>();
  const inBuilder = usePathname().endsWith("/crear");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <section role="alert" className="rounded-card border border-blood bg-card p-6">
        <h1 className="font-display text-2xl font-bold text-bone">
          {t(copy.title, language)}
        </h1>
        <p className="mt-3 leading-relaxed text-mist">{t(copy.body, language)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold hover:bg-gold/20 focus-visible:outline focus-visible:outline-gold"
          >
            {t(copy.retry, language)}
          </button>
          <Link
            href={
              (inBuilder
                ? `/personaje/${characterId}`
                : `/personaje/${characterId}/crear`) as Route
            }
            className="inline-flex min-h-11 items-center rounded-lg border border-edge px-4 font-semibold text-bone hover:border-gold-dim focus-visible:outline focus-visible:outline-gold"
          >
            {t(inBuilder ? copy.sheet : copy.builder, language)}
          </Link>
        </div>
      </section>
    </main>
  );
}
