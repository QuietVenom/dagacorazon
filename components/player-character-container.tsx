"use client";

import { applyEquipmentSwitchEvents } from "@/lib/equipment-switches";
import {
  CUSTOM_OBJECT_LIMIT,
  addCustomObject,
  removeCustomObject,
  type CustomObjectError,
} from "@/lib/player-custom-objects";
import type { Route } from "next";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CharacterCardsWorkspace } from "@/components/character-cards/panel";
import type {
  BeastformPanelContract,
  CharacterCardsCommands,
  RangerCompanionPanelContract,
} from "@/components/character-cards/types";
import { PlayerCharacterSheet } from "@/components/player-character-sheet";
import { useCharacterRepository } from "@/lib/character-storage";
import { DamagedCharacterScreen } from "@/components/character-lobby/damaged-character-screen";
import {
  CardActionError,
  applyCardLifecycleEventWithCharacter,
  applyBeastformCharacterEvent,
  executeCardAction,
  executeBeastformFeatureAction,
  removeBeastformFavorite,
  restoreBeastformActionUse,
  saveBeastformFavorite,
  enterBeastform,
  leaveBeastform,
  mutateCardState,
  cardUseSpent,
  recallDomainCard,
  resolvePlayerCharacterStatsWithCards,
  deriveActiveCardDamageProficiencyModifiers,
  rearrangeDomainCardsForRest,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
  type ExecuteCardActionResult,
  type CardActionResult,
  type CardCompletedRollResult,
  type CardExternalInstruction,
  type CardRollRequest,
} from "@/lib/card-runtime";
import { withRollEdges } from "@/lib/sheet-rolls";
import { sourceShortName } from "@/components/player-character-sheet/presentation";
import {
  CARD_ROLL_RESULT_EVENT,
  requestCardRoll,
  requestCardRollBonus,
} from "@/lib/card-roll-bridge";
import { getCard } from "@/lib/card-catalog";
import { resourceLanguage, t, type Language, type LocalizedText } from "@/lib/i18n-core";
import {
  ExtraCardError,
  addExtraDomainCard,
  extraCardInstanceIds,
  ownedCardDefinitionIds,
  removeExtraDomainCard,
} from "@/lib/player-character-extra-cards";
import { copy as sheetCopy } from "@/components/player-character-sheet/copy";
import { getEquipment } from "@/lib/equipment-catalog";
import {
  addEquipmentToInventory,
  ownedEquipmentCounts,
  removeEquipmentFromInventory,
  type InventoryError,
} from "@/lib/player-character-inventory";
import { returnToOriginalForm, selectShapeshifterFeature, setGoldBalance, removeStartingSupply } from "@/lib/player-character-builder/commands";
import {
  projectPlayerCharacterRecord,
  type PlayerCharacterDefinitionContext,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  characterTier,
  type PlayerCharacterSheet as PlayerCharacterSheetData,
} from "@/lib/player-character";
import {
  cardActionErrorText,
  manualRollChangeText,
  rangerCompanionErrorText,
  rangerCompanionGuidanceText,
} from "@/lib/card-ui";
import { useClientMounted } from "@/lib/use-client-mounted";
import {
  executeRangerCompanionAction,
  LOYAL_FRIEND_USE,
  RangerCompanionError,
  type RangerCompanionActionResult,
} from "@/lib/ranger-companion";
import { companionLevel } from "@/lib/player-character-builder/companion";
import { ManageDomainLoadoutButton } from "@/components/domain-loadout/manager";
import {
  RestModule,
  type ConfirmedRest,
  type RestView,
} from "@/components/player-character-sheet/rest-module";
import {
  restCopy,
  restErrorCopy,
} from "@/components/player-character-sheet/rest-copy";
import {
  RestDowntimeError,
  applyRest,
  downtimeAmountRange,
  type SessionEvent,
} from "@/lib/rest-downtime";

const copy = {
  saved: { en: "Saved locally", es: "Guardado localmente", pt: "Salvo localmente" },
  actionApplied: { en: "Card action applied.", es: "Acción de carta aplicada.", pt: "Ação de carta aplicada." },
  companionRollLabel: { en: "Companion", es: "Compañero", pt: "Companheiro" },
  externalResult: { en: "Partial result ready for the external target.", es: "Resultado parcial listo para aplicarlo al objetivo externo.", pt: "Resultado parcial pronto para o alvo externo." },
  recalled: { en: "Card recalled.", es: "Carta recuperada.", pt: "Carta recuperada." },
  extraAdded: { en: "{name} added to the Vault as an extra card.", es: "{name} agregada a la Bóveda como carta extra.", pt: "{name} adicionada ao Cofre como carta extra." },
  extraRemoved: { en: "{name} removed from the character.", es: "{name} quitada del personaje.", pt: "{name} removida do personagem." },
  extraOwned: { en: "The character already owns this card.", es: "El personaje ya tiene esta carta.", pt: "O personagem já possui esta carta." },
  extraNotInVault: { en: "Move the card to the Vault before removing it.", es: "Mueve la carta a la Bóveda antes de quitarla.", pt: "Mova a carta para o Cofre antes de removê-la." },
  restMoved: { en: "Free rest arrangement updated.", es: "Organización gratuita del descanso actualizada.", pt: "Organização gratuita do descanso atualizada." },
  vaulted: { en: "Card moved to the Vault.", es: "Carta movida a la Bóveda.", pt: "Carta movida para o Cofre." },
  shortRest: { en: "Short Rest completed; eligible uses refreshed.", es: "Descanso corto completado; usos correspondientes recuperados.", pt: "Descanso curto concluído; usos correspondentes recuperados." },
  longRest: { en: "Long Rest completed; eligible uses refreshed.", es: "Descanso largo completado; usos correspondientes recuperados.", pt: "Descanso longo concluído; usos correspondentes recuperados." },
  invalidChoices: { en: "choice(s) break a rule. The sheet still works; fix them in the Builder.", es: "elección(es) rompen una regla. La hoja sigue funcionando; corrígelas en el Creador.", pt: "escolha(s) quebram uma regra. A ficha continua funcionando; corrija-as no Criador." },
  fixInBuilder: { en: "Fix in the Builder", es: "Corregir en el Creador", pt: "Corrigir no Criador" },
  invalidStorage: { en: "Saved character data is invalid or uses an unsupported version. It was preserved and must be recovered before saving.", es: "Los datos guardados son inválidos o usan una versión no compatible. Se conservaron y deben recuperarse antes de guardar.", pt: "Os dados salvos são inválidos ou usam uma versão sem suporte. Eles foram preservados e precisam ser recuperados antes de salvar." },
  recoveryTitle: { en: "Character recovery required", es: "Se requiere recuperar el personaje", pt: "A recuperação do personagem é necessária" },
  missingTitle: { en: "Character not found", es: "Personaje no encontrado", pt: "Personagem não encontrado" },
  missingBody: { en: "This character is not saved in this browser.", es: "Este personaje no está guardado en este navegador.", pt: "Este personagem não está salvo neste navegador." },
  builder: { en: "Character Builder", es: "Creador de personaje", pt: "Criador de personagem" },
} satisfies Record<string, LocalizedText>;

/** The inventory failures the player can cause, each with its message. */
const inventoryErrorCopy = {
  "custom-object-limit": sheetCopy.customObjectLimit,
  "custom-object-name": sheetCopy.customObjectNameRequired,
  "inventory-copy-limit": sheetCopy.itemCopyLimit,
} satisfies Partial<
  Record<InventoryError | CustomObjectError, { en: string; es: string; pt: string }>
>;

export function PlayerCharacterContainer({
  language,
  characterId,
  referenceRecord,
  definitions,
}: {
  language: Language;
  characterId: string;
  referenceRecord?: PlayerCharacterRecord;
  definitions: PlayerCharacterDefinitionContext;
}) {
  const repository = useCharacterRepository();
  const searchParams = useSearchParams();
  const mounted = useClientMounted();
  const record =
    repository.getById(characterId) ??
    (repository.empty && referenceRecord?.id === characterId
      ? referenceRecord
      : undefined);
  const hydrated = useMemo(
    () =>
      record
        ? projectPlayerCharacterRecord(
            record,
            resourceLanguage(language),
            definitions,
          )
        : undefined,
    [definitions, language, record],
  );
  // Each announcement carries a key, so repeating the same message shows it
  // again after the player dismissed it.
  const [announcement, setAnnouncement] = useState<{
    text?: string;
    tone: "info" | "error";
    key: number;
  }>({ tone: "info", key: 0 });
  const notice = announcement.text;
  const setNotice = (
    text: string | undefined,
    tone: "info" | "error" = "info",
  ) => setAnnouncement((previous) => ({ text, tone, key: previous.key + 1 }));
  // The open view of the rest module. A rest view makes Loadout moves free;
  // the Long Rest view also opens the changes allowed only during one.
  const [restView, setRestView] = useState<RestView | null>(null);
  const restPlanning = restView === "short" || restView === "long";
  const longRestPlanning = restView === "long";
  const [completedRoll, setCompletedRoll] = useState<CardCompletedRollResult>();
  const [externalInstructions, setExternalInstructions] = useState<CardExternalInstruction[]>([]);

  useEffect(() => {
    const handler = (event: Event) =>
      setCompletedRoll((event as CustomEvent<CardCompletedRollResult>).detail);
    window.addEventListener(CARD_ROLL_RESULT_EVENT, handler);
    return () => window.removeEventListener(CARD_ROLL_RESULT_EVENT, handler);
  }, []);

  if (repository.error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section
          role="alert"
          className="rounded-card border border-blood/60 bg-card p-6 shadow-xl"
        >
          <h1 className="font-display text-2xl font-bold text-bone">
            {t(copy.recoveryTitle, language)}
          </h1>
          <p className="mt-3 leading-relaxed text-mist">
            {t(copy.invalidStorage, language)}
          </p>
          <code className="mt-4 block wrap-break-word rounded-lg border border-edge bg-ink p-3 text-xs text-mist">
            {repository.error.message}
          </code>
        </section>
      </main>
    );
  }

  if (!mounted) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-3xl px-4 py-12 text-mist"
      >
        …
      </main>
    );
  }

  const damaged = repository.getDamagedById(characterId);
  if (damaged) return <DamagedCharacterScreen damaged={damaged} language={language} />;

  if (!record || !hydrated) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section className="rounded-card border border-edge bg-card p-6">
          <h1 className="font-display text-2xl font-bold text-bone">
            {t(copy.missingTitle, language)}
          </h1>
          <p className="mt-3 text-mist">{t(copy.missingBody, language)}</p>
          <Link
            href="/personaje"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-gold px-4 font-semibold text-gold"
          >
            {t(copy.builder, language)}
          </Link>
        </section>
      </main>
    );
  }

  const commit = (candidate: PlayerCharacterRecord, message?: string) => {
    // A declared mark event (the last Armor Slot marked, one cleared) moves
    // the switch of an equipped item; whatever changed the marks.
    let next = candidate;
    if (candidate.marked !== record.marked) {
      try {
        const stats = resolvePlayerCharacterStatsWithCards(
          projectPlayerCharacterRecord(
            candidate,
            resourceLanguage(language),
            definitions,
          ).character,
          candidate.cards,
        );
        next = applyEquipmentSwitchEvents(record, candidate, definitions, {
          armorSlots: stats.armorSlots.value,
          hp: stats.maxHp.value,
          stress: stats.maxStress.value,
        });
      } catch {
        // An invalid candidate is reported by the save below.
      }
    }
    repository.save(next);
    if (message) setNotice(message);
  };

  const reportError = (error: unknown) => {
    setNotice(
      error instanceof CardActionError
        ? cardActionErrorText(error.code, language, { condition: error.condition })
        : error instanceof RangerCompanionError
          ? rangerCompanionErrorText(error.code, language)
        : error instanceof RestDowntimeError
          ? t(restErrorCopy[error.code], language).replace(
              "{max}",
              String(downtimeAmountRange(record.level).maximum),
            )
        : error instanceof ExtraCardError && error.code === "card-not-in-vault"
          ? t(copy.extraNotInVault, language)
        : error instanceof ExtraCardError && error.code === "card-already-owned"
          ? t(copy.extraOwned, language)
        : error instanceof Error && error.message in inventoryErrorCopy
          ? t(
              inventoryErrorCopy[error.message as keyof typeof inventoryErrorCopy],
              language,
            )
        : error instanceof Error
          ? error.message
          : "card-action-error",
      "error",
    );
  };

  const commitCardActionResult = (
    result: CardActionResult &
      Partial<Pick<ExecuteCardActionResult, "transformedRolls" | "manualRollChanges">>,
  ) => {
    const external = result.externalInstructions.length > 0;
    const manual = manualRollChangeText(result.manualRollChanges ?? [], language);
    commit(
      { ...record, marked: result.character.marked, cards: result.cards },
      manual ?? t(external ? copy.externalResult : copy.actionApplied, language),
    );
    setExternalInstructions(result.externalInstructions);
    if (result.transformedRolls?.[0]) setCompletedRoll(result.transformedRolls[0]);
    const request = result.rollRequests[0];
    if (request) {
      // The dice interface names the roll by its card and feature, as written
      // on the card, never by their identifiers.
      const content = getCard(request.source.definitionId, resourceLanguage(language))?.content;
      const feature = content?.features.find((item) => item.id === request.source.featureId)?.name;
      const named = {
        ...request,
        label: request.label ?? (content ? [content.name, feature].filter(Boolean).filter((part, index, parts) => parts.indexOf(part) === index).join(" · ") : undefined),
      };
      // What the Sheet's state gives the roll, read after the action applied.
      const stats = resolvePlayerCharacterStatsWithCards(result.character, result.cards);
      const prepared = (roll: CardRollRequest) =>
        withRollEdges(roll, stats, (source) => sourceShortName(source, language));
      // A roll that holds only a bonus, or only advantage or disadvantage,
      // joins the roll being prepared; with none it waits for the next one.
      const bonus = request.bonusOnly ? request.bonuses?.[0] : undefined;
      const pressed = request.bonusOnly ? request.edges?.[0] : undefined;
      const edge = pressed ? { ...pressed, label: named.label ?? pressed.label } : undefined;
      if (bonus || edge) {
        requestCardRollBonus({
          bonus,
          edge,
          fallback: prepared({ ...named, edges: edge ? [edge] : undefined }),
        });
      } else requestCardRoll(prepared(named));
    }
  };

  const execute = (input: ExecuteCardActionInput) => {
    try {
      commitCardActionResult(executeCardAction(input));
    } catch (error) {
      reportError(error);
    }
  };

  const commitCompanionResult = (result: RangerCompanionActionResult) => {
    // A use the action spends is marked on the card that declares it.
    const cards = (result.cardUses ?? []).reduce<CharacterCardInstance[]>((current, use) => {
      const instance = current.find((card) => card.definitionId === use.definitionId);
      return instance
        ? mutateCardState({
            character: result.character,
            cards: current,
            instanceId: instance.id,
            featureId: use.featureId,
            stateId: use.stateId,
            operation: "increment",
          })
        : current;
    }, record.cards);
    commit(
      { ...record, marked: result.character.marked, companion: result.companion, cards },
      t(copy.actionApplied, language),
    );
    // Named by the Companion, never by the roll's identifiers.
    if (result.rollRequests[0]) {
      // The Companion gains what applies to its owner, also on its rolls.
      requestCardRoll(
        withRollEdges(
          {
            ...result.rollRequests[0],
            label: result.companion.name.trim() || t(copy.companionRollLabel, language),
          },
          resolvePlayerCharacterStatsWithCards(result.character, cards),
          (source) => sourceShortName(source, language),
        ),
      );
    }
    if (result.guidance[0]) {
      setNotice(
        result.guidance
          .map((guidance) => rangerCompanionGuidanceText(guidance, language))
          .join(" "),
      );
    }
  };

  const recall = (incomingId: string, outgoingId?: string, perfectRecall?: boolean) => {
    try {
      const result = recallDomainCard({
        character: hydrated.character,
        cards: record.cards,
        incomingInstanceId: incomingId,
        outgoingInstanceId: outgoingId,
        perfectRecall,
      });
      commit(
        { ...record, marked: result.character.marked, cards: result.cards },
        t(copy.recalled, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const updateCharacter = (character: PlayerCharacterSheetData) => {
    const cards = applyBeastformCharacterEvent({
      character,
      cards: record.cards,
      event: { kind: "resourceChanged" },
    });
    commit({
      ...record,
      marked: character.marked,
      conditions: character.conditions ?? record.conditions,
      scars: character.scars ?? record.scars,
      cards,
      equipment: record.equipment.map((reference) => {
        const item = character.equipment.find(
          (candidate) => candidate.id === reference.id,
        );
        const { switchesOn: _stored, ...rest } = reference;
        void _stored;
        return {
          ...rest,
          equippedSlot: item?.equippedSlot ?? null,
          ...(item?.switchesOn?.length ? { switchesOn: item.switchesOn } : {}),
        };
      }),
    });
  };

  const moveForRest = (instanceId: string, zone: "loadout" | "vault") => {
    try {
      commit(
        {
          ...record,
          cards: rearrangeDomainCardsForRest(record.cards, { [instanceId]: zone }),
        },
        // Outside a rest this is only ever a free move to the Vault.
        t(restPlanning ? copy.restMoved : copy.vaulted, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  /** Applies a whole rest at once: its moves and, if chosen, its refresh. */
  const confirmRest = ({ kind, moves, refresh }: ConfirmedRest) => {
    try {
      const result = applyRest({
        character: hydrated.character,
        cards: record.cards,
        companion: record.companion ?? null,
        kind,
        moves,
        refresh,
        resolvedStats: resolvePlayerCharacterStatsWithCards(
          hydrated.character,
          record.cards,
        ),
      });
      commit(
        {
          ...record,
          marked: result.character.marked,
          cards: result.cards,
          companion: result.companion,
        },
        t(kind === "short" ? restCopy.shortDone : restCopy.longDone, language),
      );
      setRestView(null);
    } catch (error) {
      reportError(error);
    }
  };

  const applyLifecycle = (event: SessionEvent) => {
    try {
      const result = applyCardLifecycleEventWithCharacter(record.cards, event, hydrated.character);
      commit(
        { ...record, marked: result.character.marked, cards: result.cards },
        t(restCopy.sessionDone, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const changeCardState: CharacterCardsCommands["changeState"] = (
    instanceId,
    featureId,
    stateId,
    operation,
    value,
  ) => {
    try {
      commit({
        ...record,
        cards: mutateCardState({
          character: hydrated.character,
          cards: record.cards,
          instanceId,
          featureId,
          stateId,
          operation,
          value,
          values:
            operation === "store" && typeof value === "number"
              ? [value]
              : undefined,
          lifecycleWindow: longRestPlanning ? "longRest" : undefined,
        }),
      });
    } catch (error) {
      reportError(error);
    }
  };

  const enterCharacterBeastform: BeastformPanelContract["enter"] = (
    selection,
    evolutionTrait,
  ) => {
    try {
      const result = enterBeastform({
        character: hydrated.character,
        cards: record.cards,
        selection,
        evolutionTrait,
      });
      commit(
        { ...record, marked: result.character.marked, cards: result.cards },
        t(copy.actionApplied, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const leaveCharacterBeastform = () => {
    try {
      commit(
        { ...record, cards: leaveBeastform(record.cards) },
        t(copy.actionApplied, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const changeBeastformFavorites = (
    change: () => PlayerCharacterRecord["cards"],
  ) => {
    try {
      commit({ ...record, cards: change() }, t(copy.actionApplied, language));
    } catch (error) {
      reportError(error);
    }
  };

  const restoreCharacterBeastformAction = (
    featureId: string,
    actionId: string,
  ) => {
    try {
      commit(
        {
          ...record,
          cards: restoreBeastformActionUse(
            record.cards,
            featureId,
            actionId,
          ),
        },
        t(copy.actionApplied, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const executeCharacterBeastformAction = (
    featureId: string,
    actionId: string,
  ) => {
    try {
      commitCardActionResult(
        executeBeastformFeatureAction({
          character: hydrated.character,
          cards: record.cards,
          featureId,
          actionId,
        }),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const changeCompanion: RangerCompanionPanelContract["change"] = (
    companion,
  ) => {
    try {
      // Projection validates canonical training budgets and repeat limits before saving.
      projectPlayerCharacterRecord(
        { ...record, companion },
        resourceLanguage(language),
        definitions,
      );
      commit(
        { ...record, companion },
        t(copy.actionApplied, language),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const executeCompanionAction: RangerCompanionPanelContract["execute"] = (
    input,
  ) => {
    if (!record.companion) return;
    try {
      commitCompanionResult(
        executeRangerCompanionAction({
          ...input,
          character: hydrated.character,
          companion: record.companion,
          cards: record.cards,
          loyalFriendUsed: cardUseSpent(record.cards, LOYAL_FRIEND_USE),
          joinedAtLevel: companionLevel(record).joinedAtLevel,
          resolvedStats: resolvePlayerCharacterStatsWithCards(
            hydrated.character,
            record.cards,
          ),
          damageProficiencyBonus: deriveActiveCardDamageProficiencyModifiers(
            hydrated.character,
            record.cards,
          ).reduce((sum, entry) => sum + entry.value, 0),
        }),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const cardName = (definitionId: string) =>
    getCard(definitionId, resourceLanguage(language))?.content.name ?? definitionId;

  const equipmentName = (definitionId: string) =>
    getEquipment(definitionId, resourceLanguage(language))?.name ?? definitionId;

  const addExtraCard = (definitionId: string) => {
    try {
      commit(
        addExtraDomainCard(record, definitionId).record,
        t(copy.extraAdded, language).replace("{name}", cardName(definitionId)),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const removeExtraCard = (instanceId: string) => {
    const definitionId = record.cards.find((card) => card.id === instanceId)
      ?.definitionId;
    try {
      commit(
        removeExtraDomainCard(record, instanceId),
        t(copy.extraRemoved, language).replace(
          "{name}",
          definitionId ? cardName(definitionId) : "",
        ),
      );
    } catch (error) {
      reportError(error);
    }
  };

  const cardCommands: CharacterCardsCommands = {
    execute,
    recall,
    changeState: changeCardState,
    changeShapeshifterFeature: (source) => {
      try { commit(selectShapeshifterFeature(record, source)); }
      catch (error) { reportError(error); }
    },
    returnToOriginalForm: () => {
      try { commit(returnToOriginalForm(record)); }
      catch (error) { reportError(error); }
    },
    moveForRest,
  };

  const cardsPanel = (
    <CharacterCardsWorkspace
      model={{
        language,
        character: hydrated.character,
        cards: hydrated.cards,
        resolvedCards: hydrated.resolvedCards,
      }}
      feedback={{
        notice,
        noticeKey: announcement.key,
        noticeTone: announcement.tone,
        completedRoll,
        externalInstructions,
      }}
      lifecycle={{ restPlanning, longRestPlanning }}
      commands={cardCommands}
      beastform={{
        enter: enterCharacterBeastform,
        leave: leaveCharacterBeastform,
        executeAction: executeCharacterBeastformAction,
        restoreAction: restoreCharacterBeastformAction,
        saveFavorite: (name, selection) =>
          changeBeastformFavorites(() =>
            saveBeastformFavorite(record.cards, name, selection),
          ),
        removeFavorite: (name) =>
          changeBeastformFavorites(() =>
            removeBeastformFavorite(record.cards, name),
          ),
      }}
      rangerCompanion={{
        companion: hydrated.companion,
        change: changeCompanion,
        execute: executeCompanionAction,
        openRest: () => setRestView("short"),
      }}
      extraCards={{
        instanceIds: extraCardInstanceIds(record),
        ownedDefinitionIds: ownedCardDefinitionIds(record),
        add: addExtraCard,
        remove: removeExtraCard,
      }}
    />
  );

  return (
    <>
      {hydrated.assessment.summary.invalid > 0 ? (
        <aside
          role="alert"
          className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3 rounded-lg border border-blood/60 bg-blood/10 px-4 py-3">
            <p className="text-sm leading-relaxed text-bone">
              <span className="font-semibold text-blood-bright">
                {hydrated.assessment.summary.invalid}
              </span>{" "}
              {t(copy.invalidChoices, language)}
            </p>
            <Link
              href={`/personaje/${record.id}/crear` as Route}
              className="inline-flex min-h-11 items-center rounded-lg border border-blood/60 px-4 text-sm font-semibold text-bone hover:bg-blood/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t(copy.fixInBuilder, language)}
            </Link>
          </div>
        </aside>
      ) : null}
      <PlayerCharacterSheet
        language={language}
        character={hydrated.character}
        cards={record.cards}
        companion={hydrated.companion}
        assessment={hydrated.assessment}
        projectedStats={hydrated.projectedStats}
        cardsContent={cardsPanel}
        restControl={
          <RestModule
            language={language}
            character={hydrated.character}
            cards={record.cards}
            companion={record.companion ?? null}
            view={restView}
            onViewChange={setRestView}
            arrangeCards={
              <ManageDomainLoadoutButton
                language={language}
                cards={record.cards}
                recall="free"
                notice={notice}
                extraInstanceIds={extraCardInstanceIds(record)}
                onMove={(instanceId, zone) => moveForRest(instanceId, zone)}
              />
            }
            onConfirmRest={confirmRest}
            onSessionEvent={applyLifecycle}
            onStateChange={changeCardState}
            onRollDowntime={() =>
              requestCardRoll({
                id: `${record.id}:rest:downtime:${Date.now()}`,
                characterId: record.id,
                rollType: "feature",
                dice: [{ sides: 4, tone: "neutral" }],
                modifier: characterTier(record.level),
                source: {
                  instanceId: "rest",
                  definitionId: "rest",
                  featureId: "downtime-move",
                  actionId: "roll-amount",
                  mechanicId: "amount",
                },
              })
            }
          />
        }
        tab={searchParams?.get("tab") ?? null}
        onTabChange={(tab) => {
          // Replace, so Back leaves the Sheet instead of stepping through tabs.
          const url = new URL(window.location.href);
          if (tab === "cards") url.searchParams.delete("tab");
          else url.searchParams.set("tab", tab);
          window.history.replaceState(null, "", url);
        }}
        editHref={`/personaje/${record.id}/crear`}
        subtitle={t(copy.saved, language)}
        onCharacterChange={updateCharacter}
        inventoryManagement={{
          ownedCounts: ownedEquipmentCounts(record),
          onAdd: (definitionId) => {
            try {
              commit(
                addEquipmentToInventory(record, definitionId),
                t(sheetCopy.itemAdded, language).replace("{name}", equipmentName(definitionId)),
              );
            } catch (error) {
              reportError(error);
            }
          },
          customObjectsFull: record.customObjects.length >= CUSTOM_OBJECT_LIMIT,
          onAddCustom: (object) => {
            try {
              commit(
                addCustomObject(record, object),
                t(sheetCopy.itemAdded, language).replace("{name}", object.name.trim()),
              );
            } catch (error) {
              reportError(error);
            }
          },
          onRemoveCustom: (id) => {
            const name = record.customObjects.find((entry) => entry.id === id)?.name;
            try {
              commit(
                removeCustomObject(record, id),
                t(sheetCopy.itemRemoved, language).replace("{name}", name ?? ""),
              );
            } catch (error) {
              reportError(error);
            }
          },
          onRemove: (id) => {
            const definitionId = record.equipment.find((item) => item.id === id)
              ?.definitionId;
            try {
              commit(
                removeEquipmentFromInventory(record, id),
                t(sheetCopy.itemRemoved, language).replace(
                  "{name}",
                  definitionId ? equipmentName(definitionId) : "",
                ),
              );
            } catch (error) {
              reportError(error);
            }
          },
        }}
        onStartingSupplyRemove={(id) => {
          try { commit(removeStartingSupply(record, id)); }
          catch (error) { reportError(error); }
        }}
        onGoldChange={(unit, value) => {
          try { commit(setGoldBalance(record, unit, value)); }
          catch (error) { reportError(error); }
        }}
      />
    </>
  );
}
