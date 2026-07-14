import { SCHEMA_VERSION, SOURCE } from "./constants.mjs";

export function assembleCardDocument(cards, language) {
  return language
    ? { schemaVersion: SCHEMA_VERSION, language, cards }
    : { schemaVersion: SCHEMA_VERSION, source: SOURCE, cards };
}

export function assembleBeastformDocument(beastforms, language) {
  return language
    ? { schemaVersion: 1, language, beastforms }
    : { schemaVersion: 1, source: SOURCE, beastforms };
}

export function assembleArtifacts(groups, beastforms) {
  return [
    ...groups.flatMap((group) => [
      {
        relativePath: `definitions/${group.key}.json`,
        value: assembleCardDocument(group.definitions),
      },
      {
        relativePath: `content/en/${group.key}.json`,
        value: assembleCardDocument(group.contents, "en"),
      },
    ]),
    {
      relativePath: "definitions/beastforms.json",
      value: assembleBeastformDocument(beastforms.definitions),
    },
    {
      relativePath: "content/en/beastforms.json",
      value: assembleBeastformDocument(beastforms.contents, "en"),
    },
  ];
}

