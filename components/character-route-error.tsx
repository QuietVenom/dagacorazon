import Link from "next/link";
import { t, type Language, type LocalizedText } from "@/lib/i18n-core";

const copy = {
  title: {
    en: "Invalid character address",
    es: "Dirección de personaje inválida",
    pt: "Endereço de personagem inválido",
  },
  body: {
    en: "This link does not contain a valid character ID.",
    es: "Este enlace no contiene un ID de personaje válido.",
    pt: "Este link não contém um ID de personagem válido.",
  },
  back: {
    en: "Open characters",
    es: "Abrir personajes",
    pt: "Abrir personagens",
  },
} satisfies Record<string, LocalizedText>;

export function CharacterRouteError({ language }: { language: Language }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <section role="alert" className="rounded-card border border-blood bg-card p-6">
        <h1 className="font-display text-2xl font-bold text-bone">
          {t(copy.title, language)}
        </h1>
        <p className="mt-3 text-mist">{t(copy.body, language)}</p>
        <Link
          href="/personaje"
          className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-gold px-4 font-semibold text-gold"
        >
          {t(copy.back, language)}
        </Link>
      </section>
    </main>
  );
}
