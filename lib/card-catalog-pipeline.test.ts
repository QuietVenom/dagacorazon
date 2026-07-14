import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { assembleArtifacts } from "@/scripts/card-catalog/assembly.mjs";
import { OUTPUT_ROOT } from "@/scripts/card-catalog/constants.mjs";
import { createCatalog } from "@/scripts/card-catalog/pipeline.mjs";
import { serializeDocument } from "@/scripts/card-catalog/serializer.mjs";

describe("card catalog pipeline", () => {
  it("repeats deterministically and remains byte-identical to checked-in artifacts", async () => {
    const first = await createCatalog();
    const second = await createCatalog();
    const firstArtifacts = assembleArtifacts(first.groups, first.beastforms);
    const secondArtifacts = assembleArtifacts(second.groups, second.beastforms);

    expect(secondArtifacts).toEqual(firstArtifacts);
    expect(first.definitionCount).toBe(279);
    expect(first.beastforms.definitions).toHaveLength(24);

    for (const artifact of firstArtifacts) {
      const checkedIn = await readFile(
        join(OUTPUT_ROOT, artifact.relativePath),
        "utf8",
      );
      expect(serializeDocument(artifact.value)).toBe(checkedIn);
    }
  });
});
