import type { LocalizedText } from "@/lib/i18n-core";
import type { DowntimeMoveId, RestDowntimeErrorCode } from "@/lib/rest-downtime";
import type { PlayerResource } from "@/lib/player-resource";

const text = (en: string, es: string, pt: string): LocalizedText => ({
  en,
  es,
  pt,
});

/** Names of the downtime moves, as fixed in the localization glossary. */
export const downtimeMoveCopy: Record<DowntimeMoveId, LocalizedText> = {
  "tend-to-wounds": text("Tend to Wounds", "Atender heridas", "Tratar ferimentos"),
  "clear-stress": text("Clear Stress", "Limpiar Estrés", "Limpar Estresse"),
  "repair-armor": text("Repair Armor", "Reparar armadura", "Reparar armadura"),
  prepare: text("Prepare", "Prepararse", "Preparar-se"),
  "tend-to-all-wounds": text(
    "Tend to All Wounds",
    "Atender todas las heridas",
    "Tratar todos os ferimentos",
  ),
  "clear-all-stress": text(
    "Clear All Stress",
    "Limpiar todo el Estrés",
    "Limpar todo o Estresse",
  ),
  "repair-all-armor": text(
    "Repair All Armor",
    "Reparar toda la armadura",
    "Reparar toda a armadura",
  ),
  "work-on-a-project": text(
    "Work on a Project",
    "Trabajar en un proyecto",
    "Trabalhar em um projeto",
  ),
  other: text("Other", "Otro", "Outro"),
};

export const restResourceCopy: Record<PlayerResource, LocalizedText> = {
  hp: text("Hit Points", "Puntos de vida", "Pontos de vida"),
  stress: text("Stress", "Estrés", "Estresse"),
  hope: text("Hope", "Esperanza", "Esperança"),
  armorSlots: text("Armor Slots", "Espacios de armadura", "Espaços de armadura"),
};

export const restErrorCopy: Record<RestDowntimeErrorCode, LocalizedText> = {
  "too-many-moves": text(
    "A rest has at most four moves.",
    "Un descanso tiene como máximo cuatro movimientos.",
    "Um descanso tem no máximo quatro movimentos.",
  ),
  "move-not-in-rest": text(
    "That move is not available in this rest.",
    "Ese movimiento no está disponible en este descanso.",
    "Esse movimento não está disponível neste descanso.",
  ),
  "invalid-amount": text(
    "Enter an amount from 1 to {max}.",
    "Escribe una cantidad de 1 a {max}.",
    "Digite uma quantidade de 1 a {max}.",
  ),
  "invalid-target": text(
    "That move cannot be used on an ally.",
    "Ese movimiento no se puede usar en un aliado.",
    "Esse movimento não pode ser usado em um aliado.",
  ),
};

export const restCopy = {
  title: text("Rest and session", "Descanso y sesión", "Descanso e sessão"),
  close: text("Close", "Cerrar", "Fechar"),
  views: text("Rest or session", "Descanso o sesión", "Descanso ou sessão"),
  short: text("Short Rest", "Descanso corto", "Descanso curto"),
  long: text("Long Rest", "Descanso largo", "Descanso longo"),
  session: text("Session", "Sesión", "Sessão"),

  cardsStep: text("Cards", "Cartas", "Cartas"),
  cardsHint: text(
    "Before your moves, you can move cards between {loadout} and {vault} at no cost.",
    "Antes de tus movimientos puedes mover cartas entre {loadout} y {vault} sin coste.",
    "Antes dos seus movimentos, você pode mover cartas entre {loadout} e {vault} sem custo.",
  ),

  longChanges: text(
    "Changes allowed during a Long Rest",
    "Cambios permitidos durante un descanso largo",
    "Mudanças permitidas durante um descanso longo",
  ),

  movesStep: text(
    "Downtime moves",
    "Movimientos de descanso",
    "Movimentos de descanso",
  ),
  moveRow: text("Move {n}", "Movimiento {n}", "Movimento {n}"),
  noMove: text("No move", "Sin movimiento", "Sem movimento"),
  longMoves: text(
    "Use a Long Rest move",
    "Usar un movimiento de descanso largo",
    "Usar um movimento de descanso longo",
  ),
  amount: text("Amount", "Cantidad", "Quantidade"),
  amountHint: text(
    "Roll 1d4 + {tier} and enter the result (1 to {max}).",
    "Tira 1d4 + {tier} y escribe el resultado (de 1 a {max}).",
    "Role 1d4 + {tier} e digite o resultado (de 1 a {max}).",
  ),
  roll: text("Roll 1d4 + {tier}", "Tirar 1d4 + {tier}", "Rolar 1d4 + {tier}"),
  target: text("For", "Para", "Para"),
  myself: text("Myself", "Yo", "Eu"),
  ally: text("An ally", "Un aliado", "Um aliado"),
  myArmor: text("My armor", "Mi armadura", "Minha armadura"),
  allyArmor: text(
    "An ally's armor",
    "La armadura de un aliado",
    "A armadura de um aliado",
  ),
  withParty: text(
    "With one or more party members (2 Hope)",
    "Con uno o más miembros del grupo (2 Esperanzas)",
    "Com um ou mais membros do grupo (2 Esperanças)",
  ),
  addMove: text("Add a move", "Añadir movimiento", "Adicionar movimento"),
  removeMove: text(
    "Remove the added move",
    "Quitar el movimiento añadido",
    "Remover o movimento adicionado",
  ),
  noEffect: text(
    "Changes nothing on this sheet.",
    "No cambia nada en esta hoja.",
    "Não muda nada nesta ficha.",
  ),
  reminders: text("From your cards", "De tus cartas", "Das suas cartas"),
  extraMoveOn: text(
    "Adds a move to this rest",
    "Añade un movimiento a este descanso",
    "Adiciona um movimento a este descanso",
  ),

  endStep: text(
    "When the rest ends",
    "Al terminar el descanso",
    "Ao terminar o descanso",
  ),
  refresh: text(
    "Refresh uses and end effects",
    "Renovar usos y terminar efectos",
    "Renovar usos e encerrar efeitos",
  ),

  summary: text("This rest will change", "Este descanso cambia", "Este descanso muda"),
  nothing: text(
    "This rest changes nothing.",
    "Este descanso no cambia nada.",
    "Este descanso não muda nada.",
  ),
  completeShort: text(
    "Complete Short Rest",
    "Completar descanso corto",
    "Concluir descanso curto",
  ),
  completeLong: text(
    "Complete Long Rest",
    "Completar descanso largo",
    "Concluir descanso longo",
  ),
  shortDone: text(
    "Short Rest completed.",
    "Descanso corto completado.",
    "Descanso curto concluído.",
  ),
  longDone: text(
    "Long Rest completed.",
    "Descanso largo completado.",
    "Descanso longo concluído.",
  ),

  // How one change is described in the preview.
  useRefreshed: text("use refreshed", "uso renovado", "uso renovado"),
  ends: text("ends", "termina", "termina"),
  begins: text("begins", "comienza", "começa"),
  noteCleared: text("note cleared", "nota borrada", "nota apagada"),
  diceRolled: text(
    "dice will be rolled",
    "se tirarán los dados",
    "os dados serão rolados",
  ),
  formActions: text(
    "form actions refreshed",
    "acciones de la forma renovadas",
    "ações da forma renovadas",
  ),
  changes: text("changes", "cambia", "muda"),
  companionStress: text(
    "Companion Stress",
    "Estrés del compañero",
    "Estresse do companheiro",
  ),
  companionReturns: text(
    "The companion returns to the scene",
    "El compañero vuelve a escena",
    "O companheiro volta à cena",
  ),
  companionLeaves: text(
    "The companion leaves the scene",
    "El compañero sale de escena",
    "O companheiro sai de cena",
  ),

  sessionNothing: text(
    "Nothing to change.",
    "No hay nada que cambiar.",
    "Não há nada para mudar.",
  ),
  sessionDone: text("Applied.", "Aplicado.", "Aplicado."),
  openRest: text(
    "Clear Stress in a rest",
    "Limpiar Estrés en un descanso",
    "Limpar Estresse em um descanso",
  ),
} satisfies Record<string, LocalizedText>;
