import type { LocalizedText } from "@/lib/i18n-core";

export const downloadPdfCopy = {
  action: { en: "Download PDF", es: "Descargar PDF", pt: "Baixar PDF" },
  working: { en: "Preparing the PDF…", es: "Preparando el PDF…", pt: "Preparando o PDF…" },
  done: { en: "PDF downloaded.", es: "PDF descargado.", pt: "PDF baixado." },
  failed: {
    en: "The PDF could not be made. Check your connection and try again.",
    es: "No se pudo crear el PDF. Revisa tu conexión e inténtalo de nuevo.",
    pt: "Não foi possível criar o PDF. Verifique sua conexão e tente de novo.",
  },
  /** Before the names of what is on while the PDF is made. */
  includes: {
    en: "The numbers include what is on now:",
    es: "Los números incluyen lo que está activo ahora:",
    pt: "Os números incluem o que está ativo agora:",
  },
  /** Before the names of what had no room in the PDF. */
  leftOut: {
    en: "No room in the PDF for:",
    es: "No hubo espacio en el PDF para:",
    pt: "Não houve espaço no PDF para:",
  },
} satisfies Record<string, LocalizedText>;
