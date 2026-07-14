import { assembleArtifacts } from "./assembly.mjs";
import { publishArtifacts } from "./output.mjs";
import { createCatalog } from "./pipeline.mjs";

export async function runCardCatalog({ check = false } = {}) {
  const { groups, beastforms, definitionCount } = await createCatalog();
  const artifacts = assembleArtifacts(groups, beastforms);
  await publishArtifacts(artifacts, { check });
  return {
    definitionCount,
    beastformCount: beastforms.definitions.length,
  };
}
