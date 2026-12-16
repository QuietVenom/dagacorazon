import { describe, expect, it } from "vitest";
import { findGuideSection, guideSection, translatedGuideSection } from "@/lib/card-guide-section";
import { RANGER_COMPANION_SOURCE_REF } from "@/lib/ranger-companion";

describe("guide sections", () => {
  const guide = "## A\n\none\n\n# B\n\ntwo\n\n## B1\n\nthree\n\n# C\n\nfour";

  it("takes a heading's text with its lower headings, up to the next of its level", () => {
    expect(guideSection(guide, "B")).toBe("two\n\n## B1\n\nthree");
    expect(guideSection(guide, "A")).toBe("one");
    expect(guideSection(guide, "C")).toBe("four");
    expect(guideSection(guide, "Missing")).toBeUndefined();
  });

  it("finds a translated section where its heading stands in the English guide", () => {
    const translated = "## Uno\n\nuno\n\n# Dos\n\ndos\n\n## Dos uno\n\ntres\n\n# Tres\n\ncuatro";
    expect(translatedGuideSection(guide, translated, "B")).toBe("dos\n\n## Dos uno\n\ntres");
    expect(translatedGuideSection(guide, translated, "Missing")).toBeUndefined();
    // Headings that do not line up give no section: the caller keeps the English one.
    expect(translatedGuideSection(guide, "# Dos\n\ndos", "B")).toBeUndefined();
    expect(translatedGuideSection(guide, translated.replace("## Dos uno", "# Dos uno"), "B")).toBeUndefined();
  });

  it("finds the Ranger Companion text of the SRD by its source heading", () => {
    const text = findGuideSection("en", RANGER_COMPANION_SOURCE_REF.heading);
    expect(text).toContain("Working with Your Companion");
    expect(text).toContain("Leveling Up Your Companion");
    expect(text).not.toMatch(/\]\(#/);
  });

  it("finds the same section in the guide of each language", () => {
    const english = findGuideSection("en", RANGER_COMPANION_SOURCE_REF.heading);
    const spanish = findGuideSection("es", RANGER_COMPANION_SOURCE_REF.heading);
    const portuguese = findGuideSection("pt-br", RANGER_COMPANION_SOURCE_REF.heading);
    expect(spanish).toContain("## Trabajar con tu compañero");
    expect(portuguese).toContain("## Trabalhar com o seu companheiro");
    for (const text of [spanish, portuguese]) {
      expect(text).not.toBe(english);
      // The section ends where the English one does: the guide's next part is not in it.
      expect(text?.split("\n").filter((line) => line.startsWith("## "))).toHaveLength(2);
    }
  });
});
