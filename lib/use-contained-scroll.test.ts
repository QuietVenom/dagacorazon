// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { canScrollWithin } from "@/lib/use-contained-scroll";

/** A box with the given scroll geometry; jsdom lays nothing out. */
function box(
  overflowY: string,
  size: { scrollHeight?: number; clientHeight?: number; scrollTop?: number; scrollWidth?: number; clientWidth?: number; scrollLeft?: number; overflowX?: string } = {},
): HTMLElement {
  const node = document.createElement("div");
  node.style.overflowY = overflowY;
  node.style.overflowX = size.overflowX ?? "visible";
  for (const key of ["scrollHeight", "clientHeight", "scrollWidth", "clientWidth"] as const) {
    Object.defineProperty(node, key, { value: size[key] ?? 0, configurable: true });
  }
  node.scrollTop = 0;
  Object.defineProperty(node, "scrollTop", { value: size.scrollTop ?? 0, configurable: true });
  Object.defineProperty(node, "scrollLeft", { value: size.scrollLeft ?? 0, configurable: true });
  return node;
}

function tree(...nodes: HTMLElement[]): HTMLElement[] {
  nodes.reduce((parent, child) => (parent.append(child), child));
  document.body.append(nodes[0]);
  return nodes;
}

describe("canScrollWithin", () => {
  it("lets a list scroll until it reaches an end", () => {
    const [root, list, row] = tree(box("visible"), box("auto", { scrollHeight: 500, clientHeight: 200, scrollTop: 100 }), box("visible"));
    expect(canScrollWithin(root, row, 0, 30)).toBe(true);
    expect(canScrollWithin(root, row, 0, -30)).toBe(true);
    Object.defineProperty(list, "scrollTop", { value: 300 });
    expect(canScrollWithin(root, row, 0, 30)).toBe(false);
    Object.defineProperty(list, "scrollTop", { value: 0 });
    expect(canScrollWithin(root, row, 0, -30)).toBe(false);
  });

  it("has nothing to scroll on content that fits, a title bar, or the dimmed area", () => {
    const [root, body, row] = tree(box("visible"), box("auto", { scrollHeight: 200, clientHeight: 200 }), box("visible"));
    expect(canScrollWithin(root, row, 0, 30)).toBe(false);
    expect(canScrollWithin(root, body, 0, -30)).toBe(false);
    expect(canScrollWithin(root, root, 0, 30)).toBe(false);
  });

  it("hands a list at its end over to the module that holds it", () => {
    const [root, , , row] = tree(
      box("visible"),
      box("auto", { scrollHeight: 900, clientHeight: 400, scrollTop: 100 }),
      box("auto", { scrollHeight: 300, clientHeight: 100, scrollTop: 200 }),
      box("visible"),
    );
    expect(canScrollWithin(root, row, 0, 30)).toBe(true);
  });

  it("never looks past the window for something to scroll", () => {
    const [, root, row] = tree(box("auto", { scrollHeight: 2000, clientHeight: 600, scrollTop: 300 }), box("visible"), box("visible"));
    expect(canScrollWithin(root, row, 0, 30)).toBe(false);
  });

  it("reads a sideways drag against sideways scrollers only", () => {
    const [root, , card] = tree(
      box("auto", { scrollHeight: 900, clientHeight: 400, scrollTop: 100 }),
      box("visible", { overflowX: "auto", scrollWidth: 800, clientWidth: 300, scrollLeft: 0 }),
      box("visible"),
    );
    expect(canScrollWithin(root, card, 40, 5)).toBe(true);
    expect(canScrollWithin(root, card, -40, 5)).toBe(false);
  });
});
