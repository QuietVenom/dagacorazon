import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import {
  APPLE_ICON,
  APP_ICONS,
  BRAND_COLORS,
  appIconPath,
  FAVICON_PATH,
  markGeometry,
  markReach,
} from "@/lib/brand-mark";

const sourceFiles = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|svg)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });

describe("brand mark", () => {
  it("ends the blade on the same point at every stroke weight", () => {
    for (const weight of [4, 5, 7]) {
      const [, vertexY] = /L50 ([\d.]+)/.exec(markGeometry(weight).blade) ?? [];
      const mitre = weight / 2 / (8 / (Number(vertexY) - 40));
      expect(Number(vertexY) + mitre).toBeCloseTo(94, 1);
    }
  });

  it("keeps the mark of the maskable icon inside the safe zone", () => {
    // The central circle every launcher shape keeps: 80 percent across.
    expect(markReach("maskable")).toBeLessThanOrEqual(0.4);
  });

  it("uses the colours the stylesheet names", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(`--color-abyss: ${BRAND_COLORS.abyss};`);
    expect(css).toContain(`--color-gold: ${BRAND_COLORS.gold};`);
  });

  it("is drawn from one geometry: no other file holds the dagger's shape", () => {
    const geometry = markGeometry(5);
    const copies = ["app", "components", "lib", "public"]
      .flatMap(sourceFiles)
      .filter((path) => path !== join("lib", "brand-mark.ts"))
      .filter((path) => {
        const text = readFileSync(path, "utf8");
        return (
          text.includes("markGeometry =") ||
          text.includes(geometry.leftWing) ||
          /A18\.\d+ 18\.\d+ 0 0 [01]/.test(text)
        );
      });
    expect(copies).toEqual([]);
  });
});

describe("favicon", () => {
  it("is the tab icon, with no file of its own", async () => {
    const { default: config } = await import("@/next.config");
    expect(await config.rewrites?.()).toEqual({
      beforeFiles: [{ source: FAVICON_PATH, destination: appIconPath("tab") }],
    });
    expect(existsSync(join("app", "favicon.ico"))).toBe(false);
  });
});

describe("web app manifest", () => {
  const document = manifest();

  it("installs the whole site as a standalone app that opens on the home page", () => {
    expect(document).toMatchObject({
      id: "/",
      name: "Dagacorazón",
      scope: "/",
      start_url: "/",
      display: "standalone",
      background_color: BRAND_COLORS.abyss,
      theme_color: BRAND_COLORS.abyss,
    });
  });

  it("publishes the 192 and 512 icons and a maskable one", () => {
    expect(document.icons).toEqual([
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });

  it("declares every icon once, with the Apple icon at 180 pixels", () => {
    expect(new Set(APP_ICONS.map(({ id }) => id)).size).toBe(APP_ICONS.length);
    expect(appIconPath("tab")).toBe("/icon/tab");
    expect(APPLE_ICON.size).toBe(180);
  });
});
