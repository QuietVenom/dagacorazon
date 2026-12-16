import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { DESK_MIN_WIDTH, DESKTOP_LAYOUT_QUERY, PHONE_LAYOUT_QUERY } from "@/lib/layout-frontier";

const root = process.cwd();

function sources(directory: string): string[] {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** A width that changes structure and is not the frontier. */
const STRAY_WIDTH = [
  // Tailwind's own breakpoints above the phone refinement, and their `max-` forms.
  /(?<![\w-])(?:max-)?(?:md|lg|xl|2xl):/,
  // A width written in a class: `min-[901px]:`, `max-[56rem]:`.
  /(?<![\w-])(?:min|max)-\[[\d.]+(?:px|rem|em)\]:/,
  // A width written in a script's media query.
  /\((?:min|max)-width:\s*[\d.]/,
  /\(width\s*[<>]=?\s*[\d.]/,
];

describe("the layout frontier", () => {
  it("is the same width for styles and for scripts", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    expect(css).toContain(`--breakpoint-desk: ${DESK_MIN_WIDTH};`);
    expect(DESKTOP_LAYOUT_QUERY).toBe(`(min-width: ${DESK_MIN_WIDTH})`);
    expect(PHONE_LAYOUT_QUERY).toBe(`(width < ${DESK_MIN_WIDTH})`);
  });

  it("is in rem, so it is sorted with Tailwind's own breakpoints", () => {
    expect(DESK_MIN_WIDTH).toMatch(/^[\d.]+rem$/);
    expect(Number.parseFloat(DESK_MIN_WIDTH) * 16).toBe(1366);
  });

  it("is the only width that changes a screen's structure", () => {
    const stray = [...sources("app"), ...sources("components"), ...sources("lib")]
      .filter((path) => path !== "lib/layout-frontier.ts")
      .filter((path) => {
        const text = readFileSync(join(root, path), "utf8");
        return STRAY_WIDTH.some((pattern) => pattern.test(text));
      })
      .map((path) => relative(root, join(root, path)))
      .sort();
    expect(stray).toEqual([]);
  });
});
