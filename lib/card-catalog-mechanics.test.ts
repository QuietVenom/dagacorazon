import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import { feature, state } from "@/lib/card-catalog-test-helpers";

describe("representative card mechanics", () => {
  it("explicitly curates all 24 official Class features", () => {
    const classFeatures = CARD_DEFINITIONS.filter(
      (card) => card.family === "class",
    ).flatMap((card) => card.features);
    expect(classFeatures).toHaveLength(24);
    for (const item of classFeatures) {
      expect(["structured", "partial", "manual"]).toContain(
        item.mechanicalCoverage,
      );
      if (item.mechanicalCoverage === "manual") {
        expect(item.manualReason).toBeTruthy();
      } else {
        expect(item.mechanics.length + item.states.length + item.actions.length).toBeGreaterThan(0);
      }
    }
  });

  it("models representative state, scaling, rolls, and movement for every Class", () => {
    expect(feature("class.bard", "rally")).toMatchObject({
      mechanicalCoverage: "partial",
      states: [expect.objectContaining({ id: "rally-use", kind: "usage", refresh: "session" })],
      mechanics: [expect.objectContaining({
        id: "rally-die",
        kind: "roll",
        rollType: "feature",
        dice: expect.objectContaining({ die: 6, upgrades: [{ level: 5, die: 8 }] }),
      })],
      // Rolling the die is free: the session use has its own check box.
      actions: [expect.not.objectContaining({ usageStateId: expect.anything() })],
    });
    expect(feature("class.druid", "wildtouch")).toMatchObject({
      mechanicalCoverage: "manual",
    });
    expect(feature("class.guardian", "unstoppable").states).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: "stepDie", die: 4 })]),
    );
    expect(feature("class.ranger", "rangers-focus").mechanics).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: "rollTransform", operation: "rerollDuality" })]),
    );
    expect(feature("class.rogue", "hope-rogues-dodge").mechanics).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: "statModifier", expires: "nextSuccessfulIncomingAttack" })]),
    );
    expect(feature("class.rogue", "sneak-attack")).toMatchObject({
      mechanicalCoverage: "manual",
      mechanics: [],
      actions: [],
    });
    expect(feature("class.seraph", "prayer-dice").states[0]).toMatchObject({ kind: "storedResults" });
    expect(feature("class.sorcerer", "channel-raw-power").mechanics).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: "selectedCardMove", destination: "vault" })]),
    );
    expect(feature("class.warrior", "hope-no-mercy").mechanics).toEqual(
      expect.arrayContaining([expect.objectContaining({
        stat: "attackRolls",
        value: expect.objectContaining({ value: 1 }),
      })]),
    );
    expect(feature("class.wizard", "strange-patterns").states[0]).toMatchObject({
      kind: "selectedValue",
      minimum: 1,
      maximum: 12,
    });
  });

  it("models Prayer Dice as stored rolled results with a session lifecycle", () => {
    const prayerDice = state("class.seraph", "prayer-dice", "prayer-dice");
    expect(prayerDice.kind).toBe("storedResults");
    if (prayerDice.kind !== "storedResults") return;
    expect(prayerDice.die).toBe(4);
    expect(prayerDice.capacity).toMatchObject({
      kind: "reference",
      source: "spellcastTrait",
    });
    expect(prayerDice.transitions?.map((transition) => transition.event)).toEqual(
      ["sessionStart", "sessionEnd"],
    );
  });

  it("models Restoration tokens and Unyielding Armor proficiency dice", () => {
    const restoration = state(
      "domain.splendor.restoration",
      "restoration-tokens",
    );
    expect(restoration.kind).toBe("tokens");
    if (restoration.kind === "tokens") {
      expect(restoration.maximum).toMatchObject({
        kind: "reference",
        source: "spellcastTrait",
      });
      expect(restoration.transitions?.[0]).toMatchObject({
        event: "longRest",
        operation: "set",
      });
    }

    const armorRoll = feature("domain.valor.unyielding-armor").mechanics[0];
    expect(armorRoll).toMatchObject({
      kind: "roll",
      rollType: "feature",
      dice: {
        count: { kind: "reference", source: "proficiency" },
        die: 6,
      },
    });
  });

  it("models exclusive modes and the nine Touched prerequisites", () => {
    const channeling = state(
      "subclass.druid.warden-of-the-elements.foundation",
      "channeling",
      "elemental-incarnation",
    );
    expect(channeling).toMatchObject({
      kind: "mode",
      options: ["none", "fire", "earth", "water", "air"],
      default: "none",
    });

    for (const domain of PLAYER_DOMAIN_KEYS) {
      const touched = feature(
        `domain.${domain.toLowerCase()}.${domain.toLowerCase()}-touched`,
      );
      expect(touched.activation).toEqual({
        kind: "loadoutDomainCount",
        domain,
        operator: "gte",
        value: 4,
      });
    }
  });

  it("models Codex-Touched as two atomic actions", () => {
    const touched = feature("domain.codex.codex-touched");
    expect(touched.mechanicalCoverage).toBe("structured");
    expect(touched.mechanics.map((mechanic) => mechanic.kind)).toEqual([
      "resource",
      "rollModifier",
      "cardSwap",
    ]);
    expect(touched.actions).toMatchObject([
      {
        id: "empower-spellcast",
        trigger: { kind: "roll", rollType: "spellcast" },
        steps: [
          { mechanicId: "empower-spellcast-stress", role: "cost" },
          { mechanicId: "empower-spellcast-bonus", role: "effect" },
        ],
      },
      {
        id: "free-recall",
        trigger: { kind: "manual" },
        usageStateId: "free-recall-use",
        selections: [{ id: "vault-card", family: "domain", zone: "vault" }],
      },
    ]);
  });

  it("classifies Touched coverage after passive modifier support", () => {
    expect(feature("domain.blade.blade-touched").mechanicalCoverage).toBe(
      "structured",
    );
    expect(feature("domain.codex.codex-touched").mechanicalCoverage).toBe(
      "structured",
    );
    for (const domain of [
      "arcana",
      "bone",
      "sage",
      "splendor",
      "valor",
    ]) {
      expect(
        feature(`domain.${domain}.${domain}-touched`).mechanicalCoverage,
      ).toBe("structured");
    }
    expect(feature("domain.grace.grace-touched").mechanicalCoverage).toBe(
      "partial",
    );
    expect(feature("domain.midnight.midnight-touched").mechanicalCoverage).toBe(
      "partial",
    );
  });

  it("models Touched triggers, alternatives, and typed result references", () => {
    expect(feature("domain.arcana.arcana-touched").actions[0].trigger).toEqual({
      kind: "dualityRoll",
      timing: "resolved",
    });
    // Sage-Touched prepares a Duality Roll at double the chosen trait.
    expect(feature("domain.sage.sage-touched").actions[0]).toMatchObject({
      trigger: { kind: "manual" },
      alternatives: [{ id: "agility" }, { id: "instinct" }],
      usageStateId: "double-trait-use",
    });
    expect(feature("domain.sage.sage-touched").mechanics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "double-agility",
          kind: "roll",
          rollType: "trait",
          trait: "agility",
          modifier: { kind: "reference", source: "trait", trait: "agility", multiplier: 2 },
        }),
      ]),
    );
    // Splendor-Touched's substitution is a use mark the player applies by hand.
    const splendor = feature("domain.splendor.splendor-touched");
    expect(splendor.actions[0]).toMatchObject({
      trigger: { kind: "manual" },
      steps: [],
      usageStateId: "damage-substitution-use",
    });
    expect(splendor.actions[0].alternatives).toBeUndefined();
    expect(splendor.mechanics.map((mechanic) => mechanic.kind)).toEqual(["statModifier"]);
    expect(feature("domain.midnight.midnight-touched")).toMatchObject({
      activation: { kind: "loadoutDomainCount", domain: "Midnight", value: 4 },
      // Once per rest at 0 Hope: an editable use and a confirmed Hope gain.
      states: [{ id: "zero-hope-use", kind: "usage", refresh: "rest" }],
      mechanics: [
        { kind: "resource", resource: "hope", operation: "gain" },
        { kind: "resource", resource: "stress", operation: "mark" },
      ],
      actions: [
        {
          id: "gain-hope-at-zero",
          trigger: { kind: "manual" },
          condition: { kind: "characterResource", resource: "hope", value: 0 },
          usageStateId: "zero-hope-use",
        },
        { id: "mark-stress", trigger: { kind: "manual" } },
      ],
    });
  });

  it("models Overwhelming Aura and shared token, counter, and step-die states", () => {
    const aura = feature("domain.splendor.overwhelming-aura");
    expect(aura.states[0]).toMatchObject({
      kind: "toggle",
      id: "aura-active",
    });
    expect(aura.mechanics.map((mechanic) => mechanic.kind)).toEqual([
      "roll",
      "resource",
      "state",
      "statModifier",
    ]);

    expect(
      state("domain.codex.sigil-of-retribution", "retribution-tokens"),
    ).toMatchObject({ kind: "tokens", maximum: { kind: "reference", source: "level" } });
    expect(
      state("domain.splendor.zone-of-protection", "protection-die"),
    ).toMatchObject({ kind: "stepDie", die: 6, initialFace: 1 });
    // A d6 the player advances; passing 6 ends the mode.
    expect(state("domain.sage.wild-surge", "wild-surge-die")).toMatchObject({
      kind: "stepDie",
      die: 6,
      initialFace: 1,
      overflow: { stateId: "surging", value: "inactive" },
    });
  });

  it("models Bare Bones with Strength and Tier-based thresholds", () => {
    const bareBones = feature("domain.valor.bare-bones");
    expect(bareBones.mechanicalCoverage).toBe("structured");
    expect(bareBones.mechanics).toHaveLength(3);
    expect(bareBones.mechanics[0]).toMatchObject({
      kind: "statModifier",
      stat: "armorScore",
      operation: "set",
      value: {
        kind: "sum",
        terms: [
          { kind: "constant", value: 3 },
          { kind: "reference", source: "trait", trait: "strength" },
        ],
      },
    });
    expect(bareBones.mechanics[1]).toMatchObject({
      stat: "majorThreshold",
      // Base thresholds: the Level is added, as to an armor's.
      value: {
        kind: "sum",
        terms: [
          { kind: "table", values: { "1": 9, "4": 15 } },
          { kind: "reference", source: "level" },
        ],
      },
    });
    expect(bareBones.mechanics[2]).toMatchObject({
      stat: "severeThreshold",
      value: {
        kind: "sum",
        terms: [
          { kind: "table", values: { "1": 19, "4": 38 } },
          { kind: "reference", source: "level" },
        ],
      },
    });
  });
});


