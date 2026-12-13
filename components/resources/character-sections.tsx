"use client";

import { useState } from "react";
import { t, useLanguage, type LocalizedText } from "@/lib/i18n";
import type { DamagedCharacter } from "@/lib/character-storage";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";
import type {
  CharacterRepairEntry,
  CharacterRepairKind,
} from "@/lib/player-character-transfer";
import { DownloadIcon } from "@/components/icons";
import {
  primaryButton,
  rowButton,
  sectionClasses,
} from "@/components/resources/resource-hub-sections";

const copy = {
  characters: { en: "Your characters", es: "Tus personajes", pt: "Seus personagens" },
  emptyCharacters: {
    en: "There are no characters yet.",
    es: "Aún no hay personajes.",
    pt: "Ainda não há personagens.",
  },
  download: { en: "Download", es: "Descargar", pt: "Baixar" },
  unnamed: { en: "(unnamed)", es: "(sin nombre)", pt: "(sem nome)" },
  damaged: { en: "Damaged", es: "Dañado", pt: "Danificado" },
  level: { en: "Level", es: "Nivel", pt: "Nível" },
  reportTitle: {
    en: "This character has content the app cannot accept",
    es: "Este personaje trae contenido que la app no puede aceptar",
    pt: "Este personagem traz conteúdo que o app não pode aceitar",
  },
  reportBody: {
    en: "You can import it without what is listed below, or cancel. Your file is not changed.",
    es: "Puedes importarlo sin lo que aparece abajo, o cancelar. Tu archivo no se modifica.",
    pt: "Você pode importá-lo sem o que aparece abaixo, ou cancelar. Seu arquivo não é alterado.",
  },
  importWithout: {
    en: "Import without these",
    es: "Importar sin esto",
    pt: "Importar sem isto",
  },
  cancel: { en: "Cancel", es: "Cancelar", pt: "Cancelar" },
  reportKeepHelp: {
    en: "A Domain Card that no choice of the character accounts for can be kept as homebrew: it stays, marked as Homebrew, outside the build rules.",
    es: "Una Carta de Dominio que ninguna elección del personaje respalda se puede conservar como homebrew: se queda, marcada como Homebrew, fuera de las reglas del personaje.",
    pt: "Uma Carta de Domínio que nenhuma escolha do personagem respalda pode ser mantida como homebrew: ela fica, marcada como Homebrew, fora das regras do personagem.",
  },
  keepAsHomebrew: {
    en: "Keep as homebrew",
    es: "Conservar como homebrew",
    pt: "Manter como homebrew",
  },
  importKeeping: {
    en: "Import and keep as homebrew",
    es: "Importar y conservar como homebrew",
    pt: "Importar e manter como homebrew",
  },
  importKeepingSome: {
    en: "Import, keep the marked ones, leave out the rest",
    es: "Importar, conservar las marcadas y dejar fuera el resto",
    pt: "Importar, manter as marcadas e deixar o resto de fora",
  },
} satisfies Record<string, LocalizedText>;

const kindCopy: Record<CharacterRepairKind, LocalizedText> = {
  "unknown-field": {
    en: "Field the character does not use, removed",
    es: "Campo que el personaje no usa, se quita",
    pt: "Campo que o personagem não usa, removido",
  },
  "unknown-card": {
    en: "Card that is not in the catalog, removed",
    es: "Carta que no está en el catálogo, se quita",
    pt: "Carta que não está no catálogo, removida",
  },
  "unknown-equipment": {
    en: "Equipment that is not in the catalog, removed",
    es: "Equipo que no está en el catálogo, se quita",
    pt: "Equipamento que não está no catálogo, removido",
  },
  "custom-object-rejected": {
    en: "Custom object with fields other than a name and a description, or out of bounds, not loaded",
    es: "Objeto personalizado con campos distintos de nombre y descripción, o fuera de límites, no se carga",
    pt: "Objeto personalizado com campos além de nome e descrição, ou fora dos limites, não carregado",
  },
  "dangling-reference": {
    en: "Choice pointing to something the character does not have, emptied",
    es: "Elección que apunta a algo que el personaje no tiene, se vacía",
    pt: "Escolha que aponta para algo que o personagem não tem, esvaziada",
  },
  "card-state-reset": {
    en: "Card state that does not match the card, reset",
    es: "Estado de carta que no corresponde a la carta, se reinicia",
    pt: "Estado de carta que não corresponde à carta, reiniciado",
  },
  "mark-clamped": {
    en: "Mark above its maximum, lowered to the maximum",
    es: "Marca por encima de su máximo, se baja al máximo",
    pt: "Marca acima do máximo, reduzida ao máximo",
  },
  "unvouched-card": {
    en: "Card that no choice of the character accounts for, removed",
    es: "Carta que ninguna elección del personaje respalda, se quita",
    pt: "Carta que nenhuma escolha do personagem respalda, removida",
  },
  "homebrew-rejected": {
    en: "Homebrew card that cannot be added (unknown, not a Domain Card, or already owned), removed",
    es: "Carta homebrew que no se puede agregar (desconocida, no es Carta de Dominio o ya la tienes), se quita",
    pt: "Carta homebrew que não pode ser adicionada (desconhecida, não é Carta de Domínio ou já possuída), removida",
  },
};

/** What the entry refers to: its official definition ID when it has one, else its location. */
function repairSubject(entry: CharacterRepairEntry): string {
  if (entry.kind === "mark-clamped") return `${entry.path}: ${String(entry.original)}`;
  if (entry.kind === "card-state-reset") {
    return `${entry.definitionId} · ${entry.path.split(".states.")[1] ?? entry.path}`;
  }
  return entry.definitionId ?? entry.path;
}

export function CharacterRepairReport({
  name,
  report,
  onConfirm,
  onCancel,
}: {
  name: string;
  report: CharacterRepairEntry[];
  /** Receives the instance IDs of the cards to keep as homebrew. */
  onConfirm: (keepAsHomebrew: string[]) => void;
  onCancel: () => void;
}) {
  const { language } = useLanguage();
  const [kept, setKept] = useState<string[]>([]);
  const keepable = report.some((entry) => entry.keepable);
  return (
    <section
      role="alertdialog"
      aria-labelledby="character-repair-title"
      aria-describedby="character-repair-body"
      className="mt-5 rounded-card border border-blood/60 bg-card p-5"
    >
      <h2 id="character-repair-title" className="font-display text-sm font-semibold text-bone">
        {t(copy.reportTitle, language)}
      </h2>
      <p className="mt-1 text-sm font-semibold text-gold">
        {name.trim() || t(copy.unnamed, language)}
      </p>
      <p id="character-repair-body" className="mt-2 text-[13px] leading-relaxed text-mist">
        {t(copy.reportBody, language)}
        {keepable ? ` ${t(copy.reportKeepHelp, language)}` : ""}
      </p>
      <ul className="mt-3 flex max-h-72 flex-col gap-1.5 overflow-y-auto">
        {report.map((entry, index) => (
          <li
            key={`${entry.path}-${index}`}
            className="rounded-md border border-edge bg-ink/40 px-3 py-2 text-[13px]"
          >
            <span className="block text-bone">{t(kindCopy[entry.kind], language)}</span>
            <code className="mt-0.5 block wrap-break-word text-xs text-haze">
              {repairSubject(entry)}
            </code>
            {entry.keepable && entry.cardInstanceId ? (
              <label className="mt-1.5 flex min-h-11 cursor-pointer items-center gap-2 text-bone">
                <input
                  type="checkbox"
                  checked={kept.includes(entry.cardInstanceId)}
                  onChange={(event) => {
                    const id = entry.cardInstanceId!;
                    setKept((current) =>
                      event.target.checked
                        ? [...current, id]
                        : current.filter((item) => item !== id),
                    );
                  }}
                />
                {t(copy.keepAsHomebrew, language)}
              </label>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className={primaryButton}
          onClick={() => onConfirm(kept)}
        >
          {t(
            kept.length === 0
              ? copy.importWithout
              : kept.length === report.length
                ? copy.importKeeping
                : copy.importKeepingSome,
            language,
          )}
        </button>
        <button type="button" className={`${rowButton} min-h-11 px-4`} onClick={onCancel}>
          {t(copy.cancel, language)}
        </button>
      </div>
    </section>
  );
}

export function CharacterExportSection({
  records,
  damaged,
  onExport,
  onExportDamaged,
}: {
  records: readonly PlayerCharacterRecord[];
  damaged: readonly DamagedCharacter[];
  onExport: (record: PlayerCharacterRecord) => void;
  onExportDamaged: (damaged: DamagedCharacter) => void;
}) {
  const { language } = useLanguage();
  const empty = records.length === 0 && damaged.length === 0;
  return (
    <section className={`${sectionClasses} mt-5`}>
      <h2 className="mb-3 font-display text-sm font-semibold text-gold">
        {t(copy.characters, language)}
      </h2>
      {empty ? (
        <p className="text-[13px] text-haze italic">{t(copy.emptyCharacters, language)}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {records.map((record) => {
            const name = record.identity.name.trim() || t(copy.unnamed, language);
            return (
              <li
                key={record.id}
                className="flex items-center justify-between gap-3 rounded-md border border-edge bg-ink/40 px-3 py-2"
              >
                <span className="min-w-0 truncate text-sm text-bone">
                  {name}
                  <span className="ml-2 text-xs text-haze">
                    {t(copy.level, language)} {record.level}
                  </span>
                </span>
                <button
                  type="button"
                  className={`${rowButton} shrink-0`}
                  onClick={() => onExport(record)}
                  aria-label={`${t(copy.download, language)}: ${name}`}
                >
                  <DownloadIcon size={13} /> {t(copy.download, language)}
                </button>
              </li>
            );
          })}
          {damaged.map((entry) => {
            const name = entry.name?.trim() || t(copy.unnamed, language);
            return (
              <li
                key={`damaged-${entry.index}`}
                className="flex items-center justify-between gap-3 rounded-md border border-blood/50 bg-blood/10 px-3 py-2"
              >
                <span className="min-w-0 truncate text-sm text-bone">
                  {name}
                  <span className="ml-2 text-xs text-blood-bright">
                    {t(copy.damaged, language)}
                  </span>
                </span>
                <button
                  type="button"
                  className={`${rowButton} shrink-0`}
                  onClick={() => onExportDamaged(entry)}
                  aria-label={`${t(copy.download, language)}: ${name}`}
                >
                  <DownloadIcon size={13} /> {t(copy.download, language)}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
