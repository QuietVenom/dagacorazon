import { InfoButton } from "@/components/ui/info-button";
import {
  ROLL_TRAITS,
  damageRollBonus,
  dualityRollBonus,
  traitChoicesFor,
} from "@/lib/roll-bonuses";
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
  deriveActiveCardDamageProficiencyModifiers,
  getActiveBeastform,
  resolveWeaponAttackWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type { CardRollRequest } from "@/lib/card-runtime";
import { getPlayerResourceError } from "@/lib/player-resource";
import {
  UNARMED_ATTACK,
  sheetAttackRoll,
  sheetDamageRoll,
  sheetTraitRoll,
} from "@/lib/sheet-rolls";
import {
  BreakdownButton,
  breakdownOpenClass,
  useBreakdown,
} from "@/components/player-character-sheet/breakdown-context";
import { cardActionErrorText } from "@/lib/card-ui";
import {
  copy,
  damageTypeCopy,
  rangeCopy,
  traitCopy,
  traitKeys,
} from "@/components/player-character-sheet/copy";
import { GoldFrame } from "@/components/ui/primitives";
import { ConditionsBlock } from "@/components/player-character-sheet/conditions-block";
import type { PlayerConditionKey } from "@/lib/player-conditions";
import {
  damageRoll,
  effectSummary,
  modifierTitle,
  signed,
  sourceShortName,
  weaponDamageBonus,
  statDelta,
  statLabel,
} from "@/components/player-character-sheet/presentation";

/**
 * The six Traits (prototype SPEC section 7): value, name, and verbs. Three
 * columns at 1180 px and below.
 */
export function TraitsModule({
  language,
  characterId,
  stats,
  onRoll,
  compact = false,
}: {
  language: Language;
  characterId: string;
  stats: ResolvedPlayerStats;
  /** Sends the trait's Duality Roll to the shared dice interface. */
  onRoll: (request: CardRollRequest) => void;
  /** Phone layout: three columns, no verbs, no frame of its own. */
  compact?: boolean;
}) {
  // A bonus to every action and reaction roll joins the roll, not the Trait.
  const traitRollBonus = dualityRollBonus(stats);
  const actionBonus = traitRollBonus.total;
  const rollProps = (key: (typeof traitKeys)[number]) => {
    const stat = stats[key];
    const name = t(traitCopy[key].label, language);
    return {
      type: "button" as const,
      disabled: !stat.available,
      "aria-label": `${t(copy.rollTrait, language).replace("{name}", name)} (${
        stat.available ? signed(stat.value + actionBonus) : "—"
      })`,
      onClick: () =>
        onRoll(
          sheetTraitRoll({
            characterId,
            trait: key,
            modifier: stat.value + actionBonus,
            label: name,
          }),
        ),
    };
  };
  const openBreakdown = useBreakdown();
  // The bonus is named with its source: the roll is larger than the Trait.
  const actionBonusNote =
    actionBonus !== 0 ? (
      <p
        data-action-roll-bonus
        className="mt-1.5 truncate text-[11px] leading-tight text-gold-bright"
      >
        {t(copy.actionRollBonus, language).replace(
          "{list}",
          traitRollBonus.parts
            .map(
              (modifier) =>
                `${signed(modifier.value)} ${sourceShortName(modifier.source, language)}`,
            )
            .join(", "),
        )}
      </p>
    ) : null;
  const traitButtonClass =
    "w-full min-w-0 items-center border border-edge bg-card text-left hover:border-gold-dim hover:bg-gold/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:hover:border-edge disabled:hover:bg-card";
  if (compact) {
    return (
      <div className="flex-none">
      <ul
        aria-label={t(copy.traits, language)}
        className="grid grid-cols-3 gap-1.5"
      >
        {traitKeys.map((key) => {
          const stat = stats[key];
          return (
            <li key={key} data-stat-key={key} className="min-w-0">
              <button
                {...rollProps(key)}
                title={modifierTitle(stat, language)}
                className={`flex min-h-[52px] gap-1.5 rounded-[10px] px-2 py-1.5 ${traitButtonClass}`}
              >
                <span className="flex-none font-mono text-[19px] font-bold leading-none text-bone">
                  {stat.available ? signed(stat.value) : "—"}
                </span>
                <span className="min-w-0 truncate font-display text-[8.5px] font-bold uppercase tracking-[0.08em] text-gold">
                  {t(traitCopy[key].label, language)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {actionBonusNote}
      </div>
    );
  }
  return (
    <GoldFrame
      as="section"
      aria-label={t(copy.traits, language)}
      className="relative flex-none p-[11px]"
    >
      {openBreakdown ? (
        // Each trait is a roll button, so the breakdown has a control of its
        // own on the frame. It stays opaque (it sits on the frame's line) and
        // glows when pointed at.
        <InfoButton
          solid
          data-breakdown-open="traits"
          aria-haspopup="dialog"
          label={t(copy.traitsBreakdown, language)}
          onClick={() => openBreakdown("traits")}
          className={`absolute -top-4 right-2 z-10 pointer-coarse:-top-[22px] pointer-coarse:right-0.5 ${breakdownOpenClass}`}
        />
      ) : null}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 desk:grid-cols-6">
        {traitKeys.map((key) => {
          const stat = stats[key];
          return (
            <li key={key} data-stat-key={key} className="min-w-0">
              <button
                {...rollProps(key)}
                title={modifierTitle(stat, language)}
                className={`flex min-h-[62px] gap-2 rounded-xl px-2.5 py-2 desk:gap-1.5 desk:px-2 ${traitButtonClass}`}
              >
                <span className="flex-none font-mono text-2xl font-bold leading-none text-bone">
                  {stat.available ? signed(stat.value) : "—"}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  {/* Six in a row leave the longest name ("Conhecimento") no room at
                      the frontier, so the desktop row is set tighter. */}
                  <span className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold desk:tracking-[0.04em]">
                    {t(traitCopy[key].label, language)}
                  </span>
                  <span className="text-xs leading-[1.2] text-mist">
                    {t(traitCopy[key].actions, language)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {actionBonusNote}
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
    <BreakdownButton
      target={stat.key}
      name={`${label} ${stat.available ? stat.value : "—"}`}
      language={language}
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
    </BreakdownButton>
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
    <BreakdownButton
      target={stat.key}
      name={`${label} ${stat.available ? stat.value : "—"}`}
      language={language}
      data-stat-key={stat.key}
      data-shape={shape}
      title={modifierTitle(stat, language)}
      className={`flex flex-col items-center justify-center gap-0.5 rounded-lg text-center ${fluid ? "min-w-0" : "w-[84px] flex-none"}`}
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
    </BreakdownButton>
  );
}

/**
 * A value over its label: the attack modifier or the damage dice. With
 * `onRoll` it is a button that prepares that roll in the dice interface.
 */
function RollPlate({
  value,
  label,
  rollLabel,
  onRoll,
}: {
  value: string;
  label: string;
  /** The accessible name of the roll; required with `onRoll`. */
  rollLabel?: string;
  onRoll?: () => void;
}) {
  const content = (
    <>
      <span className="whitespace-nowrap font-mono text-[15px] font-bold leading-none text-bone">
        {value}
      </span>
      <span className="text-center font-display text-[9.5px] font-bold uppercase tracking-[0.1em] text-mist">
        {label}
      </span>
    </>
  );
  const plateClass =
    "flex min-h-11 min-w-[64px] flex-none flex-col items-center justify-center gap-px rounded-lg border bg-card px-2";
  if (!onRoll) {
    return <div className={`${plateClass} border-edge`}>{content}</div>;
  }
  return (
    <button
      type="button"
      data-roll-plate
      aria-label={`${rollLabel} (${value})`}
      onClick={onRoll}
      className={`${plateClass} border-gold-dim hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright`}
    >
      {content}
    </button>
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
  notes,
  plates,
  stacked = false,
  children,
}: {
  slot: string;
  name: string;
  /** Under the name: the range, or what occupies the slot. */
  detail?: string;
  /**
   * What raises the damage, on the range's line. It is cut with an ellipsis
   * when it does not fit; the breakdown lists every source.
   */
  notes?: ReactNode;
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
          {detail || notes ? (
            <span
              data-slot-detail
              className="flex min-w-0 items-baseline gap-x-2 text-xs leading-[1.2] text-mist"
            >
              {detail ? <span className="flex-none">{detail}</span> : null}
              {notes ? (
                <span data-slot-notes className="min-w-0 truncate">
                  {notes}
                </span>
              ) : null}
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
  onRoll,
  onConditionsChange,
  compact = false,
}: {
  /** Saves the character's own conditions. */
  onConditionsChange: (next: PlayerConditionKey[]) => void;
  /** Phone layout: no frame of its own, and Proficiency beside the tiles. */
  compact?: boolean;
  /** Sends an attack or damage roll to the shared dice interface. */
  onRoll: (request: CardRollRequest) => void;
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
  const damageReady = stats.proficiency.available;
  // What an Attack Roll receives beyond its trait.
  const attackBonus = dualityRollBonus(stats, { attack: true }).total;
  // Cards that raise Proficiency for damage only (never the Proficiency stat).
  const damageProficiencyBonuses =
    cards.length > 0
      ? deriveActiveCardDamageProficiencyModifiers(character, cards)
      : [];
  const damageProficiency =
    stats.proficiency.value +
    damageProficiencyBonuses.reduce((sum, entry) => sum + entry.value, 0);
  // Flat damage bonuses; the physical-only one applies to physical damage.
  const damageBonus = (type: string) => damageRollBonus(stats, type).total;
  const named = (entry: { en: string; es: string; pt: string }, name: string) =>
    t(entry, language).replace("{name}", name);
  /** The plate props that prepare an attack roll. */
  const attackPlate = (
    sourceId: string,
    name: string,
    trait: (typeof traitKeys)[number],
    modifier: number,
  ) => ({
    rollLabel: named(copy.rollAttack, name),
    onRoll: () =>
      onRoll(
        sheetAttackRoll({
          characterId: character.id,
          sourceId,
          trait,
          modifier,
          label: named(copy.attackRollLabel, name),
        }),
      ),
  });
  /** The plate props that prepare a damage roll; none for unsupported dice. */
  const damagePlate = (
    sourceId: string,
    name: string,
    damage: string,
    damageType: string,
    /** Bonuses equipment gives this weapon alone. */
    weaponBonus = 0,
  ) => {
    const request = damageReady
      ? sheetDamageRoll({
          characterId: character.id,
          sourceId,
          proficiency: damageProficiency,
          damage,
          bonus: damageBonus(damageType) + weaponBonus,
          damageType,
          label: named(copy.damageRollLabel, name),
        })
      : null;
    return request
      ? {
          rollLabel: named(copy.rollDamage, name),
          onRoll: () => onRoll(request),
        }
      : {};
  };
  /**
   * What is added to a damage roll and where it comes from, so a number that
   * grew names its reason beside it.
   */
  const damageBonusNotes = (
    type: string,
    equipment: readonly { name: string; value: number }[] = [],
  ) => {
    if (!damageReady) return null;
    const notes = [
      ...damageProficiencyBonuses.map((entry) => ({
        name: `${t(copy.proficiency, language)} · ${sourceShortName(
          { ...entry.source, label: "" },
          language,
        )}`,
        value: entry.value,
      })),
      ...damageRollBonus(stats, type).parts.map((part) => ({
        name: sourceShortName(part.source, language),
        value: part.value,
      })),
      ...equipment,
    ];
    return notes.map((note, index) => (
      <span
        key={`bonus-${index}`}
        data-damage-bonus
        className="mr-2 whitespace-nowrap text-gold-bright last:mr-0"
      >
        {signed(note.value)} {note.name}
      </span>
    ));
  };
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
      <ConditionsBlock
        language={language}
        conditions={character.conditions ?? []}
        onChange={onConditionsChange}
        fluid={compact}
      />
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
    if (!weapon && slotKey === "primary") {
      // With no primary weapon the character still has the unarmed attack.
      const name = t(copy.unarmedStrike, language);
      // Strength or Finesse, or another trait the GM allows: picked at the roll.
      const choices = traitChoicesFor(stats, ROLL_TRAITS, UNARMED_ATTACK.traits);
      const best =
        choices.find((choice) => choice.recommended) ??
        choices.find((choice) =>
          (UNARMED_ATTACK.traits as readonly string[]).includes(choice.trait),
        );
      return (
        <AttackSlot
          key={slotKey}
          stacked={compact}
          slot={slot}
          name={t(copy.unarmedShort, language)}
          detail={rangeLabel(UNARMED_ATTACK.range)}
          notes={damageBonusNotes(UNARMED_ATTACK.damageType)}
          plates={
            <>
              <RollPlate
                value={best ? signed(best.value + attackBonus) : "—"}
                label={
                  best?.recommended
                    ? statLabel(best.trait, language)
                    : t(copy.unarmedAttackPlate, language)
                }
                {...(choices.length > 0
                  ? {
                      rollLabel: named(copy.rollAttack, name),
                      onRoll: () =>
                        onRoll(
                          sheetAttackRoll({
                            characterId: character.id,
                            sourceId: UNARMED_ATTACK.sourceId,
                            modifier: attackBonus,
                            traitChoices: choices,
                            label: named(copy.attackRollLabel, name),
                          }),
                        ),
                    }
                  : {})}
              />
              <RollPlate
                value={
                  damageReady
                    ? damageRoll(
                        damageProficiency,
                        UNARMED_ATTACK.damage,
                        damageBonus(UNARMED_ATTACK.damageType),
                      )
                    : "—"
                }
                label={damageTypeLabel(UNARMED_ATTACK.damageType)}
                {...damagePlate(
                  UNARMED_ATTACK.sourceId,
                  name,
                  UNARMED_ATTACK.damage,
                  UNARMED_ATTACK.damageType,
                )}
              />
            </>
          }
        >
          <span className={noteClass}>{t(copy.unarmedNote, language)}</span>
        </AttackSlot>
      );
    }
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
      weapon.trait !== undefined && stats[weapon.trait].available;
    const attack = !attackReady
      ? undefined
      : cards.length > 0
        ? resolveWeaponAttackWithCards(character, cards, weapon)
        : resolveWeaponAttack(character, weapon);
    const resolvedRange = attack?.item.range ?? weapon.range;
    // What other equipment adds to this weapon's damage (Paired, Bonded).
    const weaponDamage = damageReady
      ? weaponDamageBonus({
          character,
          cards,
          weapon,
          stats,
          range: resolvedRange,
          language,
        })
      : { bonus: 0, sources: [] };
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
          resolvedRange ? rangeLabel(resolvedRange) : undefined
        }
        notes={
          weapon.damage && weapon.damageType
            ? damageBonusNotes(weapon.damageType, weaponDamage.sources)
            : null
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
              {...(attack
                ? attackPlate(
                    weapon.id,
                    weapon.name,
                    attack.trait as (typeof traitKeys)[number],
                    attack.attackBonus,
                  )
                : {})}
            />
            {weapon.damage && weapon.damageType ? (
              <RollPlate
                value={
                  damageReady
                    ? damageRoll(
                        damageProficiency,
                        weapon.damage,
                        damageBonus(weapon.damageType) + weaponDamage.bonus,
                      )
                    : "—"
                }
                label={damageTypeLabel(weapon.damageType)}
                {...damagePlate(
                  weapon.id,
                  weapon.name,
                  weapon.damage,
                  weapon.damageType,
                  weaponDamage.bonus,
                )}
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
    beastformTrait !== undefined && stats[beastformTrait].available;

  return (
    <Frame aria-label={t(copy.actionModule, language)} {...frameProps}>
      {compact ? (
        <div className="grid grid-cols-3 gap-1.5">{tiles}</div>
      ) : (
        tiles
      )}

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
                      ? signed(stats[beastformTrait].value + attackBonus)
                      : "—"
                  }
                  label={statLabel(beastformTrait, language)}
                  {...(beastformAttackReady
                    ? attackPlate(
                        activeBeastform.definitionId,
                        activeBeastform.name,
                        beastformTrait,
                        stats[beastformTrait].value + attackBonus,
                      )
                    : {})}
                />
                <RollPlate
                  value={
                    damageReady
                      ? damageRoll(
                          damageProficiency,
                          activeBeastform.attack.damage,
                          damageBonus(activeBeastform.attack.damageType),
                        )
                      : "—"
                  }
                  label={damageTypeLabel(activeBeastform.attack.damageType)}
                  {...damagePlate(
                    activeBeastform.definitionId,
                    activeBeastform.name,
                    activeBeastform.attack.damage,
                    activeBeastform.attack.damageType,
                  )}
                />
              </>
            }
          >
            {damageBonusNotes(activeBeastform.attack.damageType)}
          </AttackSlot>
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
