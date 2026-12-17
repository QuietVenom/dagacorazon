"use client";

import { CardCarousel } from "@/components/character-cards/card-carousel";
import { SheetCardEntry } from "@/components/character-cards/sheet-card";
import {
  CardActionButton,
  CardStateBox,
} from "@/components/character-cards/card-template";
import { ExtraCardPicker } from "@/components/character-cards/extra-card-picker";
import { FloatingDialog } from "@/components/ui/floating-dialog";
import { FloatingModule } from "@/components/ui/floating-module";
import { PillGroup } from "@/components/ui/primitives";
import { orderFeatureCards } from "@/lib/card-feature-groups";
import { ManageDomainLoadoutButton } from "@/components/domain-loadout/manager";
import { Fragment, useId, useMemo, useRef, useState } from "react";
import { BeastformControl } from "@/components/character-cards/beastform-control";
import { copy } from "@/components/character-cards/copy";
import { domainCopy } from "@/components/player-character-sheet/copy";
import { beastformVocabulary } from "@/lib/card-labeler";
import { RangerCompanionPanel } from "@/components/character-cards/ranger-companion-panel";
import {
  SHEET_VAULT_SLOT_ID,
  SlotPortal,
} from "@/components/character-cards/slot-portal";
import { CardErrorBoundary } from "@/components/character-cards/card-error-boundary";
import type { CharacterCardsWorkspaceProps } from "@/components/character-cards/types";
import {
  CardWorkspaceFeedback,
} from "@/components/character-cards/workspace-chrome";
import {
  BEASTBOUND_FOUNDATION_DEFINITION_ID,
  BEASTBOUND_MASTERY_DEFINITION_ID,
  LOYAL_FRIEND_USE,
} from "@/lib/ranger-companion";
import {
  cardUseSpent,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import {
  deriveActiveCardDamageImmunities,
  deriveActiveCardDamageProficiencyModifiers,
  getActiveBeastform,
  getBeastformState,
  isBeastformSourceCard,
  deriveRecallCostReductions,
  isCardInstanceActive,
  isCardPresentedAsOwnedFeature,
} from "@/lib/card-runtime";
import { EMPTY_MODE_OPTION } from "@/lib/card-switches";
import { resourceLanguage, t } from "@/lib/i18n-core";

const NO_EXTRA: ReadonlySet<string> = new Set();

export function CharacterCardsWorkspace({
  model,
  feedback,
  lifecycle,
  commands,
  beastform,
  rangerCompanion,
  extraCards,
}: CharacterCardsWorkspaceProps) {
  const { language, character, cards, resolvedCards } = model;
  const { notice, noticeKey, noticeTone, completedRoll, externalInstructions } =
    feedback;
  const { restPlanning, longRestPlanning } = lifecycle;
  // Sheet layout: which carousel of the Domain & Features tab is shown.
  const [sub, setSub] = useState<"domain" | "features">("domain");
  const [beastformOpen, setBeastformOpen] = useState(false);
  // Vault filters: kept while the player moves between tabs, never stored.
  const [vaultDomain, setVaultDomain] = useState("all");
  const [vaultLevel, setVaultLevel] = useState(0);
  const [vaultExtraOnly, setVaultExtraOnly] = useState(false);
  // Extra: the add module, and the card waiting for a removal confirmation.
  const [extraPickerOpen, setExtraPickerOpen] = useState(false);
  const [vaultFiltersOpen, setVaultFiltersOpen] = useState(false);
  const vaultFiltersId = useId();
  const [extraRemoval, setExtraRemoval] = useState<string | null>(null);
  const removalOpener = useRef<Element | null>(null);
  const removalTitleId = useId();
  const removalHelpId = useId();
  const isExtra = (instanceId: string) =>
    extraCards?.instanceIds.has(instanceId) ?? false;
  const entries = useMemo(
    () =>
      cards.map((instance, index) => ({
        instance,
        card: resolvedCards[index],
      })),
    [cards, resolvedCards],
  );
  const immunities = useMemo(
    () => deriveActiveCardDamageImmunities(character, cards),
    [character, cards],
  );
  const damageProficiencyModifiers = useMemo(
    () => deriveActiveCardDamageProficiencyModifiers(character, cards),
    [character, cards],
  );
  const loadout = entries.filter(
    ({ instance }) =>
      instance.location.kind === "domain" &&
      instance.location.zone === "loadout" &&
      !isCardPresentedAsOwnedFeature(instance),
  );
  const vault = entries.filter(
    ({ instance }) =>
      instance.location.kind === "domain" &&
      instance.location.zone === "vault",
  );
  const always = entries.filter(
    ({ instance }) =>
      instance.location.kind === "always" ||
      isCardPresentedAsOwnedFeature(instance),
  );
  // Ancestry, Community, Class, Subclass cards as obtained, then the rest.
  const orderedAlways = orderFeatureCards(always, ({ card }) => card.family);
  // A declared way to recall for less Stress that still has a use left.
  const availableReduction = deriveRecallCostReductions(character, cards).find(
    (reduction) => reduction.remaining > 0,
  );
  const reductionEntry = availableReduction
    ? entries.find(({ instance }) => instance.id === availableReduction.instanceId)
    : undefined;
  const recallReduction =
    availableReduction && reductionEntry
      ? {
          name:
            reductionEntry.card.content.features[
              reductionEntry.card.features.findIndex(
                (feature) => feature.id === availableReduction.featureId,
              )
            ]?.name ?? availableReduction.featureId,
          amount: availableReduction.amount,
        }
      : undefined;
  const sharedArticleProps = {
    language,
    character,
    cards,
    completedRoll,
    immunities,
    damageProficiencyModifiers,
    longRestPlanning,
    onExecute: commands.execute,
    onStateChange: commands.changeState,
    onShapeshifterFeatureChange: commands.changeShapeshifterFeature,
    onShapeshifterReturn: commands.returnToOriginalForm,
  };

  type Entry = (typeof entries)[number];

  const manageCards = (
          <ManageDomainLoadoutButton
            language={language}
            cards={cards}
            // Free while arranging for a rest; a recall marks Stress otherwise.
            recall={restPlanning ? "free" : "stress"}
            notice={notice}
            extraInstanceIds={extraCards?.instanceIds ?? NO_EXTRA}
            className="mr-1.5 min-h-11 text-sm text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
            recallReduction={recallReduction}
            onMove={(instanceId, zone, options) => {
              if (zone === "vault" || restPlanning) {
                commands.moveForRest(instanceId, zone);
              } else {
                commands.recall(instanceId, undefined, options?.perfectRecall);
              }
            }}
          />
  );

  // The feature whose trait the Beastform module sets (Evolution), when the
  // character has it. A second class does not bring its Hope Feature.
  const evolution = (() => {
    for (const [index, instance] of cards.entries()) {
      const card = resolvedCards[index];
      for (const feature of card?.features ?? []) {
        const state = feature.states.find((item) => item.control === "beastform");
        if (state?.kind !== "mode") continue;
        const content = card.content.features.find((item) => item.id === feature.id);
        const held = instance.states[`${feature.id}.${state.id}`];
        return {
          name: content?.name ?? feature.id,
          rulesText: content?.rulesText ?? "",
          trait: held?.kind === "mode" ? held.value : state.default,
          options: state.options,
          onTraitChange: (trait: string) =>
            commands.changeState(instance.id, feature.id, state.id, "set", trait),
        };
      }
    }
    return undefined;
  })();

  // What both placements of the Beastform module share.
  const beastformModule = beastform
    ? {
        language,
        character,
        cards,
        onLeave: beastform.leave,
        onExecuteAction: beastform.executeAction,
        onRestoreAction: beastform.restoreAction,
        onSaveFavorite: beastform.saveFavorite,
        onRemoveFavorite: beastform.removeFavorite,
        evolution,
      }
    : undefined;

  const beastformButtonClass =
    "min-h-9 rounded-lg border border-gold-dim px-2.5 text-sm pointer-coarse:min-h-11 text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
  const activeForm = beastform ? getActiveBeastform(cards, character, resourceLanguage(language)) : undefined;
  const usedFormActions = activeForm
    ? (getBeastformState(cards)?.selection?.usedActionIds ?? [])
    : [];
  // On the Druid card: the current form, leaving it, the form picker, and
  // each of the form's actions with its use and its correction.
  const beastformControls = beastform ? (
    <Fragment key="beastform">
      <CardStateBox
        label={`${t(copy.beastform, language)}: ${
          activeForm ? activeForm.name : t(copy.noForm, language)
        }${
          activeForm && evolution && evolution.trait !== EMPTY_MODE_OPTION
            ? ` · ${evolution.name}: ${beastformVocabulary(activeForm.definitionId, language).trait(evolution.trait)}`
            : ""
        }`}
      >
        {activeForm ? (
          <button
            type="button"
            onClick={beastform.leave}
            className={beastformButtonClass}
          >
            {t(copy.leaveForm, language)}
          </button>
        ) : null}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setBeastformOpen(true)}
          className={beastformButtonClass}
        >
          {t(activeForm ? copy.beastform : copy.enterForm, language)}{" "}
          <span aria-hidden="true">›</span>
        </button>
      </CardStateBox>
      {activeForm?.features.flatMap((feature) =>
        feature.actions.map((action) => {
          const used =
            action.refresh === "rest" &&
            usedFormActions.includes(`${feature.id}#${action.id}`);
          return (
            <Fragment key={`${feature.id}#${action.id}`}>
              <CardActionButton
                variant="cost"
                disabledReason={used ? t(copy.useSpent, language) : undefined}
                onClick={() => beastform.executeAction(feature.id, action.id)}
              >
                {action.label}
              </CardActionButton>
              {used && beastform.restoreAction ? (
                <CardActionButton
                  onClick={() =>
                    beastform.restoreAction?.(feature.id, action.id)
                  }
                >
                  {t(copy.restoreUse, language)}: {action.label}
                </CardActionButton>
              ) : null}
            </Fragment>
          );
        }),
      )}
    </Fragment>
  ) : undefined;
  const sheetCard = (
    entry: Entry,
    zone: "always" | "loadout" | "vault",
    index: number,
    total: number,
  ) => (
    <CardErrorBoundary
      key={entry.instance.id}
      language={language}
      cardName={entry.card.content.name}
      resetKey={entry.instance}
    >
      <SheetCardEntry
        {...sharedArticleProps}
        entry={entry}
        zone={zone}
        position={index + 1}
        total={total}
        tag={
          isExtra(entry.instance.id) ? t(copy.extraCards, language) : undefined
        }
        extraControls={
          beastform && isBeastformSourceCard(cards, entry.instance) ? (
            beastformControls
          ) : extraCards &&
            isExtra(entry.instance.id) &&
            // In the Vault, or where a card that cannot be vaulted lives.
            (zone === "vault" ||
              (entry.card.family === "domain" &&
                !entry.card.loadoutPolicy.vaultable)) ? (
            <CardActionButton
              key="extraCards-remove"
              aria-haspopup="dialog"
              onClick={() => {
                removalOpener.current = document.activeElement;
                setExtraRemoval(entry.instance.id);
              }}
            >
              {t(copy.extraRemove, language)}
            </CardActionButton>
          ) : undefined
        }
      />
    </CardErrorBoundary>
  );
  const shown = sub === "domain" ? loadout : orderedAlways;
  // Filter options come from the Vault's own cards: domains in order of
  // first appearance, levels ascending. A choice whose cards left the Vault
  // falls back to "all".
  const vaultFacts = vault.flatMap(({ card }) =>
    card.family === "domain" ? [{ domain: card.domain, level: card.level }] : [],
  );
  const vaultDomains = [...new Set(vaultFacts.map((fact) => fact.domain))];
  const vaultLevels = [...new Set(vaultFacts.map((fact) => fact.level))].sort(
    (a, b) => a - b,
  );
  const domainFilter = vaultDomains.some((domain) => domain === vaultDomain)
    ? vaultDomain
    : "all";
  const levelFilter = vaultLevels.includes(vaultLevel) ? vaultLevel : 0;
  // Offered only while the Vault holds a extra card.
  const vaultHasExtra = vault.some(({ instance }) => isExtra(instance.id));
  const extraFilter = vaultHasExtra && vaultExtraOnly;
  const shownVault = vault.filter(
    ({ card, instance }) =>
      (!extraFilter || isExtra(instance.id)) &&
      card.family === "domain" &&
      (domainFilter === "all" || card.domain === domainFilter) &&
      (levelFilter === 0 || card.level === levelFilter),
  );
  const filterLabelClass =
    "font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold";
  const vaultFilters = (
    <>
                <div className="flex flex-wrap items-center gap-2">
                  <span aria-hidden="true" className={filterLabelClass}>
                    {t(copy.subDomain, language)}
                  </span>
                  <PillGroup
                    size="sm"
                    label={t(copy.vaultFilterDomain, language)}
                    value={domainFilter}
                    onChange={setVaultDomain}
                    options={[
                      { value: "all", label: t(copy.vaultAll, language) },
                      ...vaultDomains.map((domain) => ({
                        value: domain as string,
                        label: t(domainCopy[domain], language),
                      })),
                    ]}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span aria-hidden="true" className={filterLabelClass}>
                    {t(copy.vaultLevel, language)}
                  </span>
                  <PillGroup
                    size="sm"
                    label={t(copy.vaultFilterLevel, language)}
                    value={levelFilter}
                    onChange={setVaultLevel}
                    options={[
                      { value: 0, label: t(copy.vaultAll, language) },
                      ...vaultLevels.map((level) => ({
                        value: level,
                        label: String(level),
                      })),
                    ]}
                  />
                </div>
                {vaultHasExtra ? (
                  <PillGroup
                    size="sm"
                    label={t(copy.vaultFilterSource, language)}
                    value={extraFilter ? "extraCards" : "all"}
                    onChange={(value) =>
                      setVaultExtraOnly(value === "extraCards")
                    }
                    options={[
                      { value: "all", label: t(copy.vaultAll, language) },
                      { value: "extraCards", label: t(copy.extraCards, language) },
                    ]}
                  />
                ) : null}
              </>
  );
  // What the folded phone row reports as applied.
  const activeVaultFilters = [
    ...(domainFilter !== "all" ? [String(domainFilter)] : []),
    ...(levelFilter !== 0
      ? [t(copy.footerLevel, language).replace("{level}", String(levelFilter))]
      : []),
    ...(extraFilter ? [t(copy.extraCards, language)] : []),
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 max-desk:flex-none">
      <CardWorkspaceFeedback
        language={language}
        notice={notice}
        noticeTone={noticeTone}
        noticeKey={noticeKey}
        externalInstructions={externalInstructions}
      />
      <CardCarousel
        language={language}
        label={t(
          sub === "domain" ? copy.trackLoadout : copy.trackFeatures,
          language,
        )}
        resetKey={sub}
        emptyMessage={t(copy.empty, language)}
        leading={
          <PillGroup
            label={t(copy.cardKind, language)}
            value={sub}
            onChange={setSub}
            options={[
              {
                value: "domain",
                label: t(copy.subDomain, language),
                count: loadout.length,
              },
              {
                value: "features",
                label: t(copy.subFeatures, language),
                count: orderedAlways.length,
              },
            ]}
          />
        }
      >
        {shown.map((entry, index) =>
          sheetCard(
            entry,
            sub === "domain" ? "loadout" : "always",
            index,
            shown.length,
          ),
        )}
      </CardCarousel>

      <SlotPortal slotId={SHEET_VAULT_SLOT_ID}>
        <CardCarousel
          language={language}
          label={t(copy.trackVault, language)}
          resetKey={`vault-${domainFilter}-${levelFilter}-${extraFilter}`}
          emptyMessage={t(
            vault.length === 0 ? copy.empty : copy.vaultNoMatch,
            language,
          )}
          leading={
            vault.length === 0 ? undefined : (
              // On a phone the filters fold into one row, so the cards keep
              // the height: the row names what is applied while it is shut.
              // In the desktop layout they are always in view and the row is hidden.
              <>
                <button
                  type="button"
                  aria-expanded={vaultFiltersOpen}
                  aria-controls={vaultFiltersId}
                  onClick={() => setVaultFiltersOpen((open) => !open)}
                  className="flex min-h-11 items-center gap-2 rounded-[10px] border border-gold-dim px-3 text-sm text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright desk:hidden"
                >
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em]">
                    {t(copy.vaultFilters, language)}
                  </span>
                  <span className="text-ash">
                    {activeVaultFilters.length > 0
                      ? activeVaultFilters.join(" · ")
                      : t(copy.vaultAll, language)}
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className={`size-4 flex-none transition-transform ${vaultFiltersOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div
                  id={vaultFiltersId}
                  className={`desk:contents max-desk:basis-full max-desk:flex-col max-desk:gap-2 ${
                    vaultFiltersOpen ? "max-desk:flex" : "max-desk:hidden"
                  }`}
                >
                  {vaultFilters}
                </div>
              </>
            )
          }
          trailing={
            // Beside the tabs on a desktop; in this row on a phone.
            <SlotPortal slotId="sheet-tab-actions-slot">
              {extraCards ? (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={t(copy.extraAdd, language)}
                  onClick={() => setExtraPickerOpen(true)}
                  className="mr-1.5 min-h-11 whitespace-nowrap text-sm text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
                >
                  {/* The phone row is narrow: a short label, same name. */}
                  <span className="max-desk:hidden">
                    {t(copy.extraAdd, language)}
                  </span>
                  <span className="desk:hidden">
                    {t(copy.extraAddShort, language)}
                  </span>
                </button>
              ) : null}
              {manageCards}
            </SlotPortal>
          }
        >
          {shownVault.map((entry, index) =>
            sheetCard(entry, "vault", index, shownVault.length),
          )}
        </CardCarousel>
      </SlotPortal>

      {rangerCompanion &&
      cards.some(
        (card) => card.definitionId === BEASTBOUND_FOUNDATION_DEFINITION_ID,
      ) ? (
        <SlotPortal slotId="sheet-companion-slot">
          <RangerCompanionPanel
            language={language}
            companion={rangerCompanion.companion}
            character={character}
            hasMastery={cards.some(
              (card) =>
                card.definitionId === BEASTBOUND_MASTERY_DEFINITION_ID &&
                isCardInstanceActive(card),
            )}
            loyalFriendUse={(() => {
              const instance = cards.find(
                (card) => card.definitionId === LOYAL_FRIEND_USE.definitionId && isCardInstanceActive(card),
              );
              if (!instance) return undefined;
              return {
                used: cardUseSpent(cards, LOYAL_FRIEND_USE) ? 1 : 0,
                onChange: (operation, value) =>
                  commands.changeState(instance.id, LOYAL_FRIEND_USE.featureId, LOYAL_FRIEND_USE.stateId, operation, value),
              };
            })()}
            stats={resolvePlayerCharacterStatsWithCards(character, cards)}
            damageProficiencyBonus={damageProficiencyModifiers.reduce(
              (sum, entry) => sum + entry.value,
              0,
            )}
            onChange={rangerCompanion.change}
            onAction={rangerCompanion.execute}
            onOpenRest={rangerCompanion.openRest}
          />
        </SlotPortal>
      ) : null}

      {extraCards && extraPickerOpen ? (
        <ExtraCardPicker
          language={language}
          ownedDefinitionIds={extraCards.ownedDefinitionIds}
          onAdd={extraCards.add}
          onClose={() => setExtraPickerOpen(false)}
        />
      ) : null}

      {extraCards && extraRemoval ? (
        <ExtraRemovalDialog
          titleId={removalTitleId}
          helpId={removalHelpId}
          title={t(copy.extraRemoveTitle, language).replace(
            "{name}",
            entries.find(({ instance }) => instance.id === extraRemoval)
              ?.card.content.name ?? "",
          )}
          help={t(copy.extraRemoveHelp, language)}
          confirmLabel={t(copy.extraRemoveConfirm, language)}
          cancelLabel={t(copy.extraCancel, language)}
          onConfirm={() => {
            extraCards.remove(extraRemoval);
            setExtraRemoval(null);
          }}
          onCancel={() => {
            setExtraRemoval(null);
            const opener = removalOpener.current;
            if (opener instanceof HTMLElement && opener.isConnected) {
              opener.focus();
            }
          }}
        />
      ) : null}

      {beastform && beastformModule && getBeastformState(cards) && beastformOpen ? (
        <FloatingModule
          title={t(copy.beastform, language)}
          closeLabel={t(copy.moduleClose, language)}
          onClose={() => setBeastformOpen(false)}
        >
          <BeastformControl
            {...beastformModule}
            embedded
            onEnter={(selection, evolutionTrait) => {
              beastform.enter(selection, evolutionTrait);
              setBeastformOpen(false);
            }}
          />
        </FloatingModule>
      ) : null}
    </div>
  );
}

/** Asks before a extra card and its state are deleted. */
function ExtraRemovalDialog({
  titleId,
  helpId,
  title,
  help,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  titleId: string;
  helpId: string;
  title: string;
  help: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const buttonClass =
    "min-h-11 rounded-[10px] border px-4 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
  return (
    <FloatingDialog
      role="alertdialog"
      labelledBy={titleId}
      describedBy={helpId}
      onClose={onCancel}
      initialFocusRef={cancelRef}
    >
      <div className="flex flex-col gap-3 p-4">
        <h2
          id={titleId}
          className="wrap-break-word font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold"
        >
          {title}
        </h2>
        <p id={helpId} className="text-sm leading-relaxed text-ash">
          {help}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className={`${buttonClass} border-edge bg-card text-bone hover:border-gold-dim`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${buttonClass} border-blood-bright bg-blood/20 text-bone hover:bg-blood/35`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </FloatingDialog>
  );
}
