---
id: combat-and-attacking
title: "Combat, Attacking, Damage & Range"
type: rules
tags: [combat, evasion, hit-points, damage-thresholds, stress, attack-roll, damage, range, movement, cover]
source_pages: [20, 21]
related: ["[[flow-and-actions]]", "[[conditions-downtime-death]]", "[[armor]]", "[[weapons]]", "[[index]]"]
---

# Combat

Though Daggerheart relies on the same flow of collaborative storytelling in and out
of combat, physical conflicts rely more heavily on several key mechanics related to
attacking, maneuvering, and taking damage.

## Evasion

Evasion represents a character's ability to avoid attacks and other unwanted
effects. Any roll made against a PC has a Difficulty equal to the target's Evasion.
A PC's base Evasion is determined by their class, but can be modified by domain
cards, equipment, conditions, and other effects.

> **Note:** Attacks rolled against adversaries use the target's Difficulty instead
> of Evasion.

## Hit Points & Damage Thresholds

Hit Points (HP) represent a character's ability to withstand physical injury. When a
character takes damage, they mark 1 to 3 HP, based on their damage thresholds:

- If the final damage is at or above the character's Severe damage threshold, they
  mark 3 HP.
- If the final damage is at or above the character's Major damage threshold but
  below their Severe damage threshold, they mark 2 HP.
- If the final damage is below the character's Major damage threshold, they mark 1
  HP.
- If incoming damage is ever reduced to 0 or less, no HP is marked.

You'll be able to increase the number of Hit Point slots you have available as you
level up, to a maximum of 12.

A PC's damage thresholds are calculated by adding their level to the listed damage
thresholds of their equipped armor. A PC's starting HP is based on their class, but
they can gain additional Hit Points through advancements, features, and other
effects.

An adversary's Damage Thresholds and HP are listed in their stat blocks.

When a character marks their last Hit Point, they fall. If a PC falls, they make a
death move.

Characters can clear Hit Points by taking downtime moves (see [[conditions-downtime-death#Downtime|Downtime]])
or by activating relevant special abilities or effects.

> **Optional Rule: Massive Damage.** If a character ever takes damage equal to twice
> their Severe threshold, they mark 4 HP instead of 3.

## Stress

Stress represents how much mental, physical, and emotional strain a character can
endure. All classes start with 6 Stress slots. You'll be able to increase the number
of Stress slots you have available as you level up, to a maximum of 12. Some special
abilities or effects require the character activating them to mark Stress, and the GM
can require a PC to mark Stress as a GM move or to represent the cost, complication,
or consequence of an action roll.

When a character marks their last Stress, they become Vulnerable (see
[[conditions-downtime-death#Conditions|Conditions]]) until they clear at least 1
Stress.

When a character must mark 1 or more Stress but can't, they mark 1 HP instead. A
character can't use a move that requires them to mark Stress if all of their Stress
is marked.

PCs can clear Stress by making downtime moves (see
[[conditions-downtime-death#Downtime|Downtime]]). A PC's maximum Stress is determined
by their class, but they can increase it through advancements, abilities, and other
effects.

# Attacking

## Attack Rolls

An attack roll is an action roll intended to inflict harm. The trait that applies to
an attack roll is specified by the weapon or spell being used. Unarmed attack rolls
use either Strength or Finesse (GM's choice). An attack roll's Difficulty, unless
otherwise noted, is equal to the Difficulty score of its target.

## Damage Rolls

On a successful attack, roll damage. Damage is calculated from the damage roll listed
in the attack's description with the format "xdy+[modifier]" (e.g., for a spell that
inflicts "1d8+2" damage, you roll an eight-sided die and add 2 to the result; the
damage dealt is equal to the total).

Any time an effect says to deal damage using your Spellcast trait, you roll a number
of dice equal to your Spellcast trait.

> **Note:** If your Spellcast trait is +0 or lower, you don't roll anything.

For weapons, the number of damage dice you roll is equal to your Proficiency. Note
that your Proficiency multiplies the number of dice you roll, but doesn't affect the
modifier. For example, a PC with Proficiency 2 and wielding a weapon with a damage
rating of "d8+2" deals damage equal to "2d8+2" on a successful attack.

Successful unarmed attacks inflict [Proficiency]d4 damage.

## Critical Damage

When you get a critical success (i.e., you roll matching values on your Duality Dice)
on an attack roll, you deal extra damage. Make the damage roll as usual, but add the
maximum possible result of the damage dice to the final total. For instance, if an
attack would normally deal 2d8+1 damage, a critical success would deal 2d8+1+16.

## Damage Types

There are two damage types: physical damage (phy) and magic damage (mag). Unless
stated otherwise, mundane weapons and unarmed attacks deal physical damage, and
spells deal magic damage.

### Resistance, Immunity, and Direct Damage

If a target has **resistance** to a damage type, then they reduce incoming damage of
that type by half before comparing it to their Hit Point Thresholds. If the target
has additional ways of reducing incoming damage, such as marking Armor Slots, they
apply the resistance effect first. The effects of multiple resistances to the same
damage type do not stack.

If a target has **immunity** to a damage type, they ignore incoming damage of that
type.

If an attack deals both physical and magic damage, a character can only benefit from
resistance or immunity if they are resistant or immune to both damage types.

**Direct damage** is damage that can't be reduced by marking Armor Slots.

### Multi-Target Attack Rolls

If a spell or ability allows you to target multiple adversaries, make one attack roll
and one damage roll, then apply the results to each target individually.

### Multiple Damage Sources

Damage dealt simultaneously from multiple sources is always totaled before it's
compared to its target's damage thresholds.

> *For example, if a PC with orc ancestry makes a successful attack against a target
> in Melee range and decides to spend a Hope to use their "Tusks" feature (which
> gives them an extra 1d6 damage on a damage roll), they would roll their normal
> weapon damage and add a d6 to the result, then deal that total damage to the
> adversary.*

# Maps, Range, and Movement

You can play Daggerheart using "theater of the mind" or maps and miniatures. The
conversions below from abstract ranges to physical measurements assume 1 inch of map
represents about 5 feet of fictional space.

Daggerheart uses the following ranges to translate fictional positioning into
relative distance for the purposes of targeting, movement, and other game mechanics:

- **Melee:** Close enough to touch, up to a few feet away.
- **Very Close:** Close enough to see fine details, about 5–10 feet away. While in
  danger, a character can move, as part of their action, from Very Close range into
  Melee range. On a map: anything within the shortest length of a game card (2–3
  inches).
- **Close:** Close enough to see prominent details, about 10–30 feet away. While in
  danger, a character can move, as part of their action, from Close range into Melee
  range. On a map: anything within the length of a pencil (5–6 inches).
- **Far:** Close enough to see very little detail, about 30–100 feet away. While in
  danger, a character must make an Agility Roll to safely move from Far range into
  Melee range. On a map: anything within the length of the long edge of a piece of
  copy paper (11–12 inches).
- **Very Far:** Too far to make out any details, about 100–300 feet away. While in
  danger, a character must make an Agility Roll to safely move from Very Far range
  into Melee range. On a map: anything beyond Far range, but still within the bounds
  of the conflict or scene.
- **Out of Range:** Anything beyond a character's Very Far range is Out of Range and
  usually can't be targeted.

Range is measured from the source of an effect, such as the attacker or spellcaster,
to the target or object of an effect.

A weapon, spell, ability, item, or other effect's stated range is a maximum range;
unless otherwise noted, it can be used at closer distances.

> **Optional Rule: Defined Ranges.** If your table would rather operate with more
> precise range rules, you can use a 1-inch grid battle map during combat. If you do,
> use the following guidelines for play:
> - Melee: 1 square
> - Very Close: 3 squares
> - Close: 6 squares
> - Far: 12 squares
> - Very Far: 13+ squares
> - Out of Range: Off the battlemap

## Movement Under Pressure

When you're under pressure or in danger and make an action roll, you can move to a
location within Close range as part of that action. If you're not already making an
action roll, or if you want to move farther than your Close range, you need to
succeed on an Agility Roll to safely reposition yourself.

An adversary can move within Close range for free as part of an action, or within
Very Far range as a separate action.

## Area of Effect

Unless stated otherwise, all the targets of a group effect must be within Very Close
range of a single origin point within your effect's range.

## Line of Sight & Cover

Unless stated otherwise, a ranged attacker must have line of sight to their intended
target to make an attack roll. If a partial obstruction lies between the attacker and
target, the target has cover. Attacks made through cover are rolled with
disadvantage. If the obstruction is total, there is no line of sight.
