import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

/**
 * Compares the creation catalog with the audited official class sheets
 * (resources/character-creation/class-sheet-audit.json). Only facts marked
 * "verified" are compared; disputed facts are counted and skipped. The check
 * needs the committed mapping only: no PDF and no extraction tool.
 */

const TIERS = ["2", "3", "4"];

function fail(message) {
  throw new Error(`Class sheet audit: ${message}`);
}

/** Marks and slot cost a sheet option implies: a framed pair is one two-slot choice. */
export function impliedAdvancement(option) {
  if (option.framed) {
    if (option.boxes % 2 !== 0) {
      fail(`framed option ${option.advancement} has an odd number of boxes`);
    }
    return { marks: option.boxes / 2, slotCost: 2 };
  }
  return { marks: option.boxes, slotCost: 1 };
}

/** Digest of question wording, typography and spacing ignored (see guidesMethod). */
export function questionFingerprint(questions) {
  const key = (text) =>
    text
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^a-z0-9+?]/g, "");
  return createHash("sha256").update(questions.map(key).join("\n")).digest("hex");
}

export function checkClassSheetAudit({ audit, definitions, classCards, content }) {
  if (!audit) fail("mapping is missing");
  const source = audit.source;
  if (
    !source ||
    typeof source.title !== "string" ||
    !/^[0-9a-f]{64}$/.test(source.sha256 ?? "") ||
    !Number.isInteger(source.pages) ||
    typeof source.extractedOn !== "string"
  ) {
    fail("mapping lacks its provenance (title, sha256, pages, extractedOn)");
  }
  let compared = 0;
  let skipped = 0;
  const verified = (fact) => {
    if (fact?.status === "verified") return true;
    skipped += 1;
    return false;
  };

  for (const [classId, sheet] of Object.entries(audit.levelUp ?? {})) {
    for (const tier of TIERS) {
      const options = sheet.tiers?.[tier] ?? [];
      const seen = new Set();
      for (const option of options) {
        if (!verified(option)) continue;
        const catalog = definitions.advancements[option.advancement];
        if (!catalog) {
          fail(`${classId} Tier ${tier}: unknown option ${option.advancement}`);
        }
        const implied = impliedAdvancement(option);
        const marks = catalog.marksBySourceTier[tier] ?? 0;
        if (marks !== implied.marks || catalog.slotCost !== implied.slotCost) {
          fail(
            `${classId} Tier ${tier} ${option.advancement}: catalog allows ${marks} mark(s) at ${catalog.slotCost} slot(s), sheet shows ${implied.marks} at ${implied.slotCost}`,
          );
        }
        // The sheet's "(up to level N)" on the additional Domain Card option.
        const cap = catalog.cardLevelCapBySourceTier?.[tier] ?? null;
        if (cap !== (option.cardLevelCap ?? null)) {
          fail(
            `${classId} Tier ${tier} ${option.advancement}: catalog caps the card at ${cap}, sheet prints ${option.cardLevelCap ?? null}`,
          );
        }
        seen.add(option.advancement);
        compared += 1;
      }
      // An option the catalog offers in a Tier must exist on a fully verified sheet.
      if (options.length > 0 && options.every((option) => option.status === "verified")) {
        for (const [kind, catalog] of Object.entries(definitions.advancements)) {
          if ((catalog.marksBySourceTier[tier] ?? 0) > 0 && !seen.has(kind)) {
            fail(`${classId} Tier ${tier}: catalog offers ${kind}, sheet does not`);
          }
        }
      }
    }
  }

  for (const [classId, sheet] of Object.entries(audit.classSheets ?? {})) {
    const card = classCards.find((candidate) => candidate.id === classId);
    if (!card) fail(`${classId}: no class card in the catalog`);
    const facts = [
      ["startingEvasion", card.startingEvasion],
      ["startingHitPoints", card.startingHitPoints],
      ["domains", card.domains],
    ];
    for (const [key, catalogValue] of facts) {
      const fact = sheet[key];
      if (!fact || !verified(fact)) continue;
      if (JSON.stringify(fact.value) !== JSON.stringify(catalogValue)) {
        fail(
          `${classId} ${key}: catalog has ${JSON.stringify(catalogValue)}, sheet shows ${JSON.stringify(fact.value)}`,
        );
      }
      compared += 1;
    }
  }

  // Guide pages: suggested Traits and equipment, class items, and questions.
  for (const [classId, guide] of Object.entries(audit.guides ?? {})) {
    const catalog = definitions.classes?.[classId];
    if (!catalog) fail(`${classId}: no creation definition in the catalog`);
    const compare = (key, catalogValue, describe = JSON.stringify) => {
      const fact = guide[key];
      if (!fact || !verified(fact)) return;
      if (JSON.stringify(fact.value) !== JSON.stringify(catalogValue)) {
        fail(
          `${classId} guide ${key}: catalog has ${describe(catalogValue)}, guide page shows ${describe(fact.value)}`,
        );
      }
      compared += 1;
    };
    compare("suggestedTraits", catalog.traits);
    compare("primaryWeapon", catalog.equipment.primaryWeaponDefinitionId);
    compare("secondaryWeapon", catalog.equipment.secondaryWeaponDefinitionId);
    compare("armor", catalog.equipment.armorDefinitionId);
    compare("classItems", catalog.classItemOptionIds);
    compare(
      "spellCarrierPrompt",
      (definitions.spellCarrierClassIds ?? []).includes(classId),
    );
    for (const [key, questions] of [
      ["backgroundQuestions", content?.backgroundQuestions?.[classId]],
      ["connectionQuestions", content?.connectionQuestions?.[classId]],
    ]) {
      const fact = guide[key];
      if (!fact || !verified(fact)) continue;
      if (!questions) fail(`${classId} guide ${key}: catalog has no questions`);
      if (
        questions.length !== fact.count ||
        questionFingerprint(questions) !== fact.sha256
      ) {
        fail(
          `${classId} guide ${key}: the catalog's English questions no longer match the audited guide page`,
        );
      }
      compared += 1;
    }
  }

  return { compared, skipped };
}

export async function verifyClassSheetAudit() {
  const read = async (path) =>
    JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
  let audit;
  try {
    audit = await read("../../resources/character-creation/class-sheet-audit.json");
  } catch {
    fail("mapping file resources/character-creation/class-sheet-audit.json is missing");
  }
  const definitions = await read(
    "../../resources/character-creation/definitions.json",
  );
  const classes = await read("../../resources/cards/definitions/classes.json");
  const content = await read("../../resources/character-creation/content/en.json");
  return checkClassSheetAudit({
    audit,
    definitions,
    classCards: classes.cards,
    content,
  });
}
