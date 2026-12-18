import { downloadFile } from "@/lib/browser-download";
import { characterPdfFilename } from "@/lib/player-character-transfer";
import { fillTemplate, openTemplate } from "@/lib/pdf-sheet/fill";
import { layoutCharacterSheet, type SheetSource } from "@/lib/pdf-sheet/layout";
import { TEMPLATE_URL } from "@/lib/pdf-sheet/template";

/**
 * Builds the character's PDF in the browser and hands it to the browser as a
 * download. The PDF library and the template load here, on demand. Nothing is
 * stored and nothing is sent: the bytes live in memory until the browser has
 * taken the file. Returns the names of what had no room in the template.
 */
export async function downloadCharacterPdf(
  source: Omit<SheetSource, "measure">,
): Promise<string[]> {
  const [library, response] = await Promise.all([
    import("pdf-lib"),
    fetch(TEMPLATE_URL),
  ]);
  if (!response.ok) {
    throw new Error(`The character sheet template answered ${response.status}.`);
  }
  const template = await openTemplate(library, await response.arrayBuffer());
  const sheets = layoutCharacterSheet({ ...source, measure: template.measure });
  const bytes = await fillTemplate(template, sheets);
  downloadFile(characterPdfFilename(sheets.title), bytes as BlobPart, "application/pdf");
  return sheets.leftOut;
}
