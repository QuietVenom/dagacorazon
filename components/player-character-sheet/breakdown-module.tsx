"use client";

import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { t, type Language } from "@/lib/i18n-core";
import { parseDamageExpression } from "@/lib/dice";
import {
  resolveWeaponAttack,
  type PlayerBaseStatPart,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type PlayerStatKey,
  type ResolvedPlayerStat,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import {
  deriveActiveCardDamageProficiencyModifiers,
  resolveWeaponAttackWithCards,
  type CharacterCardInstance,
  type getActiveBeastform,
} from "@/lib/card-runtime";
import {
  ROLL_BONUS_STATS,
  damageRollBonus,
  dualityRollBonus,
  type RollBonus,
} from "@/lib/roll-bonuses";
import { SCAR_LIMIT, clampScars } from "@/lib/player-scars";
import { FloatingModule } from "@/components/ui/floating-module";
import { PillGroup, VitalRow } from "@/components/ui/primitives";
import { BreakdownContext } from "@/components/player-character-sheet/breakdown-context";
import {
  copy,
  damageTypeCopy,
  traitKeys,
} from "@/components/player-character-sheet/copy";
import {
  damageRoll,
  signed,
  sourceName,
  sourceShortName,
  statLabel,
  weaponDamageBonus,
} from "@/components/player-character-sheet/presentation";
import { UNARMED_ATTACK } from "@/lib/sheet-rolls";
import { stateControlClass } from "@/components/player-character-sheet/state-module";

/** One number of the Sheet with what it is made of. */
export interface BreakdownRow {
  key: string;
  label: string;
  total: string;
  parts: Array<{ label: string; value: string }>;
  /** The row also holds the player's scars, which lower this number. */
  scars?: boolean;
}

export interface BreakdownGroup {
  key: string;
  title: string;
  rows: BreakdownRow[];
}

type BasePart = { label: string; value: number };

function statRow(
  stat: ResolvedPlayerStat,
  label: string,
  language: Language,
  format: (value: number) => string = String,
  /** What the base is made of; used only when it adds up to the base. */
  baseParts: readonly BasePart[] = [],
): BreakdownRow {
  if (!stat.available) {
    return { key: stat.key, label, total: "—", parts: [] };
  }
  const detailed =
    baseParts.length > 0 &&
    baseParts.reduce((sum, part) => sum + part.value, 0) === stat.base;
  // A source that sets the value replaces the base and everything before
  // it, so the row starts there: listing what it replaced would not add up.
  const lastSet = stat.applied.findLastIndex(
    (modifier) => modifier.operation === "set",
  );
  const applied = stat.applied.slice(Math.max(lastSet, 0));
  return {
    key: stat.key,
    label,
    total: format(stat.value),
    parts: [
      ...(lastSet >= 0
        ? []
        : detailed
          ? baseParts.map((part, index) => ({
              label: part.label,
              value: index === 0 ? format(part.value) : signed(part.value),
            }))
          : [{ label: t(copy.baseValue, language), value: format(stat.base) }]),
      ...applied.map((modifier) => ({
        label: sourceName(modifier.source, language),
        value:
          modifier.operation === "set"
            ? format(modifier.value)
            : signed(modifier.value),
      })),
    ],
  };
}

function parseThresholds(value: string | undefined): [number, number] | null {
  const parts = value?.split("/").map((part) => Number(part.trim()));
  return parts?.length === 2 && parts.every(Number.isFinite)
    ? [parts[0], parts[1]]
    : null;
}

/** The modifiers of a stat as parts, without its base (for a summed row). */
/**
 * Every derived number the Sheet shows, with its base and each source. Pure:
 * it reads the resolved stats and never changes the character.
 */
export function buildBreakdown({
  language,
  character,
  cards,
  stats,
  activeWeapons,
  activeBeastform,
}: {
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  stats: ResolvedPlayerStats;
  activeWeapons: readonly PlayerEquipmentItem[];
  activeBeastform: ReturnType<typeof getActiveBeastform>;
}): BreakdownGroup[] {
  const partLabel = (part: PlayerBaseStatPart) =>
    part.kind === "level"
      ? t(copy.breakdownLevel, language).replace("{level}", String(part.level))
      : part.kind === "class"
        ? character.className || t(copy.breakdownClass, language)
        : part.kind === "creation"
          ? t(copy.breakdownCreation, language)
          : part.kind === "scars"
            ? t(copy.scars, language)
            : t(copy.breakdownStart, language);
  // Armor base values follow the armor in the armor slot.
  const armor = character.equipment.find((item) => item.equippedSlot === "armor");
  const armorThresholds = parseThresholds(armor?.baseThresholds);
  const level = stats.level.value;
  const levelPart = { label: t(copy.breakdownLevelValue, language), value: level };
  const armorParts: Partial<Record<PlayerStatKey, BasePart[]>> = armor
    ? {
        armorScore: [{ label: armor.name, value: armor.baseScore ?? 0 }],
        armorSlots: [{ label: armor.name, value: armor.baseScore ?? 0 }],
        ...(armorThresholds
          ? {
              majorThreshold: [
                { label: armor.name, value: armorThresholds[0] },
                levelPart,
              ],
              severeThreshold: [
                { label: armor.name, value: armorThresholds[1] },
                levelPart,
              ],
            }
          : {}),
      }
    : {
        armorScore: [{ label: t(copy.breakdownUnarmored, language), value: 0 }],
        armorSlots: [{ label: t(copy.breakdownUnarmored, language), value: 0 }],
        majorThreshold: [levelPart],
        severeThreshold: [
          { label: t(copy.breakdownLevelTwice, language), value: level * 2 },
        ],
      };
  const baseParts = (key: PlayerStatKey): BasePart[] =>
    armorParts[key] ??
    (character.baseStatParts?.[key] ?? []).map((part) => ({
      label: partLabel(part),
      value: part.value,
    }));
  const row = (
    key: PlayerStatKey,
    label = statLabel(key, language),
    format?: (value: number) => string,
  ) => statRow(stats[key], label, language, format, baseParts(key));
  const named = (entry: { en: string; es: string; pt: string }, name: string) =>
    t(entry, language).replace("{name}", name);
  const typeLabel = (type: string) =>
    type in damageTypeCopy
      ? t(damageTypeCopy[type as keyof typeof damageTypeCopy], language)
      : type;

  const bonusParts = (bonus: RollBonus) =>
    bonus.parts.map((part) => ({
      label: sourceName(part.source, language),
      value: signed(part.value),
    }));

  const damageRow = (
    key: string,
    name: string,
    damage: string,
    damageType: string,
    weapon?: PlayerEquipmentItem,
    range?: string,
  ): BreakdownRow | null => {
    if (!stats.proficiency.available) return null;
    const equipment = weapon
      ? weaponDamageBonus({ character, cards, weapon, stats, range, language })
      : { bonus: 0, sources: [] };
    const rollBonus = damageRollBonus(stats, damageType);
    const bonus = rollBonus.total + equipment.bonus;
    const flat = parseDamageExpression(damage)?.modifier ?? 0;
    const proficiencyBonuses =
      cards.length > 0
        ? deriveActiveCardDamageProficiencyModifiers(character, cards)
        : [];
    const proficiency =
      stats.proficiency.value +
      proficiencyBonuses.reduce((sum, entry) => sum + entry.value, 0);
    return {
      key,
      label: `${named(copy.damageRollLabel, name)} (${typeLabel(damageType)})`,
      total: damageRoll(proficiency, damage, bonus),
      parts: [
        {
          label: t(copy.breakdownDice, language),
          value: damageRoll(proficiency, damage.replace(/[+-]\d+$/, "")),
        },
        ...proficiencyBonuses.map((entry) => ({
          label: `${t(copy.proficiency, language)} · ${sourceShortName(
            { ...entry.source, label: "" },
            language,
          )}`,
          value: signed(entry.value),
        })),
        ...(flat !== 0 ? [{ label: name, value: signed(flat) }] : []),
        ...bonusParts(rollBonus),
        ...equipment.sources.map((source) => ({
          label: source.name,
          value: signed(source.value),
        })),
      ],
    };
  };

  const attackRows: BreakdownRow[] = [];
  if (activeBeastform) {
    const trait = activeBeastform.attack.trait;
    if (stats[trait].available) {
      const bonus = dualityRollBonus(stats, { attack: true });
      attackRows.push({
        key: "beastform-attack",
        label: named(copy.attackRollLabel, activeBeastform.name),
        total: signed(stats[trait].value + bonus.total),
        parts: [
          { label: statLabel(trait, language), value: signed(stats[trait].value) },
          ...bonusParts(bonus),
        ],
      });
    }
    const damage = damageRow(
      "beastform-damage",
      activeBeastform.name,
      activeBeastform.attack.damage,
      activeBeastform.attack.damageType,
    );
    if (damage) attackRows.push(damage);
  } else {
    if (!activeWeapons.some((weapon) => weapon.equippedSlot === "primary")) {
      // No Primary weapon: the unarmed attack every character has. Its trait
      // is picked at the roll, so the row shows what is added to any of them.
      const name = t(copy.unarmedStrike, language);
      const bonus = dualityRollBonus(stats, { attack: true });
      attackRows.push({
        key: "unarmed-attack",
        label: named(copy.attackRollLabel, name),
        total: `${t(copy.breakdownTraitPicked, language)} ${signed(bonus.total)}`,
        parts: [
          ...UNARMED_ATTACK.traits.map((trait) => ({
            label: statLabel(trait, language),
            value: signed(stats[trait].value),
          })),
          ...bonusParts(bonus),
        ],
      });
      const damage = damageRow(
        "unarmed-damage",
        name,
        UNARMED_ATTACK.damage,
        UNARMED_ATTACK.damageType,
      );
      if (damage) attackRows.push(damage);
    }
    for (const weapon of activeWeapons) {
      let range = weapon.range as string | undefined;
      if (weapon.trait && stats[weapon.trait].available) {
        const attack =
          cards.length > 0
            ? resolveWeaponAttackWithCards(character, cards, weapon)
            : resolveWeaponAttack(character, weapon);
        range = attack.item.range ?? range;
        const scoped = attack.scopedBonus;
        attackRows.push({
          key: `${weapon.id}-attack`,
          label: named(copy.attackRollLabel, weapon.name),
          total: signed(attack.attackBonus),
          parts: [
            {
              label: statLabel(attack.trait, language),
              value: signed(stats[attack.trait].value),
            },
            ...bonusParts(dualityRollBonus(stats, { attack: true })),
            ...(scoped !== 0
              ? [{ label: t(copy.breakdownEquipment, language), value: signed(scoped) }]
              : []),
          ],
        });
      }
      if (weapon.damage && weapon.damageType) {
        const damage = damageRow(
          `${weapon.id}-damage`,
          weapon.name,
          weapon.damage,
          weapon.damageType,
          weapon,
          range,
        );
        if (damage) attackRows.push(damage);
      }
    }
  }

  return [
    {
      key: "defense",
      title: t(copy.breakdownDefense, language),
      rows: [
        row("evasion"),
        row("armorScore"),
        row("armorSlots"),
        row("majorThreshold"),
        row("severeThreshold"),
      ],
    },
    {
      key: "resources",
      title: t(copy.resources, language),
      rows: [
        row("maxHp", t(copy.hitPoints, language)),
        row("maxStress", t(copy.stress, language)),
        { ...row("maxHope", t(copy.hope, language)), scars: true },
        row("proficiency"),
      ],
    },
    {
      key: "traits",
      title: t(copy.traits, language),
      rows: traitKeys.map((key) => row(key, statLabel(key, language), signed)),
    },
    {
      key: "rolls",
      title: t(copy.breakdownRolls, language),
      rows: [
        ...ROLL_BONUS_STATS.map((key) =>
          statRow(stats[key], statLabel(key, language), language, signed),
        ),
        ...attackRows,
      ],
    },
    {
      key: "experiences",
      title: t(copy.experiences, language),
      rows: character.experiences.map((experience) => ({
        key: experience.id,
        label: experience.name,
        total: signed(experience.modifier),
        parts: [],
      })),
    },
  ].filter((group) => group.rows.length > 0);
}

type BreakdownProps = Parameters<typeof buildBreakdown>[0];

/**
 * The breakdown of the Sheet: one floating module with a section per tab.
 * Any number of the Sheet opens it at its own row (`BreakdownButton`), and
 * once open the player moves between sections freely. It is a reading view;
 * the one mark it holds is the scars, which belong to the Hope row.
 */
export function BreakdownProvider({
  children,
  onScarsChange,
  ...props
}: BreakdownProps & {
  children: ReactNode;
  /** Saves the scars; without it they are read-only. */
  onScarsChange?: (next: number) => void;
}) {
  const { language, character } = props;
  const [target, setTarget] = useState<{ group: string; row?: string } | null>(
    null,
  );
  const open = (key?: string) => {
    const groups = buildBreakdown(props);
    const group =
      groups.find((item) => item.key === key) ??
      groups.find((item) => item.rows.some((entry) => entry.key === key));
    setTarget({
      group: (group ?? groups[0]).key,
      row: group && group.key !== key ? key : undefined,
    });
  };
  const targetRow = useRef<HTMLLIElement | null>(null);
  useEffect(() => {
    targetRow.current?.scrollIntoView?.({ block: "nearest" });
  }, [target]);

  const groups = target ? buildBreakdown(props) : [];
  const group = groups.find((item) => item.key === target?.group) ?? groups[0];
  const scars = clampScars(character.scars ?? 0);

  return (
    <BreakdownContext.Provider value={open}>
      {children}
      {target && group ? (
        <FloatingModule
          title={t(copy.breakdownTitle, language)}
          closeLabel={t(copy.closeBreakdown, language)}
          onClose={() => setTarget(null)}
          size="md"
        >
          <div className="flex flex-col gap-3" data-breakdown>
            <PillGroup
              label={t(copy.breakdownSections, language)}
              size="sm"
              value={group.key}
              onChange={(key) => setTarget({ group: key })}
              options={groups.map((item) => ({
                value: item.key,
                label: item.title,
              }))}
            />
            <section
              data-breakdown-group={group.key}
              aria-label={group.title}
              className="rounded-lg border border-edge bg-field/60 p-3"
            >
              <ul className="flex flex-col gap-2.5">
                {group.rows.map((item) => {
                  const targeted = item.key === target.row;
                  return (
                    <li
                      key={item.key}
                      ref={targeted ? targetRow : undefined}
                      data-breakdown-row={item.key}
                      data-breakdown-target={targeted ? "true" : undefined}
                      className={`rounded-md border px-2.5 py-2 ${
                        targeted
                          ? "border-gold bg-gold/8"
                          : "border-transparent border-t-edge-soft first:border-t-transparent"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 wrap-break-word font-display text-[12px] font-bold uppercase tracking-[0.1em] text-gold">
                          {item.label}
                        </span>
                        <span className="flex-none font-mono text-[17px] font-bold text-gold-bright">
                          {item.total}
                        </span>
                      </div>
                      {item.parts.length > 0 ? (
                        <dl className="mt-1 flex flex-col gap-0.5">
                          {item.parts.map((part, index) => (
                            <div
                              key={index}
                              className="flex items-baseline justify-between gap-3 text-[14px] text-bone"
                            >
                              <dt className="min-w-0 wrap-break-word">{part.label}</dt>
                              <dd className="flex-none font-mono">{part.value}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}
                      {item.scars ? (
                        <div
                          data-scars={scars}
                          className="mt-2 flex flex-col gap-1.5 border-t border-edge-soft pt-2"
                        >
                          <VitalRow
                            label={t(copy.scars, language)}
                            marked={scars}
                            total={SCAR_LIMIT}
                            tone="blood"
                            decreaseLabel={t(copy.removeScar, language)}
                            increaseLabel={t(copy.addScar, language)}
                            onDecrease={() => onScarsChange?.(scars - 1)}
                            onIncrease={() => onScarsChange?.(scars + 1)}
                          />
                          <p className="text-[13px] leading-[1.35] text-ash">
                            {t(
                              scars >= SCAR_LIMIT ? copy.scarsEnd : copy.scarsHelp,
                              language,
                            )}
                          </p>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </FloatingModule>
      ) : null}
    </BreakdownContext.Provider>
  );
}

/** The general control: opens the breakdown at its first section. */
export function BreakdownControl({
  language,
  className = "",
}: {
  language: Language;
  className?: string;
}) {
  const open = useContext(BreakdownContext);
  if (!open) return null;
  return (
    <button
      type="button"
      data-breakdown-control
      aria-haspopup="dialog"
      onClick={() => open()}
      className={`${stateControlClass.neutral} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 flex-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 6h14M5 12h9M5 18h5M17 14v6M14 17h6" />
      </svg>
      {t(copy.breakdown, language)}
    </button>
  );
}
