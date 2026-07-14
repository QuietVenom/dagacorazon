"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { MdCloudUpload } from "react-icons/md";
import type { CreatorGroupTab } from "@/lib/creators";
import { t, ui, useLanguage } from "@/lib/i18n";
import type { CanvasSessionSummary } from "@/lib/canvas-storage";
import type { BrewType, SavedBrew } from "@/lib/storage";
import { brewName } from "@/lib/resource-transfer";
import { DownloadIcon, TrashIcon } from "@/components/icons";

export const sectionClasses = "rounded-card border border-edge bg-card p-5";
export const primaryButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gold-dim/60 bg-gold/10 px-4 py-2 font-display text-[12px] font-semibold tracking-wide text-gold uppercase hover:bg-gold/15 disabled:cursor-not-allowed disabled:opacity-40";
export const rowButton = "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-edge px-2.5 py-1.5 text-[12px] text-mist hover:border-gold-dim hover:text-bone disabled:cursor-not-allowed disabled:opacity-40";
export const rowDangerButton = "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-edge px-2.5 py-1.5 text-[12px] text-haze hover:border-blood/60 hover:bg-blood/15 hover:text-blood-bright";

const copy = {
  importTitle: { en: "Import", es: "Importar", pt: "Importar" },
  importDesc: {
    en: "Drag in an item, character, canvas, or backup and the app will save it in the right place.",
    es: "Arrastra un objeto, un personaje, un lienzo o un respaldo: la app lo guardará donde corresponde.",
    pt: "Arraste um objeto, um personagem, um lienzo ou um backup: o app salvará onde corresponde.",
  },
  dropPrefix: { en: "Drag and drop your file, or", es: "Arrastra y suelta tu archivo, o", pt: "Arraste e solte seu arquivo, ou" },
  browse: { en: "browse", es: "examinar", pt: "procurar" },
  supported: {
    en: "Format: Dagacorazón .json file (item, character, canvas, or backup).",
    es: "Formato: archivo .json de Dagacorazón (objeto, personaje, lienzo o respaldo).",
    pt: "Formato: arquivo .json do Dagacorazón (objeto, personagem, lienzo ou backup).",
  },
  library: { en: "Your library", es: "Tu biblioteca", pt: "Sua biblioteca" },
  emptyLibrary: { en: "You have not saved items yet.", es: "Aún no has guardado objetos.", pt: "Você ainda não salvou objetos." },
  canvases: { en: "Your canvases", es: "Tus lienzos", pt: "Seus lienzos" },
  emptyCanvases: { en: "There are no canvases yet.", es: "Aún no hay lienzos.", pt: "Ainda não há lienzos." },
  download: { en: "Download", es: "Descargar", pt: "Baixar" },
  unnamed: { en: "(unnamed)", es: "(sin nombre)", pt: "(sem nome)" },
  backup: { en: "Full backup", es: "Respaldo completo", pt: "Backup completo" },
  backupDesc: {
    en: "Download everything (items, characters, and canvases) in one file. Upload it above to restore it.",
    es: "Descarga todo (objetos, personajes y lienzos) en un solo archivo. Para restaurarlo, súbelo arriba.",
    pt: "Baixe tudo (objetos, personagens e lienzos) em um único arquivo. Para restaurá-lo, envie-o acima.",
  },
  exportAll: { en: "Export all", es: "Exportar todo", pt: "Exportar tudo" },
  templates: { en: "Empty templates", es: "Plantillas vacías", pt: "Modelos vazios" },
  templatesDesc: {
    en: "Download a blank form, fill it out, and upload it again.",
    es: "Descarga un formato en blanco, llénalo y vuelve a cargarlo.",
    pt: "Baixe um modelo em branco, preencha e carregue de volta.",
  },
};

export function ResourceDropzone({
  busy,
  status,
  error,
  onFile,
}: {
  busy: boolean;
  status: string | null;
  error: string | null;
  onFile: (file: File) => void;
}) {
  const { language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const choose = () => {
    if (!busy) inputRef.current?.click();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose();
    }
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && !busy) onFile(file);
  };

  return (
    <section className={sectionClasses}>
      <h2 className="font-display text-sm font-semibold text-gold">{t(copy.importTitle, language)}</h2>
      <p className="mt-1 mb-3 text-[13px] text-mist">{t(copy.importDesc, language)}</p>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
      <div
        role="button"
        tabIndex={busy ? -1 : 0}
        aria-label={t(copy.importTitle, language)}
        aria-disabled={busy}
        onClick={choose}
        onKeyDown={onKeyDown}
        onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex min-h-44 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-9 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
          dragging ? "border-gold bg-gold/10" : "border-edge bg-ink/40 hover:border-gold-dim"
        } ${busy ? "cursor-wait opacity-60" : "cursor-pointer"}`}
      >
        <MdCloudUpload size={38} className="text-gold" />
        <p className="text-sm text-mist">{t(copy.dropPrefix, language)} <span className="font-semibold text-gold underline">{t(copy.browse, language)}</span></p>
        <p className="text-xs text-haze">{t(copy.supported, language)}</p>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {status && <p role="status" className="mt-3 rounded-md border border-gold-dim/30 bg-gold/5 px-3 py-2 text-[13px] text-bone">{status}</p>}
        {error && <p role="alert" className="mt-3 rounded-md border border-blood/40 bg-blood/10 px-3 py-2 text-[13px] text-blood-bright">{error}</p>}
      </div>
    </section>
  );
}

export function SavedResourceLibrary({
  groups,
  typeTitle,
  onExport,
  onDelete,
}: {
  groups: { type: BrewType; list: SavedBrew[] }[];
  typeTitle: (type: BrewType) => string;
  onExport: (brew: SavedBrew) => void;
  onDelete: (id: string) => void;
}) {
  const { language } = useLanguage();
  return (
    <section className={sectionClasses}>
      <h2 className="mb-3 font-display text-sm font-semibold text-gold">{t(copy.library, language)}</h2>
      {groups.length === 0 ? <p className="text-[13px] text-haze italic">{t(copy.emptyLibrary, language)}</p> : (
        <div className="flex flex-col gap-4">
          {groups.map(({ type, list }) => (
            <div key={type}>
              <h3 className="mb-2 font-display text-[10px] font-semibold tracking-[0.15em] text-mist uppercase">{typeTitle(type)}</h3>
              <ul className="flex flex-col gap-1.5">
                {list.map((brew) => (
                  <li key={brew.id} className="flex items-center justify-between gap-3 rounded-md border border-edge bg-ink/40 px-3 py-2">
                    <span className="truncate text-sm text-bone">{brewName(brew) || t(copy.unnamed, language)}</span>
                    <span className="flex shrink-0 gap-1.5">
                      <button type="button" className={rowButton} onClick={() => onExport(brew)}><DownloadIcon size={13} /> {t(copy.download, language)}</button>
                      <button type="button" className={rowDangerButton} onClick={() => onDelete(brew.id)} aria-label={`${t(ui.remove, language)}: ${brewName(brew) || t(copy.unnamed, language)}`}><TrashIcon size={13} /></button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function CanvasExportSection({
  sessions,
  busy,
  onExport,
}: {
  sessions: CanvasSessionSummary[];
  busy: boolean;
  onExport: (id: string) => void;
}) {
  const { language } = useLanguage();
  return (
    <section className={`${sectionClasses} mt-5`}>
      <h2 className="mb-3 font-display text-sm font-semibold text-gold">{t(copy.canvases, language)}</h2>
      {sessions.length === 0 ? <p className="text-[13px] text-haze italic">{t(copy.emptyCanvases, language)}</p> : (
        <ul className="flex flex-col gap-1.5">
          {sessions.map((session) => (
            <li key={session.id} className="flex items-center justify-between gap-3 rounded-md border border-edge bg-ink/40 px-3 py-2">
              <span className="truncate text-sm text-bone">{session.name}</span>
              <button type="button" disabled={busy} className={rowButton} onClick={() => onExport(session.id)}><DownloadIcon size={13} /> {t(copy.download, language)}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function BackupExportSection({ busy, onExport }: { busy: boolean; onExport: () => void }) {
  const { language } = useLanguage();
  return (
    <section className={`${sectionClasses} mt-5`}>
      <h2 className="font-display text-sm font-semibold text-gold">{t(copy.backup, language)}</h2>
      <p className="mt-1 mb-3 text-[13px] text-mist">{t(copy.backupDesc, language)}</p>
      <button type="button" disabled={busy} className={primaryButton} onClick={onExport}><DownloadIcon /> {t(copy.exportAll, language)}</button>
    </section>
  );
}

export function TemplateDownloads({
  templates,
  onDownload,
  extra = [],
}: {
  templates: { type: BrewType; title: string; group?: CreatorGroupTab; groupTitle?: string }[];
  onDownload: (type: BrewType, group?: CreatorGroupTab) => void;
  /** Templates that are not Workshop items, such as the character. */
  extra?: { id: string; title: string; onDownload: () => void }[];
}) {
  const { language } = useLanguage();
  return (
    <section className={`${sectionClasses} mt-5`}>
      <h2 className="font-display text-sm font-semibold text-gold">{t(copy.templates, language)}</h2>
      <p className="mt-1 mb-3 text-[13px] text-mist">{t(copy.templatesDesc, language)}</p>
      <div className="flex flex-wrap gap-2">
        {templates.map((template) => (
          <button key={`${template.type}-${template.group?.id ?? "base"}`} type="button" className={rowButton} onClick={() => onDownload(template.type, template.group)}>
            <DownloadIcon size={13} /> {template.title}{template.groupTitle ? `: ${template.groupTitle}` : ""}
          </button>
        ))}
        {extra.map((template) => (
          <button key={template.id} type="button" className={rowButton} onClick={template.onDownload}>
            <DownloadIcon size={13} /> {template.title}
          </button>
        ))}
      </div>
    </section>
  );
}
