"use client";

import {
  CUSTOM_OBJECT_DESCRIPTION_LIMIT,
  CUSTOM_OBJECT_NAME_LIMIT,
} from "@/lib/player-custom-objects";
import { useMemo, useState, useId } from "react";
import ReactMarkdown from "react-markdown";
import { listEquipment } from "@/lib/equipment-catalog";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { PlayerEquipmentItem } from "@/lib/player-character";
import { FloatingModule } from "@/components/ui/floating-module";
import { PillGroup } from "@/components/ui/primitives";
import {
  copy,
  damageTypeCopy,
  rangeCopy,
} from "@/components/player-character-sheet/copy";
import { statLabel } from "@/components/player-character-sheet/presentation";

type Category = PlayerEquipmentItem["category"];

/** Catalogue categories in the order the filter offers them. */
/** Catalogue items on one page of the list. */
const PAGE_SIZE = 10;

const pageButtonClass =
  "min-h-11 rounded-full border border-gold-dim px-4 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-gold-dim disabled:hover:bg-transparent";

const CATEGORY_COPY = {
  "Physical Weapon": copy.categoryPhysicalWeapon,
  "Magic Weapon": copy.categoryMagicWeapon,
  "Secondary Weapon": copy.categorySecondaryWeapon,
  Armor: copy.categoryArmor,
  Wheelchair: copy.categoryWheelchair,
  Consumable: copy.categoryConsumable,
  Loot: copy.categoryLoot,
  Other: copy.categoryOther,
} satisfies Record<Category, { en: string; es: string; pt: string }>;

const formLabelClass =
  "font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";
const formFieldClass =
  "w-full rounded-[10px] border border-edge bg-field px-3 text-base text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-invalid:border-blood-bright";

const filterLabelClass =
  "w-20 flex-none font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";

/** Lowercase, without accents, so "pocion" finds "Poción". */
const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/**
 * Every item of the game, to add to the character's inventory. It only lists,
 * filters, and asks the host to add; the host owns the rule and reports the
 * result. It stays open after adding, so several items can be added in a row.
 */
export function InventoryManager({
  language,
  ownedCounts,
  onAdd,
  onAddCustom,
  customObjectsFull = false,
  onClose,
}: {
  /** Adds an object of the table's own: a name and a description. */
  onAddCustom?: (object: { name: string; description: string }) => void;
  /** The character already carries the most custom objects. */
  customObjectsFull?: boolean;
  language: Language;
  /** Copies the character already carries, by catalogue item. */
  ownedCounts: ReadonlyMap<string, number>;
  onAdd: (definitionId: string) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [tier, setTier] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customError, setCustomError] = useState(false);
  const nameId = useId();
  const descriptionId = useId();
  const nameErrorId = useId();
  const addCustom = () => {
    if (customName.trim() === "") {
      setCustomError(true);
      return;
    }
    onAddCustom?.({ name: customName, description: customDescription });
    // Ready for the next one: the module stays open.
    setCustomName("");
    setCustomDescription("");
    setCustomError(false);
  };

  const catalog = useMemo(
    () =>
      listEquipment(resourceLanguage(language)).map((item) => ({
        ...item,
        // The catalogue item, not a carried copy.
        definitionId: item.id,
      })),
    [language],
  );
  const categories = useMemo(
    () =>
      (Object.keys(CATEGORY_COPY) as Category[]).filter((key) =>
        catalog.some((item) => item.category === key),
      ),
    [catalog],
  );
  const tiers = useMemo(
    () =>
      [...new Set(catalog.flatMap((item) => (item.tier ? [item.tier] : [])))].sort(
        (a, b) => a - b,
      ),
    [catalog],
  );
  const needle = fold(query.trim());
  const shown = catalog.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (tier === 0 || item.tier === tier) &&
      (needle === "" || fold(item.name).includes(needle)),
  );
  // The catalogue is long: the list shows one page at a time.
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageItems = shown.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE,
  );
  /** A new search or filter starts again at the first page. */
  const narrowing =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value);
      setPage(0);
    };
  const selected = shown.find((item) => item.id === selectedId);
  const categoryLabel = (key: Category) => t(CATEGORY_COPY[key], language);
  const tierLabel = (value: number) => `${t(copy.tier, language)} ${value}`;
  const carried = (id: string) => ownedCounts.get(id) ?? 0;

  const lines = (item: (typeof catalog)[number]) => {
    const rows: [string, string][] = [];
    if (item.trait) rows.push([t(copy.itemTrait, language), statLabel(item.trait, language)]);
    if (item.range) rows.push([t(copy.itemRange, language), t(rangeCopy[item.range], language)]);
    if (item.damage) {
      rows.push([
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
      rows.push([
        t(copy.itemBurden, language),
        t(item.burden === "Two-Handed" ? copy.twoHanded : copy.oneHanded, language),
      ]);
    }
    if (item.baseScore != null) rows.push([t(copy.armor, language), String(item.baseScore)]);
    if (item.baseThresholds) {
      rows.push([t(copy.damageThresholds, language), item.baseThresholds]);
    }
    return rows;
  };

  return (
    <FloatingModule
      eyebrow={t(copy.inventory, language)}
      title={t(copy.inventoryManagement, language)}
      closeLabel={t(copy.closeInventoryManager, language)}
      onClose={onClose}
      size="xl"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-ash">
          {t(copy.inventoryManagerHelp, language)}
        </p>
        {onAddCustom ? (
          <button
            type="button"
            data-custom-object-open
            aria-pressed={creating}
            onClick={() => setCreating(!creating)}
            className={pageButtonClass}
          >
            {t(creating ? copy.customObjectBack : copy.customObjectNew, language)}
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <label className="flex flex-col gap-1">
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
            {t(copy.inventorySearch, language)}
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => narrowing(setQuery)(event.target.value)}
            className="min-h-11 rounded-[10px] border border-edge bg-field px-3 text-base text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className={filterLabelClass}>
            {t(copy.inventoryCategory, language)}
          </span>
          <PillGroup
            size="sm"
            label={t(copy.inventoryFilterCategory, language)}
            value={category}
            onChange={narrowing(setCategory)}
            options={[
              { value: "all", label: t(copy.inventoryAll, language) },
              ...categories.map((key) => ({ value: key, label: categoryLabel(key) })),
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className={filterLabelClass}>
            {t(copy.tier, language)}
          </span>
          <PillGroup
            size="sm"
            label={t(copy.inventoryFilterTier, language)}
            value={tier}
            onChange={narrowing(setTier)}
            options={[
              { value: 0, label: t(copy.inventoryAll, language) },
              ...tiers.map((value) => ({ value, label: String(value) })),
            ]}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section
          aria-label={t(copy.inventoryResults, language)}
          className="min-w-0 rounded-[14px] border border-gold-dim bg-field p-3"
        >
          <h3 className="flex items-baseline justify-between gap-2 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
            {t(copy.inventoryResults, language)}
            <span className="font-mono text-xs tracking-normal text-ash">
              {shown.length}
            </span>
          </h3>
          {shown.length === 0 ? (
            <p className="mt-3 rounded-[10px] border border-dashed border-edge p-3 text-sm text-mist">
              {t(copy.inventoryNoMatch, language)}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pageItems.map((item) => {
                const isSelected = item.id === selectedId;
                const count = carried(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-inventory-option={item.id}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(item.id)}
                      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
                        isSelected
                          ? "border-gold bg-gold/10 text-bone"
                          : "border-edge bg-card-face text-ash hover:border-gold-dim hover:text-bone"
                      }`}
                    >
                      <span className="min-w-0 wrap-break-word font-semibold">
                        {item.name}
                      </span>
                      <span className="shrink-0 text-right text-xs text-mist">
                        {categoryLabel(item.category)}
                        {item.tier ? ` · ${tierLabel(item.tier)}` : ""}
                        {count > 0 ? (
                          <span className="ml-2 rounded-full border border-gold-dim px-1.5 py-px text-gold">
                            ×{count}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {pageCount > 1 ? (
            <nav
              aria-label={t(copy.inventoryResults, language)}
              data-inventory-pages={pageCount}
              className="mt-3 flex items-center justify-between gap-2"
            >
              <button
                type="button"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
                className={pageButtonClass}
              >
                {t(copy.previousPage, language)}
              </button>
              <span aria-live="polite" className="text-center font-mono text-xs text-ash">
                {t(copy.pageOf, language)
                  .replace("{page}", String(currentPage + 1))
                  .replace("{total}", String(pageCount))}
              </span>
              <button
                type="button"
                disabled={currentPage >= pageCount - 1}
                onClick={() => setPage(currentPage + 1)}
                className={pageButtonClass}
              >
                {t(copy.nextPage, language)}
              </button>
            </nav>
          ) : null}
        </section>

        {/* First on a phone, so the chosen item is not under a long list. */}
        <section
          aria-label={
            creating
              ? t(copy.customObjectNew, language)
              : (selected?.name ?? t(copy.inventoryPick, language))
          }
          className="order-first min-w-0 lg:sticky lg:top-0 lg:order-none lg:self-start"
        >
          {creating ? (
            <form
              data-custom-object-form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                addCustom();
              }}
              className="flex flex-col gap-3 rounded-[14px] border border-gold-dim bg-card-face p-4"
            >
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                {t(copy.customObject, language)}
              </p>
              <p className="text-sm leading-relaxed text-ash">
                {t(copy.customObjectHelp, language)}
              </p>
              <label htmlFor={nameId} className={formLabelClass}>
                {t(copy.customObjectName, language)}
              </label>
              <input
                id={nameId}
                value={customName}
                maxLength={CUSTOM_OBJECT_NAME_LIMIT}
                aria-invalid={customError || undefined}
                aria-describedby={customError ? nameErrorId : undefined}
                onChange={(event) => {
                  setCustomName(event.target.value);
                  setCustomError(false);
                }}
                className={`${formFieldClass} min-h-11`}
              />
              {customError ? (
                <p id={nameErrorId} role="alert" className="text-sm text-blood-bright">
                  {t(copy.customObjectNameRequired, language)}
                </p>
              ) : null}
              <label htmlFor={descriptionId} className={formLabelClass}>
                {t(copy.customObjectDescription, language)}
              </label>
              <textarea
                id={descriptionId}
                value={customDescription}
                maxLength={CUSTOM_OBJECT_DESCRIPTION_LIMIT}
                rows={4}
                onChange={(event) => setCustomDescription(event.target.value)}
                className={`${formFieldClass} py-2`}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  data-custom-object-add
                  aria-disabled={customObjectsFull || undefined}
                  onClick={(event) => {
                    if (customObjectsFull) event.preventDefault();
                  }}
                  className="min-h-11 rounded-[10px] border border-gold bg-gold/14 px-4 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40"
                >
                  {t(copy.inventoryAdd, language)}
                </button>
                {customObjectsFull ? (
                  <span className="text-sm text-ash">
                    {t(copy.customObjectLimit, language)}
                  </span>
                ) : null}
              </div>
            </form>
          ) : selected ? (
            <div className="rounded-[14px] border border-gold-dim bg-card-face p-4">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                {categoryLabel(selected.category)}
                {selected.tier ? ` · ${tierLabel(selected.tier)}` : ""}
              </p>
              <h3 className="mt-1 wrap-break-word font-display text-lg font-bold text-bone">
                {selected.name}
              </h3>
              <div className="mt-2 flex flex-col gap-2 text-[15px] leading-relaxed text-ash">
                {lines(selected).length > 0 ? (
                  <dl>
                    {lines(selected).map(([label, value]) => (
                      <div key={label}>
                        <dt className="inline">{label}: </dt>
                        <dd className="inline text-bone">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {selected.description ? <p>{selected.description}</p> : null}
                {selected.features.map((feature) => (
                  <div key={feature}>
                    <ReactMarkdown>{feature}</ReactMarkdown>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-inventory-add
                  onClick={() => onAdd(selected.id)}
                  className="min-h-11 rounded-[10px] border border-gold bg-gold/14 px-4 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
                >
                  {t(copy.inventoryAdd, language)}
                </button>
                <span aria-live="polite" className="text-sm text-ash">
                  {carried(selected.id) > 0
                    ? t(copy.inventoryCarried, language).replace(
                        "{count}",
                        String(carried(selected.id)),
                      )
                    : ""}
                </span>
              </div>
            </div>
          ) : (
            <p className="rounded-[14px] border border-dashed border-edge p-4 text-sm text-mist">
              {t(copy.inventoryPick, language)}
            </p>
          )}
        </section>
      </div>
    </FloatingModule>
  );
}
