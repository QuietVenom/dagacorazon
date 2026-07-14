import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SRD_ROOT } from "./constants.mjs";
import { stripFrontmatter } from "./text.mjs";

export async function readSrd(path) {
  return stripFrontmatter(await readFile(join(SRD_ROOT, path), "utf8"));
}

