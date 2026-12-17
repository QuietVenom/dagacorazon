import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolvePlayerCharacterStats, type PlayerStatModifier } from "@/lib/player-character";
import {
  ROLL_BONUS_STATS,
  ROLL_EDGE_STATS,
  damageRollBonus,
  dualityRollBonus,
} from "@/lib/roll-bonuses";
import { character } from "@/lib/card-runtime-test-helpers";

const bonus = (stat: PlayerStatModifier["stat"], value: number): PlayerStatModifier => ({
  id: `test-${stat}`,
  stat,
  operation: "add",
  value,
  active: true,
  source: { id: stat, type: "temporary", label: stat },
});

/** +1, +2, +4, +8, +16: every sum names the stats it holds. */
const stats = resolvePlayerCharacterStats(
  character(),
  ROLL_BONUS_STATS.map((stat, index) => bonus(stat, 2 ** index)),
);

describe("what a roll receives, by its kind", () => {
  it("gives a Trait Roll the bonus to every roll only", () => {
    expect(dualityRollBonus(stats).total).toBe(1);
  });
  it("gives an Attack Roll the bonus to attack rolls too", () => {
    expect(dualityRollBonus(stats, { attack: true }).total).toBe(1 + 2);
  });
  it("gives a Spellcast Roll the bonus to Spellcast Rolls too", () => {
    expect(dualityRollBonus(stats, { spellcast: true }).total).toBe(1 + 4);
  });
  it("gives a Spellcast Roll (Attack) all three, each once", () => {
    const result = dualityRollBonus(stats, { attack: true, spellcast: true });
    expect(result.total).toBe(1 + 2 + 4);
    expect(result.parts.map((part) => part.stat)).toEqual([
      "actionRolls",
      "attackRolls",
      "spellcastRolls",
    ]);
  });
  it("gives a Damage Roll the damage bonus, and the physical one to physical damage", () => {
    expect(damageRollBonus(stats, "magic").total).toBe(8);
    expect(damageRollBonus(stats).total).toBe(8);
    expect(damageRollBonus(stats, "Physical").total).toBe(8 + 16);
  });
});

describe("one place reads the roll bonus stats", () => {
  // The projection declares them; this module reads them. Nothing else does.
  const allowed = new Set(["lib/roll-bonuses.ts", "lib/player-character-projection.ts"]);
  // The stats of advantage and disadvantage are read here too.
  const access = new RegExp(
    `\\.(${[...ROLL_BONUS_STATS, ...ROLL_EDGE_STATS].join("|")})\\b`,
  );
  const files = (directory: string): string[] =>
    readdirSync(directory).flatMap((entry) => {
      const full = path.join(directory, entry);
      if (statSync(full).isDirectory()) return files(full);
      return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
    });

  it("no other source file reads one by name", () => {
    const offenders = ["lib", "components", "app"]
      .flatMap(files)
      .filter((file) => !allowed.has(file))
      .filter((file) => access.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
