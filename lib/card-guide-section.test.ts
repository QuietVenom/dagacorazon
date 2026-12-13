import { describe, expect, it } from "vitest";
import { findGuideSection, guideSection } from "@/lib/card-guide-section";
import { RANGER_COMPANION_SOURCE_REF } from "@/lib/ranger-companion";

describe("guide sections", () => {
  const guide = "## A\n\none\n\n# B\n\ntwo\n\n## B1\n\nthree\n\n# C\n\nfour";

  it("takes a heading's text with its lower headings, up to the next of its level", () => {
    expect(guideSection(guide, "B")).toBe("two\n\n## B1\n\nthree");
    expect(guideSection(guide, "A")).toBe("one");
    expect(guideSection(guide, "C")).toBe("four");
    expect(guideSection(guide, "Missing")).toBeUndefined();
  });

  it("finds the Ranger Companion text of the SRD by its source heading", () => {
    const text = findGuideSection("en", RANGER_COMPANION_SOURCE_REF.heading);
    expect(text).toContain("Working with Your Companion");
    expect(text).toContain("Leveling Up Your Companion");
    expect(text).not.toMatch(/\]\(#/);
  });
});
