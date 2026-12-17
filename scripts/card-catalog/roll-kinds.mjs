/**
 * The Spellcast Rolls that are a Spellcast Roll (Attack): by the official
 * text, the roll itself can damage a target ("A Spellcast Roll that can
 * damage a target is also considered an attack roll"). Reviewed by the owner
 * on 2026-12-16. Every other Spellcast Roll is declared `attack: false`; a
 * roll that only forces Stress, a condition, or death is not an attack.
 *
 * Keys are `cardId#featureId#mechanicId`.
 */
export const SPELLCAST_ATTACK_ROLLS = new Set([
  "domain.arcana.unleash-chaos#main#spellcast-roll",
  "domain.arcana.cinder-grasp#main#spellcast-roll",
  "domain.arcana.preservation-blast#main#spellcast-roll",
  "domain.arcana.chain-lightning#main#spellcast-roll",
  "domain.arcana.telekinesis#main#throw-spellcast-roll",
  "domain.arcana.earthquake#main#spellcast-roll",
  "domain.arcana.falling-sky#main#spellcast-roll",
  "domain.codex.book-of-ava#power-push#spellcast-roll",
  "domain.codex.book-of-ava#ice-spike#weapon-spellcast-roll",
  "domain.codex.book-of-tyfar#wild-flame#spellcast-roll",
  "domain.codex.book-of-norai#fireball#spellcast-roll",
  "domain.grace.encore#main#spellcast-roll",
  "domain.midnight.rain-of-blades#main#spellcast-roll",
  "domain.midnight.midnight-spirit#main#spellcast-roll",
  "domain.sage.vicious-entangle#main#spellcast-roll",
  "domain.sage.conjure-swarm#main#spellcast-roll",
  "domain.sage.corrosive-projectile#main#spellcast-roll",
  "domain.sage.towering-stalk#main#spellcast-roll",
  "domain.sage.tempest#main#spellcast-roll",
  "domain.splendor.bolt-beacon#main#spellcast-roll",
  "domain.splendor.stunning-sunlight#main#spellcast-roll",
]);

/** Declares the kind on every Spellcast Roll; fails on a key no roll has. */
export function applySpellcastRollKinds(groups) {
  const found = new Set();
  for (const group of groups) {
    for (const card of group.definitions) {
      for (const feature of card.features) {
        feature.mechanics = (feature.mechanics ?? []).map((mechanic) => {
          if (mechanic.kind !== "roll" || mechanic.rollType !== "spellcast") return mechanic;
          const key = `${card.id}#${feature.id}#${mechanic.id}`;
          const attack = SPELLCAST_ATTACK_ROLLS.has(key);
          if (attack) found.add(key);
          const { id, kind, rollType, trait, ...rest } = mechanic;
          return { id, kind, rollType, trait, attack, ...rest };
        });
      }
    }
  }
  const missing = [...SPELLCAST_ATTACK_ROLLS].filter((key) => !found.has(key));
  if (missing.length > 0) {
    throw new Error(`Spellcast Roll (Attack) declared for a roll that does not exist: ${missing.join(", ")}`);
  }
}
