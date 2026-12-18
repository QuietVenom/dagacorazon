import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as pdfLib from "pdf-lib";
import { openTemplate, type OpenTemplate } from "@/lib/pdf-sheet/fill";

/** The template as the repository holds it, opened for a test. */
export function openTestTemplate(): Promise<OpenTemplate> {
  return openTemplate(
    pdfLib,
    readFileSync(join(process.cwd(), "public/pdf-sheet/complete.pdf")),
  );
}
