"use client";

import { useRef } from "react";
import { t, ui, useLanguage } from "@/lib/i18n";
import type { WorkshopActionStatus } from "@/components/workshop/use-brew-draft";
import { DownloadIcon, ImageIcon, MapIcon } from "@/components/icons";

const copy = {
  importJson: { en: "Import JSON", es: "Importar JSON", pt: "Importar JSON" },
  saveImage: { en: "Save image", es: "Guardar imagen", pt: "Salvar imagem" },
  addToCanvas: { en: "Send to Table", es: "Enviar a la Mesa", pt: "Enviar para a Mesa" },
  invalid: {
    en: "Correct this effect before saving or exporting.",
    es: "Corrige este efecto antes de guardar o exportar.",
    pt: "Corrija este efeito antes de salvar ou exportar.",
  },
  saved: { en: "Saved in your workshop ✓", es: "Guardado en tu taller ✓", pt: "Salvo na sua oficina ✓" },
  imported: { en: "Imported ✓", es: "Importado ✓", pt: "Importado ✓" },
  exported: { en: "JSON exported ✓", es: "JSON exportado ✓", pt: "JSON exportado ✓" },
  imageExported: { en: "Image exported ✓", es: "Imagen exportada ✓", pt: "Imagem exportada ✓" },
  sentToCanvas: { en: "Sent to the Table ✓", es: "Enviado a la Mesa ✓", pt: "Enviado para a Mesa ✓" },
  invalidJson: {
    en: "The file is not valid JSON.",
    es: "El archivo no es un JSON válido.",
    pt: "O arquivo não é um JSON válido.",
  },
  unsupportedVersion: {
    en: "This file version is not yet supported.",
    es: "Esta versión del archivo todavía no es compatible.",
    pt: "Esta versão do arquivo ainda não é compatível.",
  },
  wrongType: {
    en: "The file belongs to a different item type.",
    es: "El archivo pertenece a otro tipo de objeto.",
    pt: "O arquivo pertence a outro tipo de objeto.",
  },
  operationFailed: {
    en: "The operation could not be completed.",
    es: "No se pudo completar la operación.",
    pt: "Não foi possível concluir a operação.",
  },
};

function feedback(
  status: WorkshopActionStatus,
  language: "en" | "es" | "pt",
) {
  if (status.state === "idle") return "";
  if (status.state === "pending") return "…";
  if (status.state === "success") {
    const messages = {
      save: copy.saved,
      import: copy.imported,
      "export-json": copy.exported,
      "export-image": copy.imageExported,
      canvas: copy.sentToCanvas,
    };
    return t(messages[status.action], language);
  }
  if (status.message === "invalid-json") return t(copy.invalidJson, language);
  if (status.message === "unsupported-version") return t(copy.unsupportedVersion, language);
  if (status.message === "invalid-brew-type") return t(copy.wrongType, language);
  return t(copy.operationFailed, language);
}

export function WorkshopActionBar({
  valid,
  busy,
  status,
  onSave,
  onExportJson,
  onExportImage,
  onCanvas,
  onImport,
}: {
  valid: boolean;
  busy: boolean;
  status: WorkshopActionStatus;
  onSave: () => void;
  onExportJson: () => void;
  onExportImage: () => void;
  onCanvas: () => void;
  onImport: (file: File) => void;
}) {
  const { language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = busy || !valid;
  const base = "flex min-h-11 items-center gap-2 rounded-lg px-4 py-3 font-display text-[11px] font-semibold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" onClick={onSave} disabled={disabled} className={`${base} bg-linear-to-br from-gold to-gold-bright px-6 text-abyss`}>
        {t(ui.save, language)}
      </button>
      <button type="button" onClick={onExportJson} disabled={disabled} className={`${base} border border-edge bg-ink text-mist hover:border-gold-dim hover:text-bone`}>
        <DownloadIcon /> {t(ui.exportJson, language)}
      </button>
      <button type="button" onClick={onExportImage} disabled={disabled} className={`${base} border border-edge bg-ink text-mist hover:border-gold-dim hover:text-bone`}>
        <ImageIcon /> {t(copy.saveImage, language)}
      </button>
      <button type="button" onClick={onCanvas} disabled={disabled} className={`${base} border border-gold-dim/60 bg-gold/10 text-gold hover:bg-gold/20`}>
        <MapIcon size={16} /> {t(copy.addToCanvas, language)}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImport(file);
          event.target.value = "";
        }}
      />
      <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className={`${base} border border-edge bg-ink text-mist hover:border-gold-dim hover:text-bone`}>
        <DownloadIcon /> {t(copy.importJson, language)}
      </button>
      <span aria-live="polite" aria-atomic="true" className={status.state === "failure" ? "text-sm text-blood-bright" : "text-sm text-emerald"}>
        {feedback(status, language)}
      </span>
      {status.state === "failure" && (
        <span role="alert" className="sr-only">{feedback(status, language)}</span>
      )}
      {!valid && <span role="alert" className="text-sm text-blood-bright">{t(copy.invalid, language)}</span>}
    </div>
  );
}
