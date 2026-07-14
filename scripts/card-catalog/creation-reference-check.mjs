import { readFile } from "node:fs/promises";

const languages = ["en", "es", "pt-br"];
const traitIds = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
];
const classIds = [
  "class.bard",
  "class.druid",
  "class.guardian",
  "class.ranger",
  "class.rogue",
  "class.seraph",
  "class.sorcerer",
  "class.warrior",
  "class.wizard",
];
const groups = [
  "physical-weapons",
  "magic-weapons",
  "secondary-weapons",
  "wheelchairs",
  "armor",
  "loot",
  "consumables",
];
const idPattern = /^equipment\.[a-z0-9-]+\.[a-z0-9-]+$/;
const classItemPattern = /^class-item\.[a-z0-9-]+\.[a-z0-9-]+$/;
const startingSupplyIds = [
  "starting-supply.torch",
  "starting-supply.rope-50-feet",
  "starting-supply.basic-supplies",
];
const mechanicalKeys = [
  "category",
  "tier",
  "trait",
  "range",
  "damage",
  "damageType",
  "burden",
  "baseThresholds",
  "baseScore",
  "effects",
];

const readJson = async (url) => JSON.parse(await readFile(url, "utf8"));
const mechanics = (entry) =>
  JSON.stringify(
    Object.fromEntries(
      mechanicalKeys
        .filter((key) => entry[key] !== undefined)
        .map((key) => [key, entry[key]]),
    ),
  );

export async function verifyCharacterCreationReferenceData() {
  const allIds = new Set();
  const englishById = new Map();

  for (const group of groups) {
    const documents = await Promise.all(
      languages.map((language) =>
        readJson(
          new URL(
            `../../resources/equipment/equipment-srd-${language}-${group}.json`,
            import.meta.url,
          ),
        ),
      ),
    );
    const [english] = documents;
    if (!documents.every((document) => document.length === english.length)) {
      throw new Error(`Equipment locale length drift: ${group}`);
    }
    english.forEach((entry, index) => {
      if (!idPattern.test(entry.id)) {
        throw new Error(`Malformed Equipment ID: ${entry.id}`);
      }
      if (allIds.has(entry.id)) {
        throw new Error(`Duplicate Equipment ID: ${entry.id}`);
      }
      allIds.add(entry.id);
      englishById.set(entry.id, entry);
      for (const document of documents.slice(1)) {
        const localized = document[index];
        if (localized.id !== entry.id) {
          throw new Error(`Equipment locale ID drift: ${entry.id}`);
        }
        if (mechanics(localized) !== mechanics(entry)) {
          throw new Error(`Localized Equipment mechanics drift: ${entry.id}`);
        }
      }
    });
  }

  const creation = await readJson(
    new URL(
      "../../resources/character-creation/definitions.json",
      import.meta.url,
    ),
  );
  const content = await Promise.all(
    languages.map((language) =>
      readJson(
        new URL(
          `../../resources/character-creation/content/${language}.json`,
          import.meta.url,
        ),
      ),
    ),
  );
  for (const [index, document] of content.entries()) {
    const language = languages[index];
    const localizedTraitIds = Object.keys(document.traits ?? {}).sort();
    if (JSON.stringify(localizedTraitIds) !== JSON.stringify([...traitIds].sort())) {
      throw new Error(`Character creation Trait locale drift: ${language}`);
    }
    for (const traitId of traitIds) {
      const guidance = document.traits[traitId];
      if (
        typeof guidance?.label !== "string" ||
        !guidance.label.trim() ||
        !Array.isArray(guidance.actionExamples) ||
        guidance.actionExamples.length !== 3 ||
        guidance.actionExamples.some(
          (example) => typeof example !== "string" || !example.trim(),
        ) ||
        typeof guidance.description !== "string" ||
        !guidance.description.trim()
      ) {
        throw new Error(
          `Invalid localized Trait guidance: ${language}:${traitId}`,
        );
      }
    }
  }
  const classItemIds = Object.values(creation.classes).flatMap(
    (definition) => definition.classItemOptionIds,
  );
  if (
    classItemIds.length !== 18 ||
    new Set(classItemIds).size !== classItemIds.length ||
    classItemIds.some((id) => !classItemPattern.test(id))
  ) {
    throw new Error("Character creation must declare 18 unique Class Items.");
  }
  for (const id of classItemIds) {
    if (content.some((document) => typeof document.classItems[id] !== "string")) {
      throw new Error(`Missing localized Class Item: ${id}`);
    }
  }
  if (
    JSON.stringify(creation.startingSupplyIds) !==
      JSON.stringify(startingSupplyIds) ||
    JSON.stringify(creation.startingGold) !==
      JSON.stringify({ handfuls: 1, bags: 0, chests: 0 }) ||
    JSON.stringify(creation.spellCarrierClassIds) !==
      JSON.stringify(["class.bard", "class.wizard"])
  ) {
    throw new Error("Invalid universal starting grants or spell carriers.");
  }
  for (const [index, document] of content.entries()) {
    for (const id of startingSupplyIds) {
      if (typeof document.startingSupplies?.[id] !== "string" || !document.startingSupplies[id].trim()) {
        throw new Error(`Missing starting supply label: ${languages[index]}:${id}`);
      }
    }
  }

  const equipmentReferences = [
    ...creation.startingPotionDefinitionIds,
    ...Object.values(creation.classes).flatMap((definition) => [
      definition.equipment.primaryWeaponDefinitionId,
      definition.equipment.secondaryWeaponDefinitionId,
      definition.equipment.armorDefinitionId,
    ]),
  ].filter(Boolean);
  for (const id of equipmentReferences) {
    if (!englishById.has(id)) {
      throw new Error(`Unknown creation Equipment reference: ${id}`);
    }
  }

  const traitDistribution = JSON.stringify([-1, 0, 0, 1, 1, 2]);
  if (
    JSON.stringify(Object.keys(creation.classes).sort()) !==
    JSON.stringify([...classIds].sort())
  ) {
    throw new Error("Character creation Class recommendation drift.");
  }
  for (const [classId, definition] of Object.entries(creation.classes)) {
    if (
      JSON.stringify(Object.keys(definition.traits ?? {}).sort()) !==
      JSON.stringify([...traitIds].sort())
    ) {
      throw new Error(`Invalid suggested Trait keys: ${classId}`);
    }
    const values = traitIds
      .map((traitId) => definition.traits[traitId])
      .sort((a, b) => a - b);
    if (JSON.stringify(values) !== traitDistribution) {
      throw new Error(`Invalid suggested Trait distribution: ${classId}`);
    }
    const primary = englishById.get(definition.equipment.primaryWeaponDefinitionId);
    const secondary = definition.equipment.secondaryWeaponDefinitionId
      ? englishById.get(definition.equipment.secondaryWeaponDefinitionId)
      : null;
    const armor = englishById.get(definition.equipment.armorDefinitionId);
    if (
      primary?.tier !== 1 ||
      !["Physical Weapon", "Magic Weapon", "Wheelchair"].includes(primary.category) ||
      armor?.tier !== 1 || armor.category !== "Armor" ||
      !Number.isFinite(Number(armor.baseScore)) || Number(armor.baseScore) <= 0 ||
      !/^\d+\s*\/\s*\d+$/.test(String(armor.baseThresholds)) ||
      (primary.burden === "One-Handed"
        ? secondary?.tier !== 1 || secondary.category !== "Secondary Weapon" || secondary.burden !== "One-Handed"
        : primary.burden !== "Two-Handed" || secondary !== null)
    ) {
      throw new Error(`Invalid suggested Equipment: ${classId}`);
    }
  }

  if (
    creation.startingPotionDefinitionIds.length !== 2 ||
    creation.startingPotionDefinitionIds.some((id) => englishById.get(id)?.category !== "Consumable")
  ) {
    throw new Error("Invalid starting potion references.");
  }

  if (
    creation.schemaVersion !== 3 ||
    JSON.stringify(creation.tierAchievementLevels) !== "[2,5,8]" ||
    creation.advancementSlotsPerLevel !== 2 ||
    creation.domainCardsPerLevel !== 1
  ) {
    throw new Error("Invalid declarative Level 1-10 progression rules.");
  }

  const onePointKinds = [
    "traits",
    "hitPoints",
    "stress",
    "experiences",
    "domainCard",
    "evasion",
  ];
  const advancedKinds = ["subclass", "proficiency", "multiclass"];
  const advancementKinds = [...onePointKinds, ...advancedKinds];
  if (
    Object.keys(creation.advancements).length !== advancementKinds.length ||
    advancementKinds.some((kind) => !creation.advancements[kind])
  ) {
    throw new Error("Character creation Advancement kinds are incomplete.");
  }
  for (const kind of advancementKinds) {
    const definition = creation.advancements[kind];
    const expectedTiers = onePointKinds.includes(kind)
      ? ["2", "3", "4"]
      : ["3", "4"];
    const tiers = Object.keys(definition.marksBySourceTier ?? {}).sort();
    if (
      JSON.stringify(tiers) !== JSON.stringify(expectedTiers) ||
      tiers.some(
        (tier) =>
          ![2, 3, 4].includes(Number(tier)) ||
          !Number.isInteger(definition.marksBySourceTier[tier]) ||
          definition.marksBySourceTier[tier] <= 0,
      )
    ) {
      throw new Error(`Invalid source-Tier marks for Advancement: ${kind}`);
    }
    const expectedCost =
      kind === "proficiency" || kind === "multiclass" ? 2 : 1;
    if (definition.slotCost !== expectedCost) {
      throw new Error(`Invalid Advancement cost: ${kind}`);
    }
  }
  if (
    !creation.oncePerCharacter.includes("multiclass") ||
    !creation.mutualExclusions.some(
      ([left, right]) =>
        (left === "subclass" && right === "multiclass") ||
        (left === "multiclass" && right === "subclass"),
    )
  ) {
    throw new Error("Invalid Subclass/Multiclass exclusions.");
  }
}
