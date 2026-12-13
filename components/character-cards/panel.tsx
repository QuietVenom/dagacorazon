"use client";

import { CardCarousel } from "@/components/character-cards/card-carousel";
import { SheetCardEntry } from "@/components/character-cards/sheet-card";
import {
  CardActionButton,
  CardStateBox,
} from "@/components/character-cards/card-template";
import { HomebrewCardPicker } from "@/components/character-cards/homebrew-card-picker";
import { FloatingDialog } from "@/components/ui/floating-dialog";
import { FloatingModule } from "@/components/ui/floating-module";
import { PillGroup } from "@/components/ui/primitives";
import { orderFeatureCards } from "@/lib/card-feature-groups";
import { ManageDomainLoadoutButton } from "@/components/domain-loadout/manager";
import { Fragment, useId, useMemo, useRef, useState } from "react";
import { BeastformControl } from "@/components/character-cards/beastform-control";
import { CharacterCardArticle } from "@/components/character-cards/card-article";
import { copy, humanize } from "@/components/character-cards/copy";
import { RangerCompanionPanel } from "@/components/character-cards/ranger-companion-panel";
import {
  SHEET_VAULT_SLOT_ID,
  SlotPortal,
} from "@/components/character-cards/slot-portal";
import { CardErrorBoundary } from "@/components/character-cards/card-error-boundary";
import type { CharacterCardsWorkspaceProps } from "@/components/character-cards/types";
import {
  CardCollection,
  CardWorkspaceFeedback,
  CardWorkspaceHeader,
} from "@/components/character-cards/workspace-chrome";
import {
  BEASTBOUND_FOUNDATION_DEFINITION_ID,
  BEASTBOUND_MASTERY_DEFINITION_ID,
} from "@/lib/ranger-companion";
import {
  deriveActiveCardDamageImmunities,
  deriveActiveCardDamageProficiencyModifiers,
  getActiveBeastform,
  isCardInstanceActive,
  isCardPresentedAsOwnedFeature,
} from "@/lib/card-runtime";
import { t } from "@/lib/i18n-core";

const NO_HOMEBREW: ReadonlySet<string> = new Set();

export function CharacterCardsWorkspace({
  model,
  feedback,
  lifecycle,
  commands,
  beastform,
  rangerCompanion,
  homebrew,
  lifecycleControls = true,
  compact = false,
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
  const [vaultHomebrewOnly, setVaultHomebrewOnly] = useState(false);
  // Homebrew: the add module, and the card waiting for a removal confirmation.
  const [homebrewPickerOpen, setHomebrewPickerOpen] = useState(false);
  const [vaultFiltersOpen, setVaultFiltersOpen] = useState(false);
  const vaultFiltersId = useId();
  const [homebrewRemoval, setHomebrewRemoval] = useState<string | null>(null);
  const removalOpener = useRef<Element | null>(null);
  const removalTitleId = useId();
  const removalHelpId = useId();
  const isHomebrew = (instanceId: string) =>
    homebrew?.instanceIds.has(instanceId) ?? false;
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
  const perfectRecallAvailable = cards.some((candidate) => {
    const use =
      candidate.definitionId ===
      "subclass.wizard.school-of-knowledge.specialization"
        ? candidate.states["perfect-recall.perfect-recall-use"]
        : undefined;
    return (
      isCardInstanceActive(candidate) && use?.kind === "usage" && use.used < 1
    );
  });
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
  const renderCard = (entry: Entry, zone: "always" | "loadout" | "vault") => (
    <CharacterCardArticle {...sharedArticleProps} entry={entry} zone={zone} />
  );

  const manageCards = (
          <ManageDomainLoadoutButton
            language={language}
            cards={cards}
            // Free while arranging for a rest; a recall marks Stress otherwise.
            recall={restPlanning ? "free" : "stress"}
            notice={notice}
            homebrewInstanceIds={homebrew?.instanceIds ?? NO_HOMEBREW}
            className={
              compact
                ? "mr-1.5 min-h-11 text-sm text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
                : "min-h-11 rounded-lg border border-gold-dim px-3 py-2 text-xs font-semibold text-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            }
            perfectRecallAvailable={perfectRecallAvailable}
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
        if (!state) continue;
        const content = card.content.features.find((item) => item.id === feature.id);
        const held = instance.states[`${feature.id}.${state.id}`];
        return {
          name: content?.name ?? feature.id,
          rulesText: content?.rulesText ?? "",
          trait: held?.kind === "mode" ? held.value : "none",
          onTraitChange: (trait: string) =>
            commands.changeState(instance.id, feature.id, state.id, "set", trait),
        };
      }
    }
    return undefined;
  })();

  if (compact) {
    const druid = cards.some((card) => card.definitionId === "class.druid");
    const beastformButtonClass =
      "min-h-9 rounded-lg border border-gold-dim px-2.5 text-sm pointer-coarse:min-h-11 text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
    const activeForm = beastform ? getActiveBeastform(cards, character) : undefined;
    const beastformState = cards.find(
      (card) => card.definitionId === "class.druid",
    )?.states["beastform.beastform"];
    const usedFormActions =
      activeForm && beastformState?.kind === "beastform"
        ? (beastformState.selection?.usedActionIds ?? [])
        : [];
    // On the Druid card: the current form, leaving it, the form picker, and
    // each of the form's actions with its use and its correction.
    const beastformControls = beastform ? (
      <Fragment key="beastform">
        <CardStateBox
          label={`${t(copy.beastform, language)}: ${
            activeForm ? activeForm.name : t(copy.noForm, language)
          }${
            activeForm && evolution && evolution.trait !== "none"
              ? ` · ${evolution.name}: ${humanize(evolution.trait)}`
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
            isHomebrew(entry.instance.id) ? t(copy.homebrew, language) : undefined
          }
          extraControls={
            beastform && entry.instance.definitionId === "class.druid" ? (
              beastformControls
            ) : homebrew &&
              isHomebrew(entry.instance.id) &&
              // In the Vault, or where a card that cannot be vaulted lives.
              (zone === "vault" ||
                (entry.card.family === "domain" &&
                  !entry.card.loadoutPolicy.vaultable)) ? (
              <CardActionButton
                key="homebrew-remove"
                aria-haspopup="dialog"
                onClick={() => {
                  removalOpener.current = document.activeElement;
                  setHomebrewRemoval(entry.instance.id);
                }}
              >
                {t(copy.homebrewRemove, language)}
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
    // Offered only while the Vault holds a homebrew card.
    const vaultHasHomebrew = vault.some(({ instance }) => isHomebrew(instance.id));
    const homebrewFilter = vaultHasHomebrew && vaultHomebrewOnly;
    const shownVault = vault.filter(
      ({ card, instance }) =>
        (!homebrewFilter || isHomebrew(instance.id)) &&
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
                          label: domain as string,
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
                  {vaultHasHomebrew ? (
                    <PillGroup
                      size="sm"
                      label={t(copy.vaultFilterSource, language)}
                      value={homebrewFilter ? "homebrew" : "all"}
                      onChange={(value) =>
                        setVaultHomebrewOnly(value === "homebrew")
                      }
                      options={[
                        { value: "all", label: t(copy.vaultAll, language) },
                        { value: "homebrew", label: t(copy.homebrew, language) },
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
      ...(homebrewFilter ? [t(copy.homebrew, language)] : []),
    ];
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 max-[900px]:flex-none">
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
            resetKey={`vault-${domainFilter}-${levelFilter}-${homebrewFilter}`}
            emptyMessage={t(
              vault.length === 0 ? copy.empty : copy.vaultNoMatch,
              language,
            )}
            leading={
              vault.length === 0 ? undefined : (
                // On a phone the filters fold into one row, so the cards keep
                // the height: the row names what is applied while it is shut.
                // From 901 px they are always in view and the row is hidden.
                <>
                  <button
                    type="button"
                    aria-expanded={vaultFiltersOpen}
                    aria-controls={vaultFiltersId}
                    onClick={() => setVaultFiltersOpen((open) => !open)}
                    className="flex min-h-11 items-center gap-2 rounded-[10px] border border-gold-dim px-3 text-sm text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright min-[901px]:hidden"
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
                    className={`min-[901px]:contents max-[900px]:basis-full max-[900px]:flex-col max-[900px]:gap-2 ${
                      vaultFiltersOpen ? "max-[900px]:flex" : "max-[900px]:hidden"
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
                {homebrew ? (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={t(copy.homebrewAdd, language)}
                    onClick={() => setHomebrewPickerOpen(true)}
                    className="mr-1.5 min-h-11 whitespace-nowrap text-sm text-gold underline underline-offset-2 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
                  >
                    {/* The phone row is narrow: a short label, same name. */}
                    <span className="max-[900px]:hidden">
                      {t(copy.homebrewAdd, language)}
                    </span>
                    <span className="min-[901px]:hidden">
                      {t(copy.homebrewAddShort, language)}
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
              onChange={rangerCompanion.change}
              onAction={rangerCompanion.execute}
              onOpenRest={rangerCompanion.openRest}
            />
          </SlotPortal>
        ) : null}

        {homebrew && homebrewPickerOpen ? (
          <HomebrewCardPicker
            language={language}
            ownedDefinitionIds={homebrew.ownedDefinitionIds}
            onAdd={homebrew.add}
            onClose={() => setHomebrewPickerOpen(false)}
          />
        ) : null}

        {homebrew && homebrewRemoval ? (
          <HomebrewRemovalDialog
            titleId={removalTitleId}
            helpId={removalHelpId}
            title={t(copy.homebrewRemoveTitle, language).replace(
              "{name}",
              entries.find(({ instance }) => instance.id === homebrewRemoval)
                ?.card.content.name ?? "",
            )}
            help={t(copy.homebrewRemoveHelp, language)}
            confirmLabel={t(copy.homebrewRemoveConfirm, language)}
            cancelLabel={t(copy.homebrewCancel, language)}
            onConfirm={() => {
              homebrew.remove(homebrewRemoval);
              setHomebrewRemoval(null);
            }}
            onCancel={() => {
              setHomebrewRemoval(null);
              const opener = removalOpener.current;
              if (opener instanceof HTMLElement && opener.isConnected) {
                opener.focus();
              }
            }}
          />
        ) : null}

        {beastform && druid && beastformOpen ? (
          <FloatingModule
            title={t(copy.beastform, language)}
            closeLabel={t(copy.moduleClose, language)}
            onClose={() => setBeastformOpen(false)}
          >
            <BeastformControl
              embedded
              language={language}
              character={character}
              cards={cards}
              onEnter={(selection, evolutionTrait) => {
                beastform.enter(selection, evolutionTrait);
                setBeastformOpen(false);
              }}
              onLeave={beastform.leave}
              onExecuteAction={beastform.executeAction}
              onRestoreAction={beastform.restoreAction}
              onSaveFavorite={beastform.saveFavorite}
              onRemoveFavorite={beastform.removeFavorite}
              evolution={evolution}
            />
          </FloatingModule>
        ) : null}
      </div>
    );
  }

  return (
    <section
      className="rounded-card border border-gold-dim/50 bg-ink p-4 sm:p-5"
      aria-labelledby="character-cards-title"
    >
      <CardWorkspaceHeader
        language={language}
        restPlanning={restPlanning}
        longRestPlanning={longRestPlanning}
        onToggleRestPlanning={commands.toggleRestPlanning}
        onToggleLongRestPlanning={commands.toggleLongRestPlanning}
        onCompleteShortRest={commands.completeShortRest}
        onCompleteLongRest={commands.completeLongRest}
        onLifecycle={commands.lifecycle}
        manageCards={manageCards}
        lifecycleControls={lifecycleControls}
      />
      <CardWorkspaceFeedback
        language={language}
        notice={notice}
        noticeTone={noticeTone}
        noticeKey={noticeKey}
        externalInstructions={externalInstructions}
      />

      {beastform &&
      cards.some((card) => card.definitionId === "class.druid") ? (
          <BeastformControl
          language={language}
          character={character}
          cards={cards}
          onEnter={beastform.enter}
          onLeave={beastform.leave}
          onExecuteAction={beastform.executeAction}
          onRestoreAction={beastform.restoreAction}
          onSaveFavorite={beastform.saveFavorite}
          onRemoveFavorite={beastform.removeFavorite}
          evolution={evolution}
        />
      ) : null}

      {rangerCompanion &&
      cards.some(
        (card) =>
          card.definitionId === BEASTBOUND_FOUNDATION_DEFINITION_ID,
      ) ? (
        <SlotPortal slotId="sheet-companion-slot">
        <RangerCompanionPanel
          language={language}
          companion={rangerCompanion.companion}
          character={character}
          hasMastery={cards.some(
            (card) =>
              card.definitionId ===
                BEASTBOUND_MASTERY_DEFINITION_ID &&
              isCardInstanceActive(card),
          )}
          onChange={rangerCompanion.change}
          onAction={rangerCompanion.execute}
          onOpenRest={rangerCompanion.openRest}
        />
        </SlotPortal>
      ) : null}

      <div className="mt-5 grid min-w-0 gap-6 xl:grid-cols-3">
        {(
          [
            [copy.features, orderedAlways, "always"],
            [copy.loadout, loadout, "loadout"],
            [copy.vault, vault, "vault"],
          ] as const
        ).map(([title, list, zone]) => (
          <CardCollection
            key={zone}
            title={t(title, language)}
            count={list.length}
            emptyLabel={t(copy.empty, language)}
          >
            {list.map((entry) => (
              <CardErrorBoundary
                key={entry.instance.id}
                language={language}
                cardName={entry.card.content.name}
                resetKey={entry.instance}
              >
                {renderCard(entry, zone)}
              </CardErrorBoundary>
            ))}
          </CardCollection>
        ))}
      </div>
    </section>
  );
}

/** Asks before a homebrew card and its state are deleted. */
function HomebrewRemovalDialog({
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
