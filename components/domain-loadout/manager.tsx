"use client";

import { useId, useRef, useState } from "react";
import { getCard } from "@/lib/card-catalog";
import {
  MAX_DOMAIN_LOADOUT_SIZE,
  canEnterVault,
  countDomainCardsTowardLoadoutLimit,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type { DomainCardDefinition } from "@/lib/card-types";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { InitialDomainCardOption } from "@/lib/initial-domain-cards";
import { copy as cardsCopy } from "@/components/character-cards/copy";
import { DomainCardDetails } from "@/components/player-character-builder/domain-card-details";
import { FloatingDialog } from "@/components/ui/floating-dialog";
import { Pagination, paginate } from "@/components/ui/pagination";

/** Vault cards on one page of the manager's list. */
const VAULT_PAGE_SIZE = 8;

export type DomainZone = "loadout" | "vault";

const copy = {
  manage: {
    en: "Manage Loadout & Vault",
    es: "Gestionar Equipamiento y Bóveda",
    pt: "Gerenciar Loadout e Cofre",
  },
  title: {
    en: "Loadout & Vault",
    es: "Equipamiento y Bóveda",
    pt: "Loadout e Cofre",
  },
  helpFree: {
    en: "Drag a card between the columns, or select it and use the button. Up to {max} cards fit in the Loadout.",
    es: "Arrastra una carta entre las columnas, o selecciónala y usa el botón. En el Equipamiento caben hasta {max} cartas.",
    pt: "Arraste uma carta entre as colunas, ou selecione-a e use o botão. Cabem até {max} cartas no Loadout.",
  },
  helpStress: {
    en: "Moving a card to the Vault is free. Outside a rest, recalling one to the Loadout marks Stress equal to its Recall Cost.",
    es: "Mover una carta a la Bóveda es gratis. Fuera de un descanso, recuperar una al Equipamiento marca Estrés igual a su Coste de Recuperación.",
    pt: "Mover uma carta para o Cofre é grátis. Fora de um descanso, recuperar uma para o Loadout marca Estresse igual ao seu Custo de Recuperação.",
  },
  loadout: { en: "Loadout", es: "Equipamiento", pt: "Loadout" },
  vault: { en: "Vault", es: "Bóveda", pt: "Cofre" },
  empty: { en: "No cards here.", es: "No hay cartas aquí.", pt: "Nenhuma carta aqui." },
  none: {
    en: "This character has no Domain Cards yet.",
    es: "Este personaje aún no tiene Cartas de Dominio.",
    pt: "Este personagem ainda não tem Cartas de Domínio.",
  },
  pick: {
    en: "Select a card to read what it does.",
    es: "Selecciona una carta para leer qué hace.",
    pt: "Selecione uma carta para ler o que ela faz.",
  },
  toVault: { en: "Move to Vault", es: "Mover a la Bóveda", pt: "Mover para o Cofre" },
  toLoadout: {
    en: "Move to Loadout",
    es: "Mover al Equipamiento",
    pt: "Mover para o Loadout",
  },
  recall: {
    en: "Recall to Loadout · mark {cost} Stress",
    es: "Recuperar al Equipamiento · marca {cost} de Estrés",
    pt: "Recuperar para o Loadout · marca {cost} de Estresse",
  },
  full: {
    en: "The Loadout is full. Move a card to the Vault first.",
    es: "El Equipamiento está lleno. Mueve antes una carta a la Bóveda.",
    pt: "O Loadout está cheio. Mova antes uma carta para o Cofre.",
  },
  staysInLoadout: {
    en: "This card cannot be moved to the Vault.",
    es: "Esta carta no puede moverse a la Bóveda.",
    pt: "Esta carta não pode ser movida para o Cofre.",
  },
  staysInVault: {
    en: "This card stays in the Vault permanently.",
    es: "Esta carta se queda en la Bóveda de forma permanente.",
    pt: "Esta carta fica no Cofre permanentemente.",
  },
  confirmRecall: {
    en: "Recalling {name} marks {cost} Stress. Confirm with the button.",
    es: "Recuperar {name} marca {cost} de Estrés. Confírmalo con el botón.",
    pt: "Recuperar {name} marca {cost} de Estresse. Confirme com o botão.",
  },
  moved: { en: "{name} moved to {zone}.", es: "{name} pasó a {zone}.", pt: "{name} foi para {zone}." },
  locked: { en: "fixed", es: "fija", pt: "fixa" },
  level: { en: "L{level}", es: "N{level}", pt: "N{level}" },
  close: { en: "Close", es: "Cerrar", pt: "Fechar" },
  filterDomain: { en: "Domain", es: "Dominio", pt: "Domínio" },
  filterLevel: { en: "Level", es: "Nivel", pt: "Nível" },
  filterAll: { en: "All", es: "Todos", pt: "Todos" },
  noMatch: {
    en: "No Vault card matches these filters.",
    es: "Ninguna carta de la Bóveda coincide con estos filtros.",
    pt: "Nenhuma carta do Cofre corresponde a estes filtros.",
  },
} as const;

interface Entry {
  instance: CharacterCardInstance;
  card: InitialDomainCardOption;
  zone: DomainZone;
  /** Why the card cannot leave its zone, when it cannot. */
  lockedReason?: string;
}

function domainEntries(
  cards: readonly CharacterCardInstance[],
  language: Language,
): Entry[] {
  const locale = resourceLanguage(language);
  return cards.flatMap((instance) => {
    if (instance.location.kind !== "domain") return [];
    const card = getCard(instance.definitionId, locale);
    if (card?.family !== "domain") return [];
    const definition = card as DomainCardDefinition;
    const zone = instance.location.zone;
    const lockedReason =
      definition.loadoutPolicy.vaultPermanent === true
        ? t(copy.staysInVault, language)
        : zone === "loadout" && !canEnterVault(instance)
          ? t(copy.staysInLoadout, language)
          : undefined;
    return [{ instance, card: card as InitialDomainCardOption, zone, lockedReason }];
  });
}

/**
 * Floating Loadout and Vault manager shared by the Builder and the Sheet.
 * It only shows the cards and asks the host to move one; the host owns the
 * rule (free in the Builder and during a rest, Stress for a recall otherwise).
 */
export function DomainLoadoutManager({
  language,
  cards,
  recall,
  notice,
  homebrewInstanceIds,
  recallReduction,
  onMove,
  onClose,
}: {
  language: Language;
  cards: readonly CharacterCardInstance[];
  /** "stress": a Vault → Loadout move marks Stress equal to the Recall Cost. */
  recall: "free" | "stress";
  /** Latest host message, shown inside the dialog. */
  notice?: string;
  /**
   * Cards the player added outside the build rules; tagged in the lists.
   * Required, so every place that opens the manager shows the same marks.
   */
  homebrewInstanceIds: ReadonlySet<string>;
  /**
   * The Wizard's Perfect Recall use is available: a recall may spend it to
   * lower the Recall Cost by 1. Only meaningful with `recall="stress"`.
   */
  /**
   * A declared way to recall for less Stress that has a use left, offered as
   * an option of the recall (Perfect Recall).
   */
  recallReduction?: { name: string; amount: number };
  /** Asks the host to move a card. Returns an error message when rejected. */
  onMove: (
    instanceId: string,
    zone: DomainZone,
    options?: { perfectRecall?: boolean },
  ) => string | void;
  onClose: () => void;
}) {
  const titleId = useId();
  const helpId = useId();
  const detailRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<DomainZone | null>(null);
  const [message, setMessage] = useState("");
  const [usePerfectRecall, setUsePerfectRecall] = useState(false);
  const [vaultDomain, setVaultDomain] = useState("all");
  const [vaultLevel, setVaultLevel] = useState(0);
  const [vaultPage, setVaultPage] = useState(0);

  const entries = domainEntries(cards, language);
  const selected = entries.find((entry) => entry.instance.id === selectedId);
  const loadoutCount = countDomainCardsTowardLoadoutLimit(cards);
  const zoneName = (zone: DomainZone) => t(copy[zone], language);

  const blockedReason = (entry: Entry, zone: DomainZone) => {
    if (entry.lockedReason) return entry.lockedReason;
    if (
      zone === "loadout" &&
      entry.card.loadoutPolicy.countsTowardLimit &&
      loadoutCount >= MAX_DOMAIN_LOADOUT_SIZE
    ) {
      return t(copy.full, language);
    }
    return undefined;
  };
  const recallCost = (entry: Entry, zone: DomainZone) =>
    recall === "stress" && zone === "loadout" ? entry.card.recallCost : 0;

  const move = (entry: Entry, zone: DomainZone) => {
    if (entry.zone === zone) return;
    const blocked = blockedReason(entry, zone);
    if (blocked) {
      setMessage(blocked);
      return;
    }
    const perfectRecall =
      usePerfectRecall && recallReduction !== undefined && recallCost(entry, zone) > 0;
    const error = onMove(
      entry.instance.id,
      zone,
      perfectRecall ? { perfectRecall: true } : undefined,
    );
    if (perfectRecall) setUsePerfectRecall(false);
    setMessage(
      error ??
        t(copy.moved, language)
          .replace("{name}", entry.card.content.name)
          .replace("{zone}", zoneName(zone)),
    );
  };

  const drop = (zone: DomainZone, instanceId: string) => {
    setDragOver(null);
    const entry = entries.find((item) => item.instance.id === instanceId);
    if (!entry || entry.zone === zone) return;
    setSelectedId(entry.instance.id);
    const cost = recallCost(entry, zone);
    if (cost > 0 && !blockedReason(entry, zone)) {
      // Marking Stress needs an explicit confirmation, not just a drop: bring
      // the card's recall control into view so the next tap is obvious.
      requestAnimationFrame(() =>
        detailRef.current?.scrollIntoView?.({ block: "nearest" }),
      );
      setMessage(
        t(copy.confirmRecall, language)
          .replace("{name}", entry.card.content.name)
          .replace("{cost}", String(cost)),
      );
      return;
    }
    move(entry, zone);
  };

  const target: DomainZone | undefined = selected
    ? selected.zone === "loadout"
      ? "vault"
      : "loadout"
    : undefined;
  const targetBlocked =
    selected && target ? blockedReason(selected, target) : undefined;
  const fullCost = selected && target ? recallCost(selected, target) : 0;
  const offerPerfectRecall = recallReduction !== undefined && fullCost > 0;
  const targetCost =
    offerPerfectRecall && usePerfectRecall
      ? Math.max(0, fullCost - recallReduction.amount)
      : fullCost;

  return (
    <FloatingDialog
      labelledBy={titleId}
      describedBy={helpId}
      onClose={onClose}
      size="xl"
      fixedHeight
    >
      <header className="flex items-start justify-between gap-3 border-b border-edge-soft px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h2 id={titleId} className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold">
            {t(copy.title, language)}
          </h2>
          <p id={helpId} className="mt-1 text-sm leading-relaxed text-ash">
            {t(recall === "stress" ? copy.helpStress : copy.helpFree, language).replace(
              "{max}",
              String(MAX_DOMAIN_LOADOUT_SIZE),
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 shrink-0 rounded-[10px] border border-gold-dim px-3 text-sm text-gold-bright hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
        >
          {t(copy.close, language)}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        {entries.length === 0 ? (
          <p className="text-mist">{t(copy.none, language)}</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]">
            {(["loadout", "vault"] as const).map((zone) => {
              const inZone = entries.filter((entry) => entry.zone === zone);
              // The Vault always reads by Domain, then Level, then name.
              const vaultSorted = [...inZone].sort(
                (left, right) =>
                  left.card.domain.localeCompare(right.card.domain) ||
                  left.card.level - right.card.level ||
                  left.card.content.name.localeCompare(right.card.content.name),
              );
              const domains = [...new Set(vaultSorted.map((entry) => entry.card.domain))];
              const levels = [...new Set(vaultSorted.map((entry) => entry.card.level))].sort(
                (left, right) => left - right,
              );
              // A filter whose value left the Vault falls back to "all".
              const domainFilter = domains.includes(vaultDomain as (typeof domains)[number])
                ? vaultDomain
                : "all";
              const levelFilter = levels.includes(vaultLevel) ? vaultLevel : 0;
              const matching =
                zone === "loadout"
                  ? inZone
                  : vaultSorted.filter(
                      (entry) =>
                        (domainFilter === "all" || entry.card.domain === domainFilter) &&
                        (levelFilter === 0 || entry.card.level === levelFilter),
                    );
              // The Loadout holds at most five cards; only the Vault is paged.
              const paged =
                zone === "vault"
                  ? paginate(matching, vaultPage, VAULT_PAGE_SIZE)
                  : { items: matching, page: 0, pageCount: 1 };
              const shown = paged.items;
              const filterClass =
                "mt-1 min-h-11 w-full rounded-lg border border-edge bg-ink px-2 text-sm text-bone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright";
              return (
                <section
                  key={zone}
                  aria-label={zoneName(zone)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOver(zone);
                  }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(event) => {
                    event.preventDefault();
                    drop(zone, event.dataTransfer.getData("text/plain"));
                  }}
                  // Stacked (below lg): Loadout, the chosen card, then the Vault,
                  // so the card's text and its move control sit between the
                  // two lists instead of under a long Vault.
                  className={`min-w-0 rounded-[14px] border p-3 transition-colors ${
                    zone === "vault" ? "max-lg:order-3" : "max-lg:order-1"
                  } ${
                    dragOver === zone
                      ? "border-gold bg-gold/10"
                      : "border-gold-dim bg-field"
                  }`}
                >
                  <h3 className="flex items-baseline justify-between gap-2 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
                    {zoneName(zone)}
                    <span className="font-mono text-xs tracking-normal text-ash">
                      {zone === "loadout"
                        ? `${loadoutCount}/${MAX_DOMAIN_LOADOUT_SIZE}`
                        : inZone.length}
                    </span>
                  </h3>
                  {zone === "vault" && inZone.length > 1 ? (
                    <div data-vault-filters className="mt-3 grid grid-cols-2 gap-2">
                      <label className="text-xs text-mist">
                        {t(copy.filterDomain, language)}
                        <select
                          className={filterClass}
                          value={domainFilter}
                          onChange={(event) => {
                            setVaultDomain(event.target.value);
                            setVaultPage(0);
                          }}
                        >
                          <option value="all">{t(copy.filterAll, language)}</option>
                          {domains.map((domain) => (
                            <option key={domain} value={domain}>
                              {domain}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-mist">
                        {t(copy.filterLevel, language)}
                        <select
                          className={filterClass}
                          value={levelFilter}
                          onChange={(event) => {
                            setVaultLevel(Number(event.target.value));
                            setVaultPage(0);
                          }}
                        >
                          <option value={0}>{t(copy.filterAll, language)}</option>
                          {levels.map((level) => (
                            <option key={level} value={level}>
                              {level}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : null}
                  {shown.length === 0 ? (
                    <p className="mt-3 rounded-[10px] border border-dashed border-edge p-3 text-sm text-mist">
                      {t(inZone.length === 0 ? copy.empty : copy.noMatch, language)}
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {shown.map((entry) => {
                        const isSelected = entry.instance.id === selectedId;
                        return (
                          <li key={entry.instance.id}>
                            {/* A div, not a <button>: Firefox does not start a
                                drag from a button element. */}
                            <div
                              role="button"
                              tabIndex={0}
                              draggable={!entry.lockedReason}
                              onKeyDown={(event) => {
                                if (event.key !== "Enter" && event.key !== " ") return;
                                event.preventDefault();
                                setSelectedId(entry.instance.id);
                                setMessage("");
                              }}
                              onDragStart={(event) => {
                                event.dataTransfer.setData(
                                  "text/plain",
                                  entry.instance.id,
                                );
                                event.dataTransfer.effectAllowed = "move";
                              }}
                              onClick={() => {
                                setSelectedId(entry.instance.id);
                                setMessage("");
                              }}
                              aria-pressed={isSelected}
                              // Opaque in every state and on its own layer: a
                              // touch drag lifts a snapshot of the row, and a
                              // see-through or shared layer drags its
                              // neighbours and a black box along with it.
                              className={`flex min-h-11 w-full transform-gpu select-none items-center justify-between gap-2 overflow-hidden rounded-[10px] border px-3 py-2 text-left text-sm [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${
                                entry.lockedReason ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
                              } ${
                                isSelected
                                  ? "border-gold bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card-face))] text-bone"
                                  : "border-edge bg-card-face text-ash hover:border-gold-dim hover:text-bone"
                              }`}
                            >
                              <span className="min-w-0 wrap-break-word font-semibold">
                                {entry.card.content.name}
                                {homebrewInstanceIds.has(entry.instance.id) ? (
                                  <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-gold px-1.5 py-px align-middle font-display text-[9px] font-bold uppercase tracking-[0.12em] text-gold-bright">
                                    Homebrew
                                  </span>
                                ) : null}
                              </span>
                              <span className="shrink-0 text-xs text-mist">
                                {entry.card.domain} ·{" "}
                                {t(copy.level, language).replace(
                                  "{level}",
                                  String(entry.card.level),
                                )}
                                {entry.lockedReason
                                  ? ` · ${t(copy.locked, language)}`
                                  : ""}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {zone === "vault" ? (
                    <Pagination
                      language={language}
                      label={zoneName(zone)}
                      page={paged.page}
                      pageCount={paged.pageCount}
                      onChange={setVaultPage}
                    />
                  ) : null}
                </section>
              );
            })}

            <section
              ref={detailRef}
              aria-label={selected?.card.content.name ?? t(copy.pick, language)}
              className="min-w-0 scroll-mt-3 max-lg:order-2"
            >
              {selected && target ? (
                <>
                  <div className="-mt-3">
                    <DomainCardDetails card={selected.card} language={language} />
                  </div>
                  {offerPerfectRecall ? (
                    <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-edge bg-field px-3 text-sm text-ash has-checked:border-gold">
                      <input
                        type="checkbox"
                        checked={usePerfectRecall}
                        onChange={(event) =>
                          setUsePerfectRecall(event.target.checked)
                        }
                      />
                      {t(cardsCopy.recallReduction, language)
                        .replace("{name}", recallReduction.name)
                        .replace("{amount}", String(recallReduction.amount))}
                    </label>
                  ) : null}
                  <button
                    type="button"
                    disabled={Boolean(targetBlocked)}
                    onClick={() => move(selected, target)}
                    className="mt-3 min-h-11 rounded-[10px] border border-gold bg-gold/14 px-4 text-sm text-gold-bright hover:bg-gold/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    {target === "vault"
                      ? t(copy.toVault, language)
                      : fullCost > 0
                        ? t(copy.recall, language).replace(
                            "{cost}",
                            String(targetCost),
                          )
                        : t(copy.toLoadout, language)}
                  </button>
                  {targetBlocked ? (
                    <p className="mt-2 text-sm text-ash">{targetBlocked}</p>
                  ) : null}
                </>
              ) : (
                <p className="rounded-[14px] border border-dashed border-edge p-4 text-sm text-mist">
                  {t(copy.pick, language)}
                </p>
              )}
            </section>
          </div>
        )}
        <p role="status" className="mt-3 min-h-5 text-sm text-bone">
          {message || notice || ""}
        </p>
      </div>
    </FloatingDialog>
  );
}

/** Trigger plus dialog; focus returns to the trigger when the dialog closes. */
export function ManageDomainLoadoutButton({
  className,
  ...manager
}: Omit<React.ComponentProps<typeof DomainLoadoutManager>, "onClose"> & {
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={
          className ??
          "min-h-11 rounded-lg border border-gold-dim px-4 text-sm font-semibold text-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        }
      >
        {t(copy.manage, manager.language)}
      </button>
      {open ? (
        <DomainLoadoutManager
          {...manager}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}
