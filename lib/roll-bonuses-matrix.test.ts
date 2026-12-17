import { describe, expect, it } from "vitest";
import {
  deriveCardWeaponDamageBonuses,
  executeCardAction,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { cardStateKey } from "@/lib/card-runtime/contracts";
import { alwaysCard, character, domainCard } from "@/lib/card-runtime-test-helpers";
import type { PlayerCharacterSheet, PlayerStatModifier } from "@/lib/player-character";
import { createRangerCompanion, executeRangerCompanionAction } from "@/lib/ranger-companion";
import { ROLL_BONUS_STATS } from "@/lib/roll-bonuses";

/**
 * One character with a different bonus on each roll stat, and every producer
 * of a roll asserted: what a roll receives follows the kind it declares
 * (`unified-roll-bonuses`, the owner's table of 2026-12-16).
 */

const EVERY = 1; // actionRolls
const ATTACK = 2; // attackRolls
const SPELLCAST = 4; // spellcastRolls
const DAMAGE = 8; // damageRolls
const PHYSICAL = 16; // physicalDamageRolls

const modifiers: PlayerStatModifier[] = ROLL_BONUS_STATS.map((stat, index) => ({
  id: `matrix-${stat}`,
  stat,
  operation: "add",
  value: 2 ** index,
  active: true,
  source: { id: stat, type: "temporary", label: stat },
}));

const sheet: PlayerCharacterSheet = { ...character({ hope: 6, stress: 0 }), modifiers };
/** Spellcast trait: Instinct. */
const foundation = alwaysCard("subclass.druid.warden-of-renewal.foundation", "foundation");
const stats = resolvePlayerCharacterStatsWithCards(sheet, [foundation]);
const spellcastTrait = stats.instinct.value;

const roll = (
  definitionId: string,
  actionId: string,
  options: { featureId?: string; inputs?: Record<string, number>; extra?: CharacterCardInstance[]; card?: CharacterCardInstance } = {},
) => {
  const card =
    options.card ??
    (definitionId.startsWith("domain.")
      ? domainCard(definitionId, "loadout", "card")
      : alwaysCard(definitionId, "card"));
  return executeCardAction({
    character: sheet,
    cards: [card, foundation, ...(options.extra ?? [])],
    sourceInstanceId: card.id,
    featureId: options.featureId ?? "main",
    actionId,
    inputs: options.inputs,
  }).rollRequests[0];
};

describe("a Spellcast Roll receives by its declared kind", () => {
  it("Spellcast Roll (Attack): every roll, attack rolls, Spellcast Rolls", () => {
    const request = roll("domain.splendor.bolt-beacon", "spellcast-roll");
    expect(request).toMatchObject({ rollType: "spellcast", attack: true });
    expect(request.modifier).toBe(spellcastTrait + EVERY + ATTACK + SPELLCAST);
  });

  it("Spellcast Roll: every roll and Spellcast Rolls, and its Damage Roll still takes the damage bonus", () => {
    const cast = roll("domain.codex.book-of-grynn", "spellcast-roll", { featureId: "wall-of-flame" });
    expect(cast.attack).toBeUndefined();
    expect(cast.modifier).toBe(spellcastTrait + EVERY + SPELLCAST);
    const damage = roll("domain.codex.book-of-grynn", "damage-roll", { featureId: "wall-of-flame" });
    // 4d10+3 magic damage of its own.
    expect(damage).toMatchObject({ rollType: "damage", modifier: 3 + DAMAGE });
  });

  it("an attack with no Damage Roll of its own is still an attack", () => {
    const request = roll("domain.grace.encore", "spellcast-roll");
    expect(request.attack).toBe(true);
    expect(request.modifier).toBe(spellcastTrait + EVERY + ATTACK + SPELLCAST);
  });

  it("a feature with two Spellcast Rolls declares each", () => {
    expect(roll("domain.arcana.telekinesis", "move-object").modifier).toBe(
      spellcastTrait + EVERY + SPELLCAST,
    );
    expect(roll("domain.arcana.telekinesis", "throw-object")).toMatchObject({
      attack: true,
      modifier: spellcastTrait + EVERY + ATTACK + SPELLCAST,
    });
    expect(roll("domain.codex.book-of-ava", "spellcast-roll", { featureId: "ice-spike" }).attack).toBeUndefined();
    expect(roll("domain.codex.book-of-ava", "weapon-attack", { featureId: "ice-spike" }).attack).toBe(true);
  });
});

describe("a Feature Roll receives nothing", () => {
  it("dice added to another damage roll", () => {
    expect(roll("domain.midnight.chokehold", "extra-damage")).toMatchObject({
      rollType: "feature",
      modifier: 0,
    });
  });

  it("the damage of a creature the feature creates", () => {
    expect(
      roll("domain.codex.book-of-exota", "construct-damage", { featureId: "create-construct" }),
    ).toMatchObject({ rollType: "feature", modifier: 3 });
  });
});

describe("an Attack Roll of a card feature", () => {
  it("adds the trait the card states, every roll, and attack rolls", () => {
    expect(roll("domain.valor.ground-pound", "attack-roll")).toMatchObject({
      rollType: "attack",
      trait: "strength",
      modifier: stats.strength.value + EVERY + ATTACK,
    });
    expect(
      roll("ancestry.drakona", "attack-roll", { featureId: "elemental-breath" }),
    ).toMatchObject({ trait: "instinct", modifier: stats.instinct.value + EVERY + ATTACK });
    expect(
      roll("ancestry.ribbet", "attack-roll", { featureId: "long-tongue" }),
    ).toMatchObject({ trait: "finesse", modifier: stats.finesse.value + EVERY + ATTACK });
  });

  it("offers every trait when the card leaves it to the player, with none in the modifier", () => {
    const request = roll("transformation.vampire", "attack-roll", { featureId: "fangs" });
    expect(request.trait).toBeUndefined();
    expect(request.modifier).toBe(EVERY + ATTACK);
    expect(request.traitChoices?.map((choice) => choice.trait)).toEqual([
      "agility",
      "strength",
      "finesse",
      "instinct",
      "presence",
      "knowledge",
    ]);
  });

  it("its physical Damage Roll takes both damage bonuses", () => {
    expect(roll("domain.valor.ground-pound", "damage-roll").modifier).toBe(8 + DAMAGE + PHYSICAL);
  });
});

describe("the Ranger Companion gains what applies to its owner", () => {
  const companion = createRangerCompanion();
  const act = (action: "command" | "attack" | "attack-damage") =>
    executeRangerCompanionAction({
      action,
      character: sheet,
      companion,
      resolvedStats: stats,
      damageProficiencyBonus: 1,
    }).rollRequests[0];

  it("Command is a Spellcast Roll and Attack a Spellcast Roll (Attack)", () => {
    expect(act("command").modifier).toBe(spellcastTrait + EVERY + SPELLCAST);
    expect(act("attack").modifier).toBe(spellcastTrait + EVERY + ATTACK + SPELLCAST);
  });

  it("its damage is a Damage Roll of its type, with Proficiency for damage", () => {
    const damage = act("attack-damage");
    expect(damage).toMatchObject({ damageType: "physical", modifier: DAMAGE + PHYSICAL });
    expect(damage.dice).toHaveLength(stats.proficiency.value + 1);
  });
});

describe("a card's bonus to a weapon's damage", () => {
  const weapon = (range: string) => ({ equippedSlot: "primary" as const, range });
  const strong = { ...stats, strength: { ...stats.strength, value: 3 } };

  it("Body Basher adds Strength to a weapon whose own range is Melee", () => {
    const cards = [domainCard("domain.valor.body-basher", "loadout", "basher")];
    expect(
      deriveCardWeaponDamageBonuses(sheet, cards, weapon("Melee"), "Melee", strong),
    ).toEqual([expect.objectContaining({ value: 3 })]);
    expect(deriveCardWeaponDamageBonuses(sheet, cards, weapon("Far"), "Far", strong)).toEqual([]);
    // In the Vault it adds nothing.
    expect(
      deriveCardWeaponDamageBonuses(
        sheet,
        [domainCard("domain.valor.body-basher", "vault", "basher")],
        weapon("Melee"),
        "Melee",
        strong,
      ),
    ).toEqual([]);
  });

  it("Cruel Precision adds the higher of Finesse and Agility, and nothing at 0 or less", () => {
    const cards = [domainCard("domain.bone.cruel-precision", "loadout", "cruel")];
    const traits = (finesse: number, agility: number) => ({
      ...stats,
      finesse: { ...stats.finesse, value: finesse },
      agility: { ...stats.agility, value: agility },
    });
    expect(
      deriveCardWeaponDamageBonuses(sheet, cards, weapon("Far"), "Far", traits(1, 2)),
    ).toEqual([expect.objectContaining({ value: 2 })]);
    expect(
      deriveCardWeaponDamageBonuses(sheet, cards, weapon("Far"), "Far", traits(0, -1)),
    ).toEqual([]);
  });
});

describe("a bonus that lasts while a switch of its card is on", () => {
  const plain: PlayerCharacterSheet = { ...character({ hope: 6, stress: 0 }), modifiers: [] };
  const withState = (
    card: CharacterCardInstance,
    featureId: string,
    stateId: string,
    state: CharacterCardInstance["states"][string],
  ): CharacterCardInstance => ({
    ...card,
    states: { ...card.states, [cardStateKey(featureId, stateId)]: state },
  });

  it("Force of Nature adds 10 to every Damage Roll while transformed", () => {
    const force = domainCard("domain.sage.force-of-nature", "loadout", "force");
    expect(resolvePlayerCharacterStatsWithCards(plain, [force]).damageRolls.value).toBe(0);
    const on = withState(force, "main", "transformed", { kind: "toggle", value: true });
    expect(resolvePlayerCharacterStatsWithCards(plain, [on]).damageRolls.value).toBe(10);
  });

  it("Unstoppable adds its die's current value to every Damage Roll while on", () => {
    const guardian = alwaysCard("class.guardian", "guardian");
    const on = withState(
      withState(guardian, "unstoppable", "unstoppable", { kind: "mode", value: "active" }),
      "unstoppable",
      "unstoppable-die",
      { kind: "stepDie", face: 2 },
    );
    expect(resolvePlayerCharacterStatsWithCards(plain, [on]).damageRolls.value).toBe(2);
    // The player advances the die; the Sheet never does for a roll.
    const advanced = mutateCardState({
      character: plain,
      cards: [on],
      instanceId: "guardian",
      featureId: "unstoppable",
      stateId: "unstoppable-die",
      operation: "advance",
    });
    expect(resolvePlayerCharacterStatsWithCards(plain, advanced).damageRolls.value).toBe(3);
    const off = withState(on, "unstoppable", "unstoppable", { kind: "mode", value: "inactive" });
    expect(resolvePlayerCharacterStatsWithCards(plain, [off]).damageRolls.value).toBe(0);
  });

  it("Wild Surge marks its Stress and use, starts at 1, and adds its die to every Duality Roll", () => {
    const surge = domainCard("domain.sage.wild-surge", "loadout", "surge");
    const result = executeCardAction({
      character: plain,
      cards: [surge],
      sourceInstanceId: "surge",
      featureId: "main",
      actionId: "activate-wild-surge",
    });
    expect(result.character.marked.stress).toBe(1);
    expect(result.cards[0].states["main.wild-surge-use"]).toEqual({ kind: "usage", used: 1 });
    expect(result.cards[0].states["main.wild-surge-die"]).toMatchObject({ face: 1 });
    expect(
      resolvePlayerCharacterStatsWithCards(result.character, result.cards).actionRolls.value,
    ).toBe(1);

    // Advancing past 6 ends the mode and the bonus.
    let cards = result.cards;
    for (let step = 0; step < 5; step += 1) {
      cards = mutateCardState({
        character: result.character,
        cards,
        instanceId: "surge",
        featureId: "main",
        stateId: "wild-surge-die",
        operation: "advance",
      });
    }
    expect(resolvePlayerCharacterStatsWithCards(result.character, cards).actionRolls.value).toBe(6);
    cards = mutateCardState({
      character: result.character,
      cards,
      instanceId: "surge",
      featureId: "main",
      stateId: "wild-surge-die",
      operation: "advance",
    });
    expect(cards[0].states["main.surging"]).toMatchObject({ value: "inactive" });
    expect(resolvePlayerCharacterStatsWithCards(result.character, cards).actionRolls.value).toBe(0);
  });
});
