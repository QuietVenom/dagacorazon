import { readFile, writeFile } from "node:fs/promises";

const languages = ["en", "es", "pt-br"];
const groups = [
  "physical-weapons",
  "magic-weapons",
  "secondary-weapons",
  "wheelchairs",
  "armor",
  "loot",
  "consumables",
];

const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

for (const group of groups) {
  const paths = languages.map(
    (language) =>
      new URL(
        `../resources/equipment/equipment-srd-${language}-${group}.json`,
        import.meta.url,
      ),
  );
  const documents = await Promise.all(
    paths.map(async (path) => JSON.parse(await readFile(path, "utf8"))),
  );
  const [english] = documents;
  if (!documents.every((document) => document.length === english.length)) {
    throw new Error(`Equipment locale length drift in ${group}.`);
  }

  const ids = english.map(
    (entry) => `equipment.${group}.${slugify(entry.name)}`,
  );
  if (new Set(ids).size !== ids.length) {
    throw new Error(`Duplicate canonical Equipment ID in ${group}.`);
  }

  await Promise.all(
    documents.map((document, languageIndex) =>
      writeFile(
        paths[languageIndex],
        `${JSON.stringify(
          document.map((entry, index) => ({ id: ids[index], ...entry })),
          null,
          2,
        )}\n`,
      ),
    ),
  );
}

process.stdout.write("Added aligned canonical IDs to Equipment resources.\n");
