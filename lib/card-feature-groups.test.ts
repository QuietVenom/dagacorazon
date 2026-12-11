import { describe, expect, it } from "vitest";
import { orderFeatureCards } from "@/lib/card-feature-groups";
import type { CardFamily } from "@/lib/card-types";

const order = (cards: readonly (readonly [string, CardFamily])[]) =>
  orderFeatureCards(cards, ([, family]) => family).map(([id]) => id);

describe("always-active card order", () => {
  it("reads Ancestry, Community, Class, then Subclass cards as obtained", () => {
    expect(
      order([
        ["class.bard", "class"],
        ["bard.foundation", "subclass"],
        ["ancestry.human", "ancestry"],
        ["community.loreborne", "community"],
        ["bard.specialization", "subclass"],
        ["bard.mastery", "subclass"],
      ]),
    ).toEqual([
      "ancestry.human",
      "community.loreborne",
      "class.bard",
      "bard.foundation",
      "bard.specialization",
      "bard.mastery",
    ]);
  });

  it("keeps a multiclass card after the cards the character already had", () => {
    expect(
      order([
        ["class.guardian", "class"],
        ["guardian.foundation", "subclass"],
        ["ancestry.human", "ancestry"],
        ["community.loreborne", "community"],
        ["class.bard", "class"],
        ["bard.foundation", "subclass"],
        ["guardian.specialization", "subclass"],
      ]),
    ).toEqual([
      "ancestry.human",
      "community.loreborne",
      "class.guardian",
      "class.bard",
      "guardian.foundation",
      "bard.foundation",
      "guardian.specialization",
    ]);
  });

  it("puts any other family after the Subclass cards, in arrival order", () => {
    expect(
      order([
        ["domain.always-active", "domain"],
        ["transformation.vampire", "transformation"],
        ["bard.foundation", "subclass"],
        ["ancestry.human", "ancestry"],
      ]),
    ).toEqual([
      "ancestry.human",
      "bard.foundation",
      "domain.always-active",
      "transformation.vampire",
    ]);
  });
});
