import { runCardCatalog } from "./card-catalog/run.mjs";
import { verifyCharacterCreationReferenceData } from "./card-catalog/creation-reference-check.mjs";
import { verifyClassSheetAudit } from "./card-catalog/class-sheet-audit-check.mjs";

const check = process.argv.includes("--check");
const result = await runCardCatalog({ check });
await verifyCharacterCreationReferenceData();
const sheetAudit = await verifyClassSheetAudit();

process.stdout.write(
  `${check ? "Verified" : "Generated"} ${result.definitionCount} Daggerheart card definitions and ${result.beastformCount} Beastforms. Class sheet audit: ${sheetAudit.compared} facts match, ${sheetAudit.skipped} disputed skipped.\n`,
);
