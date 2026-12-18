import type { PDFDocument, PDFFont, PDFTextField } from "pdf-lib";
import { filledTemplate } from "@/lib/pdf-sheet/fields";
import { TEXT_FIT } from "@/lib/pdf-sheet/template";
import type { TextMeasure } from "@/lib/pdf-sheet/text";
import type { SheetDocument } from "@/lib/pdf-sheet/types";

/** The PDF library, passed in so that only the caller decides when it loads. */
export type PdfLibrary = Pick<typeof import("pdf-lib"), "PDFDocument" | "StandardFonts">;

/** The template opened, with the font its fields are written in. */
export interface OpenTemplate {
  document: PDFDocument;
  font: PDFFont;
  boldFont: PDFFont;
  measure: TextMeasure;
}

export async function openTemplate(
  library: PdfLibrary,
  bytes: ArrayBuffer | Uint8Array,
): Promise<OpenTemplate> {
  const document = await library.PDFDocument.load(bytes);
  const font = await document.embedFont(library.StandardFonts.Helvetica);
  const boldFont = await document.embedFont(library.StandardFonts.HelveticaBold);
  return {
    document,
    font,
    boldFont,
    measure: {
      width: (text, size) => font.widthOfTextAtSize(text, size),
      // The line height the library lays a multi-line field out with.
      lineHeight: (size) => font.heightAtSize(size) * 1.2,
    },
  };
}

/** The name the template gives its bold font in a field's appearance. */
const BOLD_FONT_NAME = "/HeBo";

/** The font size in a field's declared appearance (`/Helv 7 Tf`). */
const DECLARED_SIZE = /([\d.]+) Tf/;

/**
 * The size a one-line field's text is written at: the size the template
 * declares, or the largest half point below it at which the text fits.
 */
function lineSize(
  field: PDFTextField,
  appearance: string,
  text: string,
  font: PDFFont,
): number | undefined {
  const declared = Number(DECLARED_SIZE.exec(appearance)?.[1]);
  const [widget] = field.acroField.getWidgets();
  if (!declared || !widget) return undefined;
  const room = widget.getRectangle().width - TEXT_FIT.lineInset * 2;
  const width = font.widthOfTextAtSize(text, declared);
  if (width <= room) return undefined;
  return Math.max(
    TEXT_FIT.smallestLineSize,
    Math.floor(((declared * room) / width) * 2) / 2,
  );
}

/**
 * Puts back the appearance the template declares for a field (its font, its
 * color), at the size the text was written at. Drawing a field makes the
 * library rewrite that declaration in a form macOS Preview and the iPhone
 * cannot read; they then draw the field in black, which hides the text of a
 * field on a dark ground as soon as it is opened or typed in.
 */
function keepDeclaredAppearance(
  field: PDFTextField,
  declared: string,
  size: number | undefined,
): void {
  const appearance =
    size === undefined ? declared : declared.replace(DECLARED_SIZE, `${size} Tf`);
  field.acroField.setDefaultAppearance(appearance);
  for (const widget of field.acroField.getWidgets()) {
    if (widget.getDefaultAppearance() !== undefined) {
      widget.setDefaultAppearance(appearance);
    }
  }
}

/**
 * Writes a laid-out character in the template and returns the PDF's bytes.
 * The copies of a repeated sheet the character does not use lose their fields
 * and then their pages; no page is copied between documents, which would
 * lose its fields.
 */
export async function fillTemplate(
  template: OpenTemplate,
  sheets: SheetDocument,
): Promise<Uint8Array> {
  const { document, font, boldFont } = template;
  const form = document.getForm();
  const { values, keptPages } = filledTemplate(sheets);
  for (const value of values) {
    switch (value.kind) {
      case "text": {
        const field = form.getTextField(value.name);
        const declared = field.acroField.getDefaultAppearance() ?? "";
        // Drawn here, in the weight the template declares for the field; the
        // library alone would draw every field in the regular weight.
        const fieldFont = declared.includes(BOLD_FONT_NAME) ? boldFont : font;
        const size =
          value.size ?? lineSize(field, declared, value.value, fieldFont);
        if (size !== undefined) field.setFontSize(size);
        field.setText(value.value);
        field.updateAppearances(fieldFont);
        form.markFieldAsClean(field.ref);
        if (declared) keepDeclaredAppearance(field, declared, size);
        break;
      }
      case "check":
        form.getCheckBox(value.name).check();
        break;
      default: {
        const unknown: never = value;
        throw new Error(`Unknown field value: ${JSON.stringify(unknown)}`);
      }
    }
  }
  const kept = new Set(keptPages);
  const pages = document.getPages();
  const removed = new Set(
    pages.filter((_, index) => !kept.has(index)).map((page) => page.ref),
  );
  for (const field of form.getFields()) {
    const onRemovedPage = field.acroField
      .getWidgets()
      .some((widget) => {
        const page = widget.P();
        return page !== undefined && removed.has(page);
      });
    if (onRemovedPage) form.removeField(field);
  }
  for (let index = pages.length - 1; index >= 0; index -= 1) {
    if (!kept.has(index)) document.removePage(index);
  }
  document.setTitle(sheets.title);
  return document.save();
}
