import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const INTERNAL_ROOTS = [
  "lib/card-types",
  "lib/card-runtime",
  "lib/card-validation",
] as const;
const PUBLIC_FACADES = new Set([
  "@/lib/card-types",
  "@/lib/card-runtime",
  "@/lib/card-validation",
]);

function collectTypeScriptFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return collectTypeScriptFiles(entryPath);
    }
    return entry.isFile() && entry.name.endsWith(".ts") ? [entryPath] : [];
  });
}

function resolveInternalImport(
  sourceFile: string,
  specifier: string,
): string | undefined {
  const unresolved = specifier.startsWith("@/")
    ? path.join(PROJECT_ROOT, specifier.slice(2))
    : specifier.startsWith(".")
      ? path.resolve(path.dirname(sourceFile), specifier)
      : undefined;
  if (!unresolved) {
    return undefined;
  }
  for (const candidate of [`${unresolved}.ts`, path.join(unresolved, "index.ts")]) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function internalGraph(): {
  graph: Map<string, string[]>;
  facadeImports: Array<{ file: string; specifier: string }>;
} {
  const files = INTERNAL_ROOTS.flatMap((directory) =>
    collectTypeScriptFiles(path.join(PROJECT_ROOT, directory)),
  );
  const fileSet = new Set(files);
  const graph = new Map<string, string[]>();
  const facadeImports: Array<{ file: string; specifier: string }> = [];
  const importPattern = /from\s+["']([^"']+)["']/g;

  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const dependencies: string[] = [];
    for (const match of source.matchAll(importPattern)) {
      const specifier = match[1];
      if (PUBLIC_FACADES.has(specifier)) {
        facadeImports.push({ file: path.relative(PROJECT_ROOT, file), specifier });
      }
      const dependency = resolveInternalImport(file, specifier);
      if (dependency && fileSet.has(dependency)) {
        dependencies.push(dependency);
      }
    }
    graph.set(file, dependencies);
  }
  return { graph, facadeImports };
}

function findCycle(graph: Map<string, string[]>): string[] | undefined {
  const visited = new Set<string>();
  const active = new Set<string>();
  const stack: string[] = [];

  const visit = (file: string): string[] | undefined => {
    if (active.has(file)) {
      return [...stack.slice(stack.indexOf(file)), file];
    }
    if (visited.has(file)) {
      return undefined;
    }
    visited.add(file);
    active.add(file);
    stack.push(file);
    for (const dependency of graph.get(file) ?? []) {
      const cycle = visit(dependency);
      if (cycle) {
        return cycle;
      }
    }
    stack.pop();
    active.delete(file);
    return undefined;
  };

  for (const file of graph.keys()) {
    const cycle = visit(file);
    if (cycle) {
      return cycle.map((entry) => path.relative(PROJECT_ROOT, entry));
    }
  }
  return undefined;
}

describe("card engine architecture", () => {
  it("keeps internal modules acyclic and independent from public facades", () => {
    const { graph, facadeImports } = internalGraph();
    expect(facadeImports).toEqual([]);
    expect(findCycle(graph)).toBeUndefined();
  });
});
