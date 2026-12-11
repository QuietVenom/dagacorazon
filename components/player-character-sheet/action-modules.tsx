import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { t, type Language } from "@/lib/i18n-core";
import type { EquipmentEffect } from "@/lib/equipment-effects";
import {
  resolveWeaponAttack,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type ResolvedPlayerStat,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import {
  getActiveBeastform,
  resolveWeaponAttackWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { getPlayerResourceError } from "@/lib/player-resource";
import { cardActionErrorText } from "@/lib/card-ui";
import {
  copy,
  damageTypeCopy,
  rangeCopy,
  traitCopy,
  traitKeys,
} from "@/components/player-character-sheet/copy";
import { GoldFrame } from "@/components/ui/primitives";
import {
  damageRoll,
  effectSummary,
  modifierTitle,
  signed,
  statDelta,
  statLabel,
} from "@/components/player-character-sheet/presentation";

/**
 * The six Traits (prototype SPEC section 7): value, name, and verbs. Three
 * columns at 1180 px and below.
 */
export function TraitsModule({
  language,
  stats,
  compact = false,
}: {
  language: Language;
  stats: ResolvedPlayerStats;
  /** Phone layout: three columns, no verbs, no frame of its own. */
  compact?: boolean;
}) {
  if (compact) {
    return (
      <ul
        aria-label={t(copy.traits, language)}
        className="grid flex-none grid-cols-3 gap-1.5"
      >
        {traitKeys.map((key) => {
          const stat = stats[key];
          return (
            <li
              key={key}
              data-stat-key={key}
              title={modifierTitle(stat, language)}
              className="flex min-h-[52px] min-w-0 items-center gap-1.5 rounded-[10px] border border-edge bg-card px-2 py-1.5"
            >
              <span className="flex-none font-mono text-[19px] font-bold leading-none text-bone">
                {stat.available ? signed(stat.value) : "—"}
              </span>
              <span className="min-w-0 truncate font-display text-[8.5px] font-bold uppercase tracking-[0.08em] text-gold">
                {t(traitCopy[key].label, language)}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <GoldFrame
      as="section"
      aria-label={t(copy.traits, language)}
      className="flex-none p-[11px]"
    >
      <ul className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-3 min-[1181px]:grid-cols-6">
        {traitKeys.map((key) => {
          const stat = stats[key];
          return (
            <li
              key={key}
              data-stat-key={key}
              title={modifierTitle(stat, language)}
              className="flex min-h-[62px] min-w-0 items-center gap-2 rounded-xl border border-edge bg-card px-2.5 py-2"
            >
              <span className="flex-none font-mono text-2xl font-bold leading-none text-bone">
                {stat.available ? signed(stat.value) : "—"}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
                  {t(traitCopy[key].label, language)}
                </span>
                <span className="text-xs leading-[1.2] text-mist">
                  {t(traitCopy[key].actions, language)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </GoldFrame>
  );
}

function StatTile({
  stat,
  label,
  language,
  fluid = false,
}: {
  stat: ResolvedPlayerStat;
  label: string;
  language: Language;
  /** Fills its grid cell instead of the fixed 112 px. */
  fluid?: boolean;
}) {
  const delta = statDelta(stat);
  return (
    <div
      data-stat-key={stat.key}
      title={modifierTitle(stat, language)}
      className={`flex flex-col items-center justify-center gap-0.5 rounded-[10px] border border-edge bg-field p-2 text-center ${fluid ? "min-w-0" : "w-28 flex-none"}`}
    >
      <span className="font-mono text-[26px] font-bold leading-none text-bone">
        {stat.available ? stat.value : "—"}
      </span>
      <span className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
        {label}
      </span>
      {stat.available ? (
        <span className="text-xs leading-[1.2] text-mist">
          {t(copy.baseValue, language)} {stat.base}
          {delta ? ` · ${delta.replace("-", "−")}` : ""}
        </span>
      ) : (
        <span
          className="text-xs leading-[1.2] text-mist"
          title={t(copy.unavailable, language)}
        >
          <span aria-hidden="true">{t(copy.pendingShort, language)}</span>
          <span className="sr-only">{t(copy.unavailable, language)}</span>
        </span>
      )}
    </div>
  );
}

const shapePath = {
  // A triangle, point up.
  evasion: "M50 7 L93 77 Q95.5 82 90 82 L10 82 Q4.5 82 7 77 Z",
  // A pentagon, point down: a shield.
  armor: "M11 7 H89 Q93 7 93 11 V50 L50 83 L7 50 V11 Q7 7 11 7 Z",
} as const;

/**
 * Evasion or Armor Score inside its shape: a triangle for Evasion and a
 * shield for Armor. The base value and the modifiers are in the tooltip and
 * in the text a screen reader gets.
 */
function ShapeTile({
  shape,
  stat,
  label,
  language,
  fluid = false,
}: {
  shape: keyof typeof shapePath;
  stat: ResolvedPlayerStat;
  label: string;
  language: Language;
  /** Fills its grid cell instead of the fixed width. */
  fluid?: boolean;
}) {
  const delta = statDelta(stat);
  return (
    <div
      data-stat-key={stat.key}
      data-shape={shape}
      title={modifierTitle(stat, language)}
      className={`flex flex-col items-center justify-center gap-0.5 text-center ${fluid ? "min-w-0" : "w-[84px] flex-none"}`}
    >
      <span className="relative grid h-[62px] w-[70px] place-items-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 90"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d={shapePath[shape]}
            className="fill-field stroke-gold-dim"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className={`relative font-mono text-[22px] font-bold leading-none text-bone ${
            shape === "evasion" ? "translate-y-[9px]" : "-translate-y-[5px]"
          }`}
        >
          {stat.available ? stat.value : "—"}
        </span>
      </span>
      <span className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
        {label}
      </span>
      <span className="sr-only">
        {stat.available
          ? `${t(copy.baseValue, language)} ${stat.base}${
              delta ? ` · ${delta.replace("-", "−")}` : ""
            }`
          : t(copy.unavailable, language)}
      </span>
    </div>
  );
}

/** A value over its label: the attack modifier or the damage dice. */
function RollPlate({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-h-11 min-w-[64px] flex-none flex-col items-center justify-center gap-px rounded-lg border border-edge bg-card px-2">
      <span className="whitespace-nowrap font-mono text-[15px] font-bold leading-none text-bone">
        {value}
      </span>
      <span className="text-center font-display text-[9.5px] font-bold uppercase tracking-[0.1em] text-mist">
        {label}
      </span>
    </div>
  );
}

const slotBase =
  "flex h-24 min-w-0 flex-col gap-1 overflow-hidden rounded-[10px] border px-2.5 py-2";
const slotLabelClass =
  "font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold";

/**
 * One weapon slot of a fixed size: the slot and name with the range under
 * them, the attack and damage plates on the right, and the feature below.
 */
function AttackSlot({
  slot,
  name,
  detail,
  plates,
  stacked = false,
  children,
}: {
  slot: string;
  name: string;
  /** Under the name: the range, or what occupies the slot. */
  detail?: string;
  plates: ReactNode;
  /** In a column (phone layout): full width instead of a share of the row. */
  stacked?: boolean;
  /** Feature text and controls. */
  children?: ReactNode;
}) {
  return (
    <article
      data-attack-slot
      className={`${slotBase} justify-center border-edge bg-field ${stacked ? "flex-none" : "flex-[1_1_220px]"}`}
    >
      <div className="flex min-h-11 flex-none items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <span className={`${slotLabelClass} truncate`}>{slot}</span>
          <h3
            title={name}
            className="truncate text-[16px] font-semibold leading-[1.15] text-bone"
          >
            {name}
          </h3>
          {detail ? (
            <span title={detail} className="truncate text-xs leading-[1.2] text-mist">
              {detail}
            </span>
          ) : null}
        </div>
        <div className="flex flex-none gap-1.5">{plates}</div>
      </div>
      {children ? (
        <div className="flex min-h-0 flex-wrap items-baseline gap-x-3 overflow-hidden text-[12.5px] leading-[1.25] text-ash">
          {children}
        </div>
      ) : null}
    </article>
  );
}

/** A weapon slot with nothing to use in it: empty, or closed by Beastform. */
function IdleSlot({
  slot,
  text,
  disabled = false,
  stacked = false,
}: {
  slot: string;
  text: string;
  /** The slot cannot be used now; `text` is the reason. */
  disabled?: boolean;
  stacked?: boolean;
}) {
  return (
    <div
      data-attack-slot
      data-disabled={disabled ? "true" : undefined}
      className={`${slotBase} justify-center border-dashed border-edge ${stacked ? "flex-none" : "flex-[1_1_220px]"}`}
    >
      <span className={`${slotLabelClass} ${disabled ? "opacity-60" : ""}`}>
        {slot}
      </span>
      <p className="text-[13px] leading-[1.25] text-mist">{text}</p>
    </div>
  );
}

const noteClass = "line-clamp-1 [&_p]:inline";

/**
 * Evasion, Armor Score, and the two weapon slots (prototype SPEC section 8).
 * Primary and Secondary always show, each of a fixed size. Beastform takes
 * the Primary slot with its attack and closes the Secondary one. Attacks
 * declared by cards follow as slots of their own.
 */
export function ActionModule({
  language,
  character,
  cards,
  stats,
  activeWeapons,
  activeBeastform,
  onActivateResource,
  onUnavailable,
  compact = false,
}: {
  /** Phone layout: no frame of its own, and Proficiency beside the tiles. */
  compact?: boolean;
  language: Language;
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  stats: ResolvedPlayerStats;
  activeWeapons: readonly PlayerEquipmentItem[];
  activeBeastform: ReturnType<typeof getActiveBeastform>;
  onActivateResource: (
    effect: Extract<EquipmentEffect, { kind: "resource" }>,
  ) => void;
  /** Called with the reason when the player presses an effect they cannot use. */
  onUnavailable: (reason: string) => void;
}) {
  const damageReady =
    stats.proficiency.available && stats.damageRolls.available;
  // Flat damage bonuses; the physical-only one applies to physical damage.
  const damageBonus = (type: string) =>
    stats.damageRolls.value +
    (type.toLowerCase().includes("physical") ? stats.physicalDamageRolls.value : 0);
  const damageTypeLabel = (type: string) =>
    type in damageTypeCopy
      ? t(damageTypeCopy[type as keyof typeof damageTypeCopy], language)
      : type;
  const rangeLabel = (range: string) =>
    range in rangeCopy
      ? t(rangeCopy[range as keyof typeof rangeCopy], language)
      : range;

  const tiles = (
    <>
      <ShapeTile
        shape="evasion"
        stat={stats.evasion}
        label={t(copy.evasion, language)}
        language={language}
        fluid={compact}
      />
      <ShapeTile
        shape="armor"
        stat={stats.armorScore}
        label={t(copy.armor, language)}
        language={language}
        fluid={compact}
      />
      {compact ? (
        <StatTile
          stat={stats.proficiency}
          label={t(copy.proficiency, language)}
          language={language}
          fluid
        />
      ) : null}
    </>
  );
  const Frame = compact ? "section" : GoldFrame;
  const frameProps = compact
    ? { className: "flex flex-none flex-col gap-1.5" }
    : {
        as: "section" as const,
        className: "flex flex-none flex-wrap items-center gap-2 p-[11px]",
      };

  const weaponSlot = (slotKey: "primary" | "secondary") => {
    const slot = t(copy[slotKey], language);
    const weapon = activeWeapons.find((item) => item.equippedSlot === slotKey);
    if (!weapon) {
      return (
        <IdleSlot
          key={slotKey}
          stacked={compact}
          slot={slot}
          text={t(copy.emptySlot, language)}
        />
      );
    }
    const attackReady =
      weapon.trait !== undefined &&
      stats[weapon.trait].available &&
      stats.attackRolls.available;
    const attack = !attackReady
      ? undefined
      : cards.length > 0
        ? resolveWeaponAttackWithCards(character, cards, weapon)
        : resolveWeaponAttack(character, weapon);
    const resourceEffects = weapon.effects.filter(
      (effect): effect is Extract<EquipmentEffect, { kind: "resource" }> =>
        // A stat effect is already in the numbers; its feature text names it.
        effect.kind === "resource",
    );
    return (
      <AttackSlot
        key={slotKey}
        stacked={compact}
        slot={slot}
        name={weapon.name}
        detail={
          // The resolved range: a card may change it (Giant's Reach).
          (attack?.item.range ?? weapon.range)
            ? rangeLabel((attack?.item.range ?? weapon.range)!)
            : undefined
        }
        plates={
          <>
            <RollPlate
              value={attack ? signed(attack.attackBonus) : "—"}
              label={
                attack
                  ? statLabel(attack.trait, language)
                  : t(copy.pendingShort, language)
              }
            />
            {weapon.damage && weapon.damageType ? (
              <RollPlate
                value={
                  damageReady
                    ? damageRoll(
                        stats.proficiency.value,
                        weapon.damage,
                        damageBonus(weapon.damageType),
                      )
                    : "—"
                }
                label={damageTypeLabel(weapon.damageType)}
              />
            ) : null}
            {resourceEffects.map((effect) => {
              const error = getPlayerResourceError(
                character,
                effect.resource,
                effect.operation,
                effect.amount,
                stats,
              );
              const reason = error
                ? cardActionErrorText(error, language)
                : undefined;
              const reasonId = `${weapon.id}-${effect.id}-availability`;
              return (
                <span key={effect.id} className="flex">
                  <button
                    type="button"
                    aria-disabled={reason ? true : undefined}
                    aria-describedby={reason ? reasonId : undefined}
                    title={reason}
                    onClick={() =>
                      reason ? onUnavailable(reason) : onActivateResource(effect)
                    }
                    className="min-h-11 max-w-36 rounded-lg border border-gold bg-gold/14 px-2 text-[13px] leading-[1.15] text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 aria-disabled:hover:bg-gold/14"
                  >
                    {effectSummary(effect, language)}
                  </button>
                  {reason ? (
                    <span id={reasonId} className="sr-only">
                      {reason}
                    </span>
                  ) : null}
                </span>
              );
            })}
          </>
        }
      >
        {weapon.features.length > 0
          ? weapon.features.map((feature, index) => (
              <span key={index} title={feature} className={noteClass}>
                <ReactMarkdown>{feature}</ReactMarkdown>
              </span>
            ))
          : null}
      </AttackSlot>
    );
  };

  const beastformTrait = activeBeastform?.attack.trait;
  const beastformAttackReady =
    beastformTrait !== undefined &&
    stats[beastformTrait].available &&
    stats.attackRolls.available;

  return (
    <Frame aria-label={t(copy.actionModule, language)} {...frameProps}>
      {compact ? <div className="grid grid-cols-3 gap-1.5">{tiles}</div> : tiles}

      {activeBeastform && beastformTrait ? (
        <>
          {/* Beastform takes the Primary slot; weapons are out of use. */}
          <AttackSlot
            stacked={compact}
            slot={t(copy.primary, language)}
            name={activeBeastform.name}
            detail={`${t(copy.beastformAttack, language)} · ${rangeLabel(
              activeBeastform.attack.range,
            )}`}
            plates={
              <>
                <RollPlate
                  value={
                    beastformAttackReady
                      ? signed(
                          stats[beastformTrait].value +
                            stats.attackRolls.value,
                        )
                      : "—"
                  }
                  label={statLabel(beastformTrait, language)}
                />
                <RollPlate
                  value={
                    damageReady
                      ? damageRoll(
                          stats.proficiency.value,
                          activeBeastform.attack.damage,
                          damageBonus(activeBeastform.attack.damageType),
                        )
                      : "—"
                  }
                  label={damageTypeLabel(activeBeastform.attack.damageType)}
                />
              </>
            }
          />
          <IdleSlot
            disabled
            stacked={compact}
            slot={t(copy.secondary, language)}
            text={t(copy.weaponRestricted, language)}
          />
        </>
      ) : (
        <>
          {weaponSlot("primary")}
          {weaponSlot("secondary")}
        </>
      )}
    </Frame>
  );
}
