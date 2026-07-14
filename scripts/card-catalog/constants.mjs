import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const SRD_ROOT = join(ROOT, "content/daggerheart-srd/v1.0");
export const OUTPUT_ROOT = join(ROOT, "resources/cards");
export const SOURCE = "Daggerheart SRD 1.0";
export const SCHEMA_VERSION = 2;

export const DOMAIN_FILES = [
  "arcana",
  "blade",
  "bone",
  "codex",
  "grace",
  "midnight",
  "sage",
  "splendor",
  "valor",
];

export const CLASS_FILES = [
  "bard",
  "druid",
  "guardian",
  "ranger",
  "rogue",
  "seraph",
  "sorcerer",
  "warrior",
  "wizard",
];

