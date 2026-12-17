import type { DamageSeverity } from "@/lib/damage-calculator";
import type { LocalizedText } from "@/lib/i18n-core";
import { copy } from "./copy";

export const damageCopy = {
  title: { en: "Calculate damage", es: "Calcular daño", pt: "Calcular dano" },
  close: {
    en: "Close the damage calculator",
    es: "Cerrar el cálculo de daño",
    pt: "Fechar o cálculo de dano",
  },
  damage: { en: "Damage taken", es: "Daño recibido", pt: "Dano recebido" },
  resistance: { en: "Resistance", es: "Resistencia", pt: "Resistência" },
  resistanceNote: {
    en: "Halves the damage",
    es: "Reduce el daño a la mitad",
    pt: "Reduz o dano à metade",
  },
  armorSlot: {
    en: "Mark an Armor Slot",
    es: "Marcar un Espacio de armadura",
    pt: "Marcar um Espaço de armadura",
  },
  armorSlotNote: {
    en: "Lowers the damage one threshold",
    es: "Baja el daño un umbral",
    pt: "Reduz o dano em um limiar",
  },
  noArmorSlot: {
    en: "No Armor Slot is free",
    es: "No queda ningún Espacio de armadura libre",
    pt: "Não há nenhum Espaço de armadura livre",
  },
  outcome: { en: "Outcome", es: "Resultado", pt: "Resultado" },
  afterResistance: {
    en: "Damage after resistance",
    es: "Daño tras la resistencia",
    pt: "Dano após a resistência",
  },
  threshold: { en: "Damage threshold", es: "Umbral de daño", pt: "Limiar de dano" },
  noDamage: { en: "No damage", es: "Sin daño", pt: "Sem dano" },
  hitPointsToMark: {
    en: "Hit Points to mark",
    es: "Puntos de vida a marcar",
    pt: "Pontos de vida a marcar",
  },
  armorSlotsToMark: {
    en: "Armor Slots to mark",
    es: "Espacios de armadura a marcar",
    pt: "Espaços de armadura a marcar",
  },
  hitPointsLost: {
    en: "Only {free} free: the rest is lost",
    es: "Solo {free} libres: el resto se pierde",
    pt: "Apenas {free} livres: o restante se perde",
  },
  nothingToMark: {
    en: "There is nothing to mark",
    es: "No hay nada que marcar",
    pt: "Não há nada para marcar",
  },
  enterDamage: {
    en: "Enter the damage to see the outcome",
    es: "Escribe el daño para ver el resultado",
    pt: "Digite o dano para ver o resultado",
  },
  apply: { en: "Apply", es: "Aplicar", pt: "Aplicar" },
  clear: { en: "Clear", es: "Limpiar", pt: "Limpar" },
  hitPointsMarked: {
    en: "Hit Points marked",
    es: "Puntos de vida marcados",
    pt: "Pontos de vida marcados",
  },
  armorSlotsMarked: {
    en: "Armor Slots marked",
    es: "Espacios de armadura marcados",
    pt: "Espaços de armadura marcados",
  },
} satisfies Record<string, LocalizedText>;

/** The name of each severity; "none" is said as "No damage". */
export const severityName: Record<DamageSeverity, LocalizedText> = {
  none: damageCopy.noDamage,
  minor: copy.minor,
  major: copy.major,
  severe: copy.severe,
};
