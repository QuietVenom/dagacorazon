import { describe, expect, it } from "vitest";
import {
  rangerCompanionErrorText,
  rangerCompanionGuidanceText,
} from "@/lib/card-ui";
import {
  RANGER_COMPANION_ERROR_CODES,
  RANGER_COMPANION_GUIDANCE,
} from "@/lib/ranger-companion";

describe("Ranger Companion messages", () => {
  it("never shows a raw error code to the player", () => {
    for (const code of RANGER_COMPANION_ERROR_CODES) {
      for (const language of ["en", "es", "pt"] as const) {
        const text = rangerCompanionErrorText(code, language);
        expect(text).not.toBe(code);
        expect(text).toMatch(/\s/);
      }
    }
  });

  it("shows every reminder in the interface language", () => {
    for (const guidance of Object.values(RANGER_COMPANION_GUIDANCE)) {
      expect(rangerCompanionGuidanceText(guidance, "en")).toBe(guidance);
      for (const language of ["es", "pt"] as const) {
        const text = rangerCompanionGuidanceText(guidance, language);
        expect(text).not.toBe(guidance);
        expect(text.length).toBeGreaterThan(20);
      }
    }
    // Text the interface does not know passes through unchanged.
    expect(rangerCompanionGuidanceText("Something new.", "es")).toBe(
      "Something new.",
    );
  });
});
