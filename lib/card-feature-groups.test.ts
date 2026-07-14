import { describe, expect, it } from "vitest";
import { getCard } from "@/lib/card-catalog";
import { classifyCard, classifyCardFeature } from "@/lib/card-feature-groups";

const feature = (id: string, featureId?: string) => {
  const card = getCard(id, "en")!;
  return featureId
    ? card.features.find((candidate) => candidate.id === featureId)!
    : card.features[0];
};

describe("card feature groups", () => {
  it("puts features with an action or a state first", () => {
    expect(classifyCardFeature({ actions: [{}] as never, states: [], mechanics: [] })).toBe("actionable");
    expect(classifyCardFeature({ actions: [], states: [{}] as never, mechanics: [] })).toBe("actionable");
    // Galapa's Retract has a player-owned mode.
    expect(classifyCardFeature(feature("ancestry.galapa", "retract"))).toBe("actionable");
  });

  it("treats modifier-only features as applied passives", () => {
    expect(classifyCardFeature({ actions: [], states: [], mechanics: [{}] as never })).toBe("passive");
  });

  it("treats text-only features as reminders", () => {
    expect(classifyCardFeature({ actions: [], states: [], mechanics: [] })).toBe("reminder");
    // Clank's Purposeful Design is intentionally manual text.
    expect(classifyCardFeature(feature("ancestry.clank", "purposeful-design"))).toBe("reminder");
  });

  it("classifies a card by its most useful feature", () => {
    const passive = { actions: [], states: [], mechanics: [{}] as never };
    const reminder = { actions: [], states: [], mechanics: [] };
    const actionable = { actions: [{}] as never, states: [], mechanics: [] };
    expect(classifyCard([passive, reminder])).toBe("reminder");
    expect(classifyCard([passive, actionable, reminder])).toBe("actionable");
    expect(classifyCard([passive])).toBe("passive");
    expect(classifyCard([])).toBe("reminder");
  });
});
