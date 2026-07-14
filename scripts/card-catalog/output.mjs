import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { OUTPUT_ROOT, ROOT } from "./constants.mjs";
import { serializeDocument } from "./serializer.mjs";

export async function checkArtifact(path, serialized) {
  let current = "";
  try {
    current = await readFile(path, "utf8");
  } catch {
    throw new Error(
      `Missing generated card catalog file: ${relative(ROOT, path)}`,
    );
  }
  if (current !== serialized) {
    throw new Error(
      `Stale generated card catalog file: ${relative(ROOT, path)}`,
    );
  }
}

export async function writeArtifact(path, serialized) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, serialized);
}

export async function publishArtifacts(
  artifacts,
  { check = false, outputRoot = OUTPUT_ROOT } = {},
) {
  for (const artifact of artifacts) {
    const path = join(outputRoot, artifact.relativePath);
    const serialized = serializeDocument(artifact.value);
    if (check) {
      await checkArtifact(path, serialized);
    } else {
      await writeArtifact(path, serialized);
    }
  }
}
