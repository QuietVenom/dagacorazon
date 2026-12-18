/**
 * A damage as the Sheet writes it: the weapon's dice at a Proficiency, with
 * one flat modifier.
 */
export function damageRoll(
  proficiency: number,
  damage: string,
  bonus = 0,
): string {
  const base = /^\d+d/i.test(damage)
    ? damage.replace(/^\d+d/i, `${proficiency}d`)
    : /^d/i.test(damage)
      ? `${proficiency}${damage}`
      : damage;
  if (bonus === 0) return base;
  // One flat modifier: a bonus joins the weapon's own ("d10+3" and +10 read
  // "+13", not "+3+10").
  const flat = /^(.*?)([+-]\d+)$/.exec(base);
  const dice = flat ? flat[1] : base;
  const total = (flat ? Number(flat[2]) : 0) + bonus;
  return total === 0 ? dice : `${dice}${total > 0 ? "+" : ""}${total}`;
}
