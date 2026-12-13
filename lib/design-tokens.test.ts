import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });

describe("design tokens", () => {
  // `haze` is 2.5–2.8:1 on the dark surfaces, under the 4.5:1 that text needs.
  // It stays for decorative marks and for disabled text, which is exempt.
  it("never colors readable text with haze", () => {
    const offenders = ["app", "components", "lib"].flatMap((dir) =>
      files(dir).filter((file) => /(?<!disabled:)text-haze\b/.test(readFileSync(file, "utf8"))),
    );
    expect(offenders).toEqual([]);
  });
});
