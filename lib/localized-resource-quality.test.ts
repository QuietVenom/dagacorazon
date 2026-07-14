import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { resourcesByType } from "@/lib/resources";

interface ForbiddenRule {
  pattern: string;
  reason: string;
  flags?: string;
  allow?: string[];
}

interface ForbiddenRenderings {
  resources: Record<"es" | "pt-br", ForbiddenRule[]>;
  ui: ForbiddenRule[];
}

const root = process.cwd();
const rules = JSON.parse(
  readFileSync(
    join(
      root,
      ".codex/skills/daggerheart-localization/references/forbidden-renderings.json",
    ),
    "utf8",
  ),
) as ForbiddenRenderings;

function filesUnder(directory: string, accept: (path: string) => boolean): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return filesUnder(path, accept);
    return accept(path) ? [path] : [];
  });
}

/** Every string value in a JSON document; keys and non-strings are skipped. */
function stringValues(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringValues);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(stringValues);
  }
  return [];
}

function violations(texts: string[], ruleSet: ForbiddenRule[]): string[] {
  const found: string[] = [];
  for (const rule of ruleSet) {
    const pattern = new RegExp(rule.pattern, rule.flags ?? "");
    const allowed = (rule.allow ?? []).map((source) => new RegExp(source));
    for (const text of texts) {
      if (!pattern.test(text)) continue;
      if (allowed.some((allow) => allow.test(text))) continue;
      found.push(`${rule.reason}: "${text.slice(0, 90)}"`);
    }
  }
  return found;
}

const languageOf = (path: string): "es" | "pt-br" | null => {
  if (/-pt-br[-.]|\/pt-br[/.]/.test(path)) return "pt-br";
  if (/-es[-.]|\/es[/.]/.test(path)) return "es";
  return null;
};

describe("localized resource quality", () => {
  const resourceFiles = filesUnder(join(root, "resources"), (path) =>
    path.endsWith(".json"),
  ).filter((path) => languageOf(path) !== null);

  it("finds localized resource files to check", () => {
    expect(resourceFiles.length).toBeGreaterThan(10);
  });

  it.each(resourceFiles.map((path) => [path.slice(root.length + 1), path]))(
    "%s has no forbidden renderings",
    (_label, path) => {
      const language = languageOf(path)!;
      const texts = stringValues(JSON.parse(readFileSync(path, "utf8")));
      expect(violations(texts, rules.resources[language])).toEqual([]);
    },
  );

  it("keeps superseded Hit Points terms out of UI copy", () => {
    const sources = ["components", "lib", "app"].flatMap((directory) =>
      filesUnder(join(root, directory), (path) =>
        /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path),
      ),
    );
    const found = sources.flatMap((path) =>
      violations(readFileSync(path, "utf8").split("\n"), rules.ui).map(
        (violation) => `${path.slice(root.length + 1)} — ${violation}`,
      ),
    );
    expect(found).toEqual([]);
  });

  it("keeps adversary attack range and type identical to English after localization", () => {
    const adversaries = resourcesByType("adversary");
    const byLanguage = (language: string) =>
      adversaries.filter((resource) => resource.language === language);
    const english = byLanguage("en");
    for (const language of ["es", "pt-br"]) {
      const localized = byLanguage(language);
      expect(localized).toHaveLength(english.length);
      const mismatches = localized.flatMap((resource, index) => {
        const source = english[index].data;
        return resource.data.attackType === source.attackType &&
          resource.data.attackRange === source.attackRange
          ? []
          : [`${language} #${index} ${resource.data.name}`];
      });
      expect(mismatches).toEqual([]);
    }
  });
});
