"use client";

import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { CardCarousel } from "@/components/character-cards/card-carousel";
import {
  CardActionButton,
  SheetCard,
} from "@/components/character-cards/card-template";
import {
  copy,
  damageTypeCopy,
  rangeCopy,
} from "@/components/player-character-sheet/copy";
import { FloatingModule } from "@/components/ui/floating-module";
import {
  PillGroup,
  SectionTitle,
  StepperButton,
} from "@/components/ui/primitives";
import {
  effectSummary,
  equipmentSlot,
  statLabel,
} from "@/components/player-character-sheet/presentation";
import { t, type Language } from "@/lib/i18n-core";
import type {
  PlayerCharacterSheet,
  PlayerEquipmentItem,
} from "@/lib/player-character";

type InventoryEntry = NonNullable<PlayerCharacterSheet["inventory"]>[number];
type InventoryView = "equipped" | "inventory";

const categoryCopy = {
  Supply: copy.supply,
  Consumable: copy.consumable,
  "Class Item": copy.classItem,
  "Spell carrier": copy.spellCarrier,
  "Physical Weapon": copy.physicalWeapon,
  "Magic Weapon": copy.magicWeapon,
  "Secondary Weapon": copy.secondaryWeapon,
  Armor: copy.armor,
  Wheelchair: copy.wheelchair,
  Loot: copy.loot,
  Other: copy.loot,
} as const;

const categoryLabel = (category: string, language: Language) =>
  category in categoryCopy
    ? t(categoryCopy[category as keyof typeof categoryCopy], language)
    : category;

const SLOTS = [
  ["primary", copy.slotPrimary],
  ["secondary", copy.slotSecondary],
  ["armor", copy.armor],
] as const;

const GOLD_UNITS = ["handfuls", "bags", "chests"] as const;
type GoldUnit = (typeof GOLD_UNITS)[number];

/** Original drawings: two stacks of coins, a tied pouch, a banded chest. */
const GOLD_ART: Record<GoldUnit, ReactNode> = {
  handfuls: (
    <>
      <ellipse cx="29" cy="14" rx="12" ry="5.5" className="fill-gold-shadow" />
      <path d="M17 14v7c0 3 5.4 5.5 12 5.5S41 24 41 21v-7" />
      <path
        d="M7 29v7c0 3 5.4 5.5 12 5.5S31 39 31 36v-7Z"
        className="fill-card"
      />
      <ellipse cx="19" cy="29" rx="12" ry="5.5" className="fill-gold-shadow" />
    </>
  ),
  bags: (
    <>
      <path
        d="M18 15C10 21 6 28 6 34c0 6 7 9 18 9s18-3 18-9c0-6-4-13-12-19Z"
        className="fill-gold-shadow"
      />
      <path d="M17 15h14" />
      <path d="M18 15c-2.5-3-3.5-6.5-2.5-9 2.5 1.5 5.5 2 8.5 2s6-.5 8.5-2c1 2.5 0 6-2.5 9" />
      <path d="M24 23l5 6.5-5 6.5-5-6.5Z" />
    </>
  ),
  chests: (
    <>
      <path
        d="M6 23c0-8 4.5-13 11-13h14c6.5 0 11 5 11 13Z"
        className="fill-gold-shadow"
      />
      <path
        d="M6 23h36v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"
        className="fill-gold-shadow"
      />
      <path d="M15 10.2V40M33 10.2V40" />
      <rect
        x="20.5"
        y="19"
        width="7"
        height="9"
        rx="1.5"
        className="fill-card"
      />
      <path d="M24 22.5v2" />
    </>
  ),
};

/** Gold beside the carousel: handfuls, bags, and chests with their counters. */
function GoldModule({
  language,
  gold,
  onGoldChange,
  strip = false,
}: {
  /** Phone layout: three counters in one row above the carousel. */
  strip?: boolean;
  language: Language;
  gold: NonNullable<PlayerCharacterSheet["gold"]>;
  onGoldChange?: (unit: GoldUnit, value: number) => void;
}) {
  if (strip) {
    return (
      <aside
        aria-label={t(copy.gold, language)}
        className="grid flex-none grid-cols-3 gap-1.5"
      >
        {GOLD_UNITS.map((unit) => {
          const amount = gold[unit] ?? 0;
          const max = unit === "chests" ? 1 : 9;
          const name = t(copy[unit], language);
          return (
            <div
              key={unit}
              className="flex min-w-0 items-center gap-1 rounded-[10px] border border-edge bg-card px-1.5 py-1"
            >
              <StepperButton
                kind="decrease"
                label={`${t(copy.decrease, language)} ${name}`}
                disabled={!onGoldChange || amount === 0}
                onClick={() => onGoldChange?.(unit, amount - 1)}
              />
              <span className="flex min-w-0 flex-1 flex-col items-center">
                <span className="font-mono text-[17px] font-bold leading-none text-bone">
                  {amount}
                </span>
                <span className="max-w-full truncate font-display text-[8px] font-bold uppercase tracking-[0.1em] text-gold">
                  {name}
                </span>
              </span>
              <StepperButton
                kind="increase"
                label={`${t(copy.increase, language)} ${name}`}
                disabled={!onGoldChange || amount === max}
                onClick={() => onGoldChange?.(unit, amount + 1)}
              />
            </div>
          );
        })}
      </aside>
    );
  }
  return (
    // The bottom margin keeps the floating dice button off the last counter.
    <aside
      aria-label={t(copy.gold, language)}
      className="mb-14 flex min-h-0 w-[150px] flex-none flex-col gap-2 overflow-y-auto rounded-[14px] border border-gold-dim bg-field p-2"
    >
      <SectionTitle>{t(copy.gold, language)}</SectionTitle>
      {GOLD_UNITS.map((unit) => {
        const amount = gold[unit] ?? 0;
        const max = unit === "chests" ? 1 : 9;
        const name = t(copy[unit], language);
        return (
          <div
            key={unit}
            className="flex flex-1 flex-col justify-center gap-2 rounded-xl border border-edge bg-card p-2"
          >
            <div className="flex flex-col items-center gap-1">
              <svg
                aria-hidden="true"
                width="34"
                height="34"
                viewBox="0 0 48 48"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-gold"
              >
                {GOLD_ART[unit]}
              </svg>
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
                {name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <StepperButton
                kind="decrease"
                label={`${t(copy.decrease, language)} ${name}`}
                disabled={!onGoldChange || amount === 0}
                onClick={() => onGoldChange?.(unit, amount - 1)}
              />
              <span className="flex-1 text-center font-mono text-2xl font-bold leading-none text-bone">
                {amount}
              </span>
              <StepperButton
                kind="increase"
                label={`${t(copy.increase, language)} ${name}`}
                disabled={!onGoldChange || amount === max}
                onClick={() => onGoldChange?.(unit, amount + 1)}
              />
            </div>
          </div>
        );
      })}
    </aside>
  );
}

/** A slot with nothing equipped: a dashed card the size of the others. */
function EmptySlotCard({ slot, text }: { slot: string; text: string }) {
  return (
    <div
      data-empty-slot
      className="flex min-h-0 flex-[0_0_clamp(264px,30%,340px)] snap-start flex-col items-center max-[900px]:flex-[0_0_100%] justify-center gap-1.5 rounded-[18px] border border-dashed border-edge px-4 text-center"
    >
      <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
        {slot}
      </span>
      <span className="text-sm text-mist">{text}</span>
    </div>
  );
}

/**
 * The Inventory tab (prototype SPEC section 9.6): equipped items and carried
 * items as cards in a carousel, with gold beside it. An equipped item appears
 * only under Equipped.
 */
export function InventorySection({
  language,
  character,
  equipment,
  onEquip,
  onUnequip,
  onStartingSupplyRemove,
  onGoldChange,
  narrow = false,
}: {
  /** Phone layout: gold is a strip above the carousel. */
  narrow?: boolean;
  language: Language;
  character: PlayerCharacterSheet;
  equipment: readonly PlayerEquipmentItem[];
  onEquip: (item: PlayerEquipmentItem) => void;
  onUnequip: (item: PlayerEquipmentItem) => void;
  onStartingSupplyRemove?: (supplyId: string) => void;
  onGoldChange?: (unit: GoldUnit, value: number) => void;
}) {
  const [view, setView] = useState<InventoryView>("equipped");
  const [openId, setOpenId] = useState<string | null>(null);
  const inventory: InventoryEntry[] =
    character.inventory ??
    equipment.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      features: item.features,
      equipmentInstanceId: item.id,
      equippedSlot: item.equippedSlot,
    }));
  const itemOf = (entry: InventoryEntry) =>
    equipment.find((candidate) => candidate.id === entry.equipmentInstanceId);
  const isEquipped = (entry: InventoryEntry) => {
    const item = itemOf(entry);
    return item ? item.equippedSlot != null : entry.equippedSlot != null;
  };
  const hasText = (entry: InventoryEntry) =>
    Boolean(entry.description) ||
    entry.features.length > 0 ||
    (itemOf(entry)?.effects.length ?? 0) > 0;
  const equipped = inventory.filter(isEquipped);
  const carried = inventory.filter((entry) => !isEquipped(entry));
  const opened = inventory.find((entry) => entry.id === openId);
  const openedItem = opened ? itemOf(opened) : undefined;
  const slotLabel = (slot: string | null | undefined) => {
    const found = SLOTS.find(([key]) => key === slot);
    return found ? t(found[1], language) : t(copy.equipped, language);
  };

  /** Label and value lines of a weapon or an armor. */
  const statLines = (item: PlayerEquipmentItem | undefined) => {
    if (!item) return [];
    const lines: [string, string][] = [];
    if (item.trait) {
      lines.push([
        t(copy.itemTrait, language),
        statLabel(item.trait, language),
      ]);
    }
    if (item.range) {
      lines.push([
        t(copy.itemRange, language),
        t(rangeCopy[item.range], language),
      ]);
    }
    if (item.damage) {
      lines.push([
        t(copy.itemDamage, language),
        [
          item.damage,
          item.damageType
            ? t(damageTypeCopy[item.damageType], language).toLowerCase()
            : undefined,
        ]
          .filter(Boolean)
          .join(" "),
      ]);
    }
    if (item.burden) {
      lines.push([
        t(copy.itemBurden, language),
        t(
          item.burden === "Two-Handed" ? copy.twoHanded : copy.oneHanded,
          language,
        ),
      ]);
    }
    if (item.baseThresholds) {
      lines.push([t(copy.itemBaseThresholds, language), item.baseThresholds]);
    }
    if (item.baseScore !== undefined) {
      lines.push([t(copy.itemBaseScore, language), String(item.baseScore)]);
    }
    return lines;
  };

  const itemCard = (entry: InventoryEntry, index: number, total: number) => {
    const item = itemOf(entry);
    const active = isEquipped(entry);
    const canEquip = item ? equipmentSlot(item) !== null : false;
    const lines = statLines(item);
    const eyebrow = [
      categoryLabel(entry.category, language),
      item?.tier ? `${t(copy.tier, language)} ${item.tier}` : undefined,
    ]
      .filter(Boolean)
      .join(" · ");
    const controls: ReactNode[] = [];
    if (canEquip && item) {
      controls.push(
        <CardActionButton
          key="equip"
          onClick={() => (active ? onUnequip(item) : onEquip(item))}
        >
          {t(active ? copy.unequip : copy.equip, language)}
        </CardActionButton>,
      );
    }
    if (entry.category === "Supply" && onStartingSupplyRemove) {
      controls.push(
        <CardActionButton
          key="supply"
          aria-label={`${t(copy.removeSupply, language)}: ${entry.name}`}
          onClick={() => onStartingSupplyRemove(entry.id)}
        >
          {t(copy.removeSupply, language)}
        </CardActionButton>,
      );
    }
    if (hasText(entry)) {
      controls.push(
        <CardActionButton
          key="detail"
          aria-haspopup="dialog"
          aria-label={`${t(copy.viewItem, language)}: ${entry.name}`}
          onClick={() => setOpenId(entry.id)}
        >
          {t(copy.viewItem, language)}
        </CardActionButton>,
      );
    }
    return (
      <SheetCard
        key={entry.id}
        name={entry.name}
        eyebrow={eyebrow}
        footer={`${
          active
            ? slotLabel(item?.equippedSlot ?? entry.equippedSlot)
            : t(copy.inventory, language)
        } · ${index + 1}/${total}`}
        controls={controls.length > 0 ? controls : undefined}
      >
        <div className="flex flex-col gap-2 whitespace-normal">
          {lines.length > 0 ? (
            <dl>
              {lines.map(([label, value]) => (
                <div key={label}>
                  <dt className="inline">{label}: </dt>
                  <dd className="inline text-bone">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {entry.description ? <p>{entry.description}</p> : null}
          {entry.features.map((feature) => (
            <div key={feature}>
              <ReactMarkdown>{feature}</ReactMarkdown>
            </div>
          ))}
        </div>
      </SheetCard>
    );
  };

  return (
    <>
      {character.gold && narrow ? (
        <GoldModule
          strip
          language={language}
          gold={character.gold}
          onGoldChange={onGoldChange}
        />
      ) : null}
      <CardCarousel
        language={language}
        label={t(
          view === "equipped" ? copy.trackEquipped : copy.trackInventory,
          language,
        )}
        resetKey={view}
        leading={
          <>
            <PillGroup
              label={t(copy.inventoryKind, language)}
              value={view}
              onChange={setView}
              options={[
                {
                  value: "equipped",
                  label: t(copy.equipped, language),
                  count: equipped.length,
                },
                {
                  value: "inventory",
                  label: t(copy.inventory, language),
                  count: carried.length,
                },
              ]}
            />
            {/* Where the player will obtain items (the market). No behavior yet. */}
            <button
              type="button"
              className="min-h-10 rounded-full border border-gold-dim px-[18px] font-display text-[11px] font-bold uppercase tracking-[0.12em] text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
            >
              {t(copy.inventoryManagement, language)}
            </button>
          </>
        }
        aside={
          character.gold && !narrow ? (
            <GoldModule
              language={language}
              gold={character.gold}
              onGoldChange={onGoldChange}
            />
          ) : undefined
        }
      >
        {view === "equipped"
          ? [
              ...equipped.map((entry, index) =>
                itemCard(entry, index, equipped.length),
              ),
              // A slot with nothing in it still shows where an item would go.
              ...SLOTS.filter(
                ([slot]) =>
                  !equipment.some((item) => item.equippedSlot === slot),
              ).map(([slot, label]) => (
                <EmptySlotCard
                  key={`empty-${slot}`}
                  slot={t(label, language)}
                  text={t(copy.emptySlot, language)}
                />
              )),
            ]
          : carried.map((entry, index) =>
              itemCard(entry, index, carried.length),
            )}
      </CardCarousel>

      {opened ? (
        <FloatingModule
          eyebrow={categoryLabel(opened.category, language)}
          title={opened.name}
          closeLabel={t(copy.closeItem, language)}
          onClose={() => setOpenId(null)}
        >
          <div className="space-y-3 text-[14.5px] leading-[1.35] text-vellum">
            {statLines(openedItem).length > 0 ? (
              <dl>
                {statLines(openedItem).map(([label, value]) => (
                  <div key={label}>
                    <dt className="inline">{label}: </dt>
                    <dd className="inline text-bone">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {opened.description ? <p>{opened.description}</p> : null}
            {opened.features.map((feature) => (
              <div key={feature}>
                <ReactMarkdown>{feature}</ReactMarkdown>
              </div>
            ))}
            {openedItem && openedItem.effects.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {openedItem.effects.map((effect) => (
                  <li
                    key={effect.id}
                    className="rounded-lg border border-gold-dim bg-gold/10 px-2 py-1 text-xs text-gold-bright"
                  >
                    {effectSummary(effect, language)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </FloatingModule>
      ) : null}
    </>
  );
}
