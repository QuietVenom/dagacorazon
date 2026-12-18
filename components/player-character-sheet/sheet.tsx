"use client";

import { InventorySection } from "@/components/player-character-sheet/inventory-section";
import { useMemo, useState, type ReactNode } from "react";
import type { EquipmentEffect } from "@/lib/equipment-effects";
import {
  resolvePlayerCharacterStats,
  type PlayerEquipmentItem,
} from "@/lib/player-character";
import {
  getActiveBeastform,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import {
  applyPlayerResourceChange,
  getPlayerResourceError,
} from "@/lib/player-resource";
import { requestCardRoll, requestCardRollBonus } from "@/lib/card-roll-bridge";
import type { CardRollRequest } from "@/lib/card-runtime";
import { sheetExperienceRoll, withRollEdges } from "@/lib/sheet-rolls";
import {
  BreakdownControl,
  BreakdownProvider,
} from "@/components/player-character-sheet/breakdown-module";
import { clampScars } from "@/lib/player-scars";
import type { PlayerConditionKey } from "@/lib/player-conditions";
import { cardActionErrorText } from "@/lib/card-ui";
import { resourceLanguage, t } from "@/lib/i18n-core";
import { useDocumentFlag } from "@/lib/use-document-flag";
import {
  ActionModule,
  TraitsModule,
} from "@/components/player-character-sheet/action-modules";
import { CharacterDetails } from "@/components/player-character-sheet/details-section";
import { FeatureTextList } from "@/components/player-character-sheet/equipment-sections";
import {
  CompactStateModule,
  ExperiencesBox,
  StateModule,
  stateControlClass,
} from "@/components/player-character-sheet/state-module";
import {
  equipmentSlot,
  sourceShortName,
} from "@/components/player-character-sheet/presentation";
import { copy } from "@/components/player-character-sheet/copy";
import { copy as cardsCopy } from "@/components/character-cards/copy";
import { BEASTBOUND_FOUNDATION_DEFINITION_ID } from "@/lib/ranger-companion";
import { DownloadPdf } from "@/components/player-character-sheet/download-pdf";
import {
  Toast,
  ToastRegion,
} from "@/components/ui/toast";
import { SHEET_VAULT_SLOT_ID } from "@/components/character-cards/slot-portal";
import {
  GoldFrame,
  PillGroup,
} from "@/components/ui/primitives";
import {
  DamageCalculatorControl,
  appliedDamageText,
} from "@/components/player-character-sheet/damage-calculator";
import type { PlayerCharacterSheetProps } from "@/components/player-character-sheet/types";
import {
  resolveSheetTab,
  sheetPanelId,
  sheetTabId,
  SheetTabBar,
  SheetViewBar,
  useNarrowSheet,
  type SheetTab,
  type SheetView,
} from "@/components/player-character-sheet/tabs";
import type {
  PlayerResource,
  PlayerResourceOperation,
} from "@/lib/player-resource";

export function PlayerCharacterSheet({
  language,
  character,
  cards = [],
  companion = null,
  cardsContent,
  restControl,
  subtitle,
  assessment,
  tab,
  onTabChange,
  editHref,
  onCharacterChange,
  onStartingSupplyRemove,
  inventoryManagement,
  onGoldChange,
}: PlayerCharacterSheetProps) {
  const [localEquipment, setLocalEquipment] = useState(character.equipment);
  const [localMarked, setLocalMarked] = useState(character.marked);
  const [localConditions, setLocalConditions] = useState(character.conditions ?? []);
  const [localScars, setLocalScars] = useState(character.scars ?? 0);
  const [equipmentError, setEquipmentError] = useState<string | null>(null);
  const [damageNotice, setDamageNotice] = useState<string | null>(null);
  const controlled = onCharacterChange !== undefined;
  const equipment = controlled ? character.equipment : localEquipment;
  const marked = controlled ? character.marked : localMarked;
  const controlledConditions = character.conditions;
  const currentCharacter = useMemo(
    () => ({
      ...character,
      equipment,
      marked,
      conditions: controlled ? (controlledConditions ?? []) : localConditions,
      scars: controlled ? (character.scars ?? 0) : localScars,
    }),
    [character, equipment, marked, controlled, controlledConditions, localConditions, localScars],
  );
  const changeConditions = (next: PlayerConditionKey[]) => {
    if (onCharacterChange) onCharacterChange({ ...currentCharacter, conditions: next });
    else setLocalConditions(next);
  };
  const stats = useMemo(
    () =>
      cards.length > 0
        ? resolvePlayerCharacterStatsWithCards(currentCharacter, cards)
        : resolvePlayerCharacterStats(currentCharacter),
    [cards, currentCharacter],
  );
  /** A scar crosses out a Hope slot: Hope held in that slot is lost. */
  const changeScars = (next: number) => {
    const scars = clampScars(next);
    const lost = scars - currentCharacter.scars;
    const hope = Math.min(
      marked.hope,
      Math.max(0, stats.maxHope.value - Math.max(0, lost)),
    );
    if (onCharacterChange) {
      onCharacterChange({
        ...currentCharacter,
        scars,
        marked: { ...marked, hope },
      });
    } else {
      setLocalScars(scars);
      setLocalMarked({ ...marked, hope });
    }
  };
  const activeWeapons = equipment.filter(
    (item) =>
      item.equippedSlot === "primary" || item.equippedSlot === "secondary",
  );
  const activeBeastform =
    cards.length > 0 ? getActiveBeastform(cards, currentCharacter, resourceLanguage(language)) : undefined;

  const updateEquipment = (
    update: (current: PlayerEquipmentItem[]) => PlayerEquipmentItem[],
  ) => {
    const next = update(equipment);
    if (onCharacterChange) {
      onCharacterChange({ ...character, equipment: next, marked });
    } else {
      setLocalEquipment(next);
    }
  };
  const equip = (item: PlayerEquipmentItem) => {
    const slot = equipmentSlot(item);
    if (!slot) return;
    const otherWeapon = equipment.find((candidate) =>
      candidate.id !== item.id &&
      candidate.equippedSlot === (slot === "primary" ? "secondary" : "primary"),
    );
    if (slot !== "armor" && otherWeapon &&
      (item.burden === "Two-Handed" || otherWeapon.burden === "Two-Handed")) {
      setEquipmentError(t(copy.handsOccupied, language));
      return;
    }
    setEquipmentError(null);
    updateEquipment((current) =>
      current.map((candidate) => ({
        ...candidate,
        equippedSlot:
          candidate.id === item.id
            ? slot
            : candidate.equippedSlot === slot
              ? null
              : candidate.equippedSlot,
      })),
    );
  };
  const unequip = (item: PlayerEquipmentItem) => {
    setEquipmentError(null);
    updateEquipment((current) =>
      current.map((candidate) =>
        candidate.id === item.id
          ? { ...candidate, equippedSlot: null }
          : candidate,
      ),
    );
  };
  const changeItemSwitch = (
    item: PlayerEquipmentItem,
    switchId: string,
    on: boolean,
  ) =>
    updateEquipment((current) =>
      current.map((candidate) => {
        if (candidate.id !== item.id) return candidate;
        const others = (candidate.switchesOn ?? []).filter((id) => id !== switchId);
        return { ...candidate, switchesOn: on ? [...others, switchId] : others };
      }),
    );
  const activateResource = (
    effect: Extract<EquipmentEffect, { kind: "resource" }>,
  ) => {
    const next = applyPlayerResourceChange(
      currentCharacter,
      effect.resource,
      effect.operation,
      effect.amount,
      stats,
    );
    if (onCharacterChange) onCharacterChange(next);
    else setLocalMarked(next.marked);
  };
  const hopeAvailable =
    getPlayerResourceError(currentCharacter, "hope", "spend", 1, stats) === undefined;
  /** Spends the Hope an Experience costs and adds it to the prepared roll. */
  // Every Duality Roll leaves with the advantage or disadvantage the Sheet's
  // state gives it; the player changes it in the dice interface.
  const prepared = (request: CardRollRequest) =>
    withRollEdges(request, stats, (source) => sourceShortName(source, language));
  const roll = (request: CardRollRequest) => requestCardRoll(prepared(request));
  const applyExperience = (
    experience: (typeof currentCharacter)["experiences"][number],
  ) => {
    const error = getPlayerResourceError(currentCharacter, "hope", "spend", 1, stats);
    if (error) {
      setEquipmentError(cardActionErrorText(error, language));
      return;
    }
    setEquipmentError(null);
    const next = applyPlayerResourceChange(currentCharacter, "hope", "spend", 1, stats);
    if (onCharacterChange) onCharacterChange(next);
    else setLocalMarked(next.marked);
    const bonus = {
      id: experience.id,
      label: experience.name,
      value: experience.modifier,
    };
    requestCardRollBonus({
      bonus,
      fallback: prepared(
        sheetExperienceRoll({ characterId: currentCharacter.id, bonus }),
      ),
    });
  };
  /** Marks what the damage calculator worked out, as a press on `−/+` does. */
  const damageControl = (cellClass: string) => (
    <DamageCalculatorControl
      language={language}
      character={currentCharacter}
      stats={stats}
      className={cellClass}
      onApply={(applied) => {
        if (onCharacterChange) onCharacterChange(applied.character);
        else setLocalMarked(applied.character.marked);
        setDamageNotice(appliedDamageText(applied, language));
      }}
    />
  );
  const changeVital = (
    resource: PlayerResource,
    operation: PlayerResourceOperation,
  ) => {
    try {
      const next = applyPlayerResourceChange(
        currentCharacter,
        resource,
        operation,
        1,
        stats,
      );
      if (onCharacterChange) onCharacterChange(next);
      else setLocalMarked(next.marked);
    } catch {
      // Out of bounds: the step controls are disabled at the limits.
    }
  };

  const hasCompanion = cards.some(
    (card) => card.definitionId === BEASTBOUND_FOUNDATION_DEFINITION_ID,
  );
  const narrow = useNarrowSheet();
  // The phone layout adds a view for traits and attacks, and opens on it.
  const availableTabs: SheetTab[] = [
    ...(narrow ? (["action"] as const) : []),
    "cards",
    "inventory",
    "vault",
    "details",
    ...(hasCompanion ? (["companion"] as const) : []),
  ];
  // A tab picked here wins until the URL names a different one.
  const [picked, setPicked] = useState<{ from: string | null; tab: SheetTab } | null>(null);
  const requested = tab ?? null;
  // The host may write the pick to the URL, and it writes Cards as "no tab".
  // So the pick stands while the URL names nothing, the tab it had when the
  // pick was made, or the picked tab itself. Without the first case, picking
  // Cards on a phone from any view but Action fell back to Action.
  const pickStands =
    picked !== null &&
    (requested === null ||
      requested === picked.from ||
      requested === picked.tab);
  const activeTab = resolveSheetTab(
    pickStands ? picked.tab : requested,
    availableTabs,
  );
  const selectTab = (next: SheetTab) => {
    setPicked({ from: requested, tab: next });
    onTabChange?.(next);
  };
  // Lets the page chrome (the site footer) step aside for the fixed shell.
  useDocumentFlag("sheetShell");

  const panelProps = (candidate: SheetTab) => ({
    role: "tabpanel" as const,
    id: sheetPanelId(candidate),
    "aria-labelledby": sheetTabId(candidate),
    "data-active": activeTab === candidate,
  });
  const panelClass = (candidate: SheetTab, base: string) =>
    activeTab === candidate ? base : `${base} hidden`;
  // A carousel fills the Cards area; other tabs scroll inside it.
  // On a phone the panel is the one vertical scroller: its cards keep a
  // minimum height instead of shrinking to what is left of the screen.
  const carouselPanel =
    "flex min-h-0 min-w-0 flex-1 flex-col max-desk:overflow-y-auto";
  const scrollPanel = "min-h-0 min-w-0 flex-1 sheet-fixed:overflow-y-auto";

  // ARCHITECTURE EXCEPTION: rule 9. This file was past 400 lines and gained
  // the wiring of the damage calculator and of Download PDF. It is split by
  // `code-refactor-program`. Approved by the owner, 2026-12-17.
  const downloadPdf = (
    <DownloadPdf
      language={language}
      character={currentCharacter}
      cards={cards}
      companion={companion}
    />
  );
  const rest = restControl ?? (
    <details className="group/rest relative flex-1">
      <summary
        className={`${stateControlClass.accent} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
      >
        {t(copy.rest, language)}
      </summary>
      <div
        id="sheet-rest-slot"
        className="absolute right-0 top-full z-40 mt-2 flex w-[min(18rem,calc(100vw-2rem))] flex-col gap-2 rounded-card border border-gold-dim bg-ink p-3 shadow-xl empty:hidden"
      />
    </details>
  );
  const traits = (
    <TraitsModule
      language={language}
      characterId={currentCharacter.id}
      stats={stats}
      onRoll={roll}
      compact={narrow}
    />
  );
  const action = (
    <ActionModule
      language={language}
      character={currentCharacter}
      cards={cards}
      stats={stats}
      activeWeapons={activeWeapons}
      activeBeastform={activeBeastform}
      onActivateResource={activateResource}
      onUnavailable={setEquipmentError}
      onRoll={roll}
      onConditionsChange={changeConditions}
      compact={narrow}
    />
  );
  const breakdown = (
    <BreakdownControl language={language} className="w-full justify-center" />
  );
  // The tab panels are the same in both layouts.
  const panels = (
    <>
      <section {...panelProps("cards")} className={panelClass("cards", carouselPanel)}>
        {cardsContent ?? (
          <div className="min-h-0 overflow-y-auto">
            <FeatureTextList language={language} character={currentCharacter} />
          </div>
        )}
      </section>
      <section {...panelProps("inventory")} className={panelClass("inventory", `${carouselPanel} gap-2.5`)}>
        <InventorySection
          language={language}
          character={currentCharacter}
          equipment={equipment}
          onEquip={equip}
          onUnequip={unequip}
          onSwitchChange={changeItemSwitch}
          onStartingSupplyRemove={onStartingSupplyRemove}
          onGoldChange={onGoldChange}
          management={inventoryManagement}
          narrow={narrow}
        />
      </section>
      <section {...panelProps("details")} className={panelClass("details", carouselPanel)}>
        <CharacterDetails language={language} character={currentCharacter} />
        {narrow ? (
          <p className="flex-none pt-2 text-xs text-mist">
            {subtitle ?? t(copy.localCharacter, language)}
          </p>
        ) : null}
      </section>
      <section {...panelProps("vault")} className={panelClass("vault", carouselPanel)}>
        {/* The card workspace portals the Vault carousel in here. */}
        <div id={SHEET_VAULT_SLOT_ID} className="flex min-h-0 flex-1 flex-col max-desk:flex-none" />
      </section>
      {hasCompanion ? (
        <section
          {...panelProps("companion")}
          className={panelClass("companion", narrow ? scrollPanel : carouselPanel)}
        >
          <div
            id="sheet-companion-slot"
            className="flex min-h-0 flex-1 flex-col"
          />
        </section>
      ) : null}
    </>
  );
  const toasts = (
    <ToastRegion>
      {equipmentError ? (
        <Toast
          key={equipmentError}
          tone="error"
          dismissLabel={t(cardsCopy.noticeDismiss, language)}
          onDismiss={() => setEquipmentError(null)}
        >
          <p>{equipmentError}</p>
        </Toast>
      ) : null}
      {damageNotice ? (
        <Toast
          key={damageNotice}
          dismissLabel={t(cardsCopy.noticeDismiss, language)}
          onDismiss={() => setDamageNotice(null)}
        >
          <p>{damageNotice}</p>
        </Toast>
      ) : null}
    </ToastRegion>
  );
  /** Every number of the Sheet opens the same breakdown module. */
  const withBreakdown = (sheet: ReactNode) => (
    <BreakdownProvider
      language={language}
      character={currentCharacter}
      cards={cards}
      stats={stats}
      activeWeapons={activeWeapons}
      activeBeastform={activeBeastform}
      onScarsChange={changeScars}
    >
      {sheet}
    </BreakdownProvider>
  );
  const shellClass =
    "flex flex-col bg-abyss text-bone sheet-fixed:h-[calc(100dvh-var(--spacing-site-nav))] sheet-fixed:overflow-hidden";

  if (narrow) {
    // Phone layout: the State block on top, one view at a time, and the bar
    // of views at the bottom. Details and the Companion share the last view.
    const view: SheetView =
      activeTab === "details" || activeTab === "companion" ? "more" : activeTab;
    const views = (
      [
        { view: "action", tab: "action" },
        { view: "cards", tab: "cards" },
        { view: "inventory", tab: "inventory" },
        { view: "vault", tab: "vault" },
        { view: "more", tab: activeTab === "companion" ? "companion" : "details" },
      ] as const
    ).map((item) => ({ ...item }));
    return withBreakdown(
      <div id="sheet" data-layout="phone" className={shellClass}>
        <div className="flex-none px-2.5 pt-2.5">
          <CompactStateModule
            language={language}
            character={currentCharacter}
            stats={stats}
            marked={marked}
            editHref={editHref}
            assessment={assessment}
            onVitalChange={changeVital}
            restControl={rest}
            identityAction={downloadPdf}
            damageControl={damageControl(
              "w-11 rounded-md pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0 pointer-coarse:after:content-['']",
            )}
          />
        </div>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col px-2.5 pb-2.5 pt-5">
          <GoldFrame
            as="section"
            aria-label={t(cardsCopy.cardsArea, language)}
            className="flex min-h-0 flex-1 flex-col gap-2 p-2.5"
          >
            <section
              {...panelProps("action")}
              className={panelClass(
                "action",
                "flex min-h-0 min-w-0 flex-1 flex-col gap-1.5 sheet-fixed:overflow-y-auto",
              )}
            >
              {traits}
              {action}
              <ExperiencesBox
                language={language}
                character={currentCharacter}
                onUse={applyExperience}
                hopeAvailable={hopeAvailable}
              />
              <div className="flex-none">{breakdown}</div>
            </section>
            {view === "more" && hasCompanion ? (
              <div className="flex-none">
                <PillGroup
                  label={t(copy.moreKind, language)}
                  value={activeTab === "companion" ? "companion" : "details"}
                  onChange={selectTab}
                  options={[
                    { value: "details", label: t(copy.tabDetails, language) },
                    { value: "companion", label: t(copy.tabCompanion, language) },
                  ]}
                />
              </div>
            ) : null}
            {panels}
          </GoldFrame>
        </main>
        <SheetViewBar
          language={language}
          views={views}
          active={view}
          onSelect={selectTab}
        />
        {toasts}
      </div>,
    );
  }

  return withBreakdown(
    <div id="sheet" data-layout="desktop" className={shellClass}>
      {/* 20 px between frames: their corner diamonds reach 6 px past each
          edge, so a smaller gap makes neighbours touch. */}
      <div className="grid min-h-0 flex-1 grid-cols-[364px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col pb-4 pl-3.5 pt-3.5">
          <StateModule
            language={language}
            character={currentCharacter}
            stats={stats}
            marked={marked}
            subtitle={subtitle}
            editHref={editHref}
            assessment={assessment}
            onVitalChange={changeVital}
            onUseExperience={applyExperience}
            restControl={rest}
            identityAction={downloadPdf}
            breakdownControl={breakdown}
            damageControl={damageControl("w-7 rounded-[4px_8px_8px_4px]")}
          />
        </aside>

        <main className="flex min-h-0 min-w-0 flex-col gap-5 pb-4 pl-5 pr-4 pt-3.5">
          {traits}
          {action}
          <GoldFrame
            as="section"
            aria-label={t(cardsCopy.cardsArea, language)}
            className="flex min-h-0 flex-1 flex-col gap-2.5 p-3"
          >
            <SheetTabBar
              language={language}
              tabs={availableTabs}
              active={activeTab}
              onSelect={selectTab}
            />
            {panels}
          </GoldFrame>
        </main>
      </div>
      {toasts}
    </div>,
  );
}
