import type { CardFamily, DomainCardType } from "@/lib/card-types/primitives";
import type { LocalizedText } from "@/lib/i18n-core";
import type { PlayerDomain, PlayerStatKey } from "@/lib/player-character";

/** Ranges and damage types as the glossary gives them, keyed by their English value. */
export const rangeCopy = {
  Melee: { en: "Melee", es: "Cuerpo a cuerpo", pt: "Corpo a corpo" },
  "Very Close": { en: "Very Close", es: "Muy cerca", pt: "Muito perto" },
  Close: { en: "Close", es: "Cerca", pt: "Perto" },
  Far: { en: "Far", es: "Lejos", pt: "Longe" },
  "Very Far": { en: "Very Far", es: "Muy lejos", pt: "Muito longe" },
} satisfies Record<string, LocalizedText>;

export const damageTypeCopy = {
  Physical: { en: "Physical", es: "Físico", pt: "Físico" },
  Magical: { en: "Magical", es: "Mágico", pt: "Mágico" },
  "Physical & Magical": { en: "Physical & Magical", es: "Físico y mágico", pt: "Físico e mágico" },
} satisfies Record<string, LocalizedText>;

/** The six traits and what each is rolled for. */
export const traitCopy: Record<
  Extract<PlayerStatKey, "agility" | "strength" | "finesse" | "instinct" | "presence" | "knowledge">,
  { label: LocalizedText; actions: LocalizedText }
> = {
  agility: {
    label: { en: "Agility", es: "Agilidad", pt: "Agilidade" },
    actions: { en: "Sprint · Leap · Maneuver", es: "Correr · Saltar · Maniobrar", pt: "Correr · Saltar · Manobrar" },
  },
  strength: {
    label: { en: "Strength", es: "Fuerza", pt: "Força" },
    actions: { en: "Lift · Smash · Grapple", es: "Levantar · Destrozar · Forcejear", pt: "Erguer · Esmagar · Agarrar" },
  },
  finesse: {
    label: { en: "Finesse", es: "Fineza", pt: "Finesse" },
    actions: { en: "Control · Hide · Tinker", es: "Controlar · Ocultarse · Manipular", pt: "Controlar · Esconder-se · Manipular" },
  },
  instinct: {
    label: { en: "Instinct", es: "Instinto", pt: "Instinto" },
    actions: { en: "Perceive · Sense · Navigate", es: "Percibir · Sentir · Orientarse", pt: "Perceber · Sentir · Navegar" },
  },
  presence: {
    label: { en: "Presence", es: "Presencia", pt: "Presença" },
    actions: { en: "Charm · Perform · Deceive", es: "Encantar · Actuar · Engañar", pt: "Encantar · Atuar · Enganar" },
  },
  knowledge: {
    label: { en: "Knowledge", es: "Conocimiento", pt: "Conhecimento" },
    actions: { en: "Recall · Analyze · Comprehend", es: "Recordar · Analizar · Comprender", pt: "Recordar · Analisar · Compreender" },
  },
};

/** The nine domains. */
export const domainCopy: Record<PlayerDomain, LocalizedText> = {
  Arcana: { en: "Arcana", es: "Arcana", pt: "Arcana" },
  Blade: { en: "Blade", es: "Filo", pt: "Lâmina" },
  Bone: { en: "Bone", es: "Hueso", pt: "Osso" },
  Codex: { en: "Codex", es: "Códice", pt: "Códice" },
  Grace: { en: "Grace", es: "Gracia", pt: "Graça" },
  Midnight: { en: "Midnight", es: "Medianoche", pt: "Meia-noite" },
  Sage: { en: "Sage", es: "Sabio", pt: "Sábio" },
  Splendor: { en: "Splendor", es: "Esplendor", pt: "Esplendor" },
  Valor: { en: "Valor", es: "Valor", pt: "Valor" },
};

/** The kind of a card, as the Sheet and the Builder name it over the card. */
export const cardFamilyCopy = {
  ancestry: { en: "Ancestry", es: "Ascendencia", pt: "Ancestralidade" },
  community: { en: "Community", es: "Comunidad", pt: "Comunidade" },
  transformation: { en: "Transformation", es: "Transformación", pt: "Transformação" },
  class: { en: "Class", es: "Clase", pt: "Classe" },
  subclass: { en: "Subclass", es: "Subclase", pt: "Subclasse" },
  domain: { en: "Domain", es: "Dominio", pt: "Domínio" },
} satisfies Record<CardFamily, LocalizedText>;

/** The type of a Domain Card. */
export const domainCardTypeCopy = {
  ability: { en: "Ability", es: "Habilidad", pt: "Habilidade" },
  spell: { en: "Spell", es: "Conjuro", pt: "Feitiço" },
  grimoire: { en: "Grimoire", es: "Grimorio", pt: "Grimório" },
} satisfies Record<DomainCardType, LocalizedText>;

/**
 * Roll names, written once. Each entry is the name as it reads inside a
 * sentence, one and many. In Spanish and Portuguese every roll name is
 * lowercase after "tirada de" / "teste de" / "rolagem de" (owner decision
 * 2026-12-13); English keeps the SRD's capitals. A label capitalizes the first
 * letter (every word in English). Nothing else in the app spells a roll name.
 */
const rollNames = {
  attack: [
    { en: "attack roll", es: "tirada de ataque", pt: "teste de ataque" },
    { en: "attack rolls", es: "tiradas de ataque", pt: "testes de ataque" },
  ],
  damage: [
    { en: "damage roll", es: "tirada de daño", pt: "rolagem de dano" },
    { en: "damage rolls", es: "tiradas de daño", pt: "rolagens de dano" },
  ],
  action: [
    { en: "action roll", es: "tirada de acción", pt: "teste de ação" },
    { en: "action rolls", es: "tiradas de acción", pt: "testes de ação" },
  ],
  reaction: [
    { en: "Reaction Roll", es: "tirada de reacción", pt: "teste de reação" },
    { en: "Reaction Rolls", es: "tiradas de reacción", pt: "testes de reação" },
  ],
  spellcast: [
    { en: "Spellcast Roll", es: "tirada de conjuro", pt: "teste de conjuração" },
    { en: "Spellcast Rolls", es: "tiradas de conjuro", pt: "testes de conjuração" },
  ],
  trait: [
    { en: "Trait Roll", es: "tirada de atributo", pt: "teste de traço" },
    { en: "Trait Rolls", es: "tiradas de atributo", pt: "testes de traço" },
  ],
  feature: [
    { en: "feature roll", es: "tirada de rasgo", pt: "rolagem de característica" },
    { en: "feature rolls", es: "tiradas de rasgo", pt: "rolagens de característica" },
  ],
  duality: [
    { en: "Duality Roll", es: "tirada de dualidad", pt: "teste de dualidade" },
    { en: "Duality Rolls", es: "tiradas de dualidad", pt: "testes de dualidade" },
  ],
} satisfies Record<string, [LocalizedText, LocalizedText]>;

export type RollName = keyof typeof rollNames;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A roll's name inside a sentence: "tirada de ataque", "tirada de reacción". */
export function rollText(roll: RollName, count: "one" | "many" = "one"): LocalizedText {
  return rollNames[roll][count === "one" ? 0 : 1];
}

/** A roll's name as a label: "Tirada de ataque", "Attack Roll". */
export function rollLabel(roll: RollName, count: "one" | "many" = "one"): LocalizedText {
  const text = rollText(roll, count);
  return {
    en: text.en.split(" ").map(capitalize).join(" "),
    es: capitalize(text.es),
    pt: capitalize(text.pt),
  };
}

/**
 * A Spellcast Roll that, by its text, can itself damage a target: it is also
 * an Attack Roll. The name the player sees on the button and in the dice.
 */
export const spellcastAttackLabel: LocalizedText = {
  en: "Spellcast Roll (Attack)",
  es: "Tirada de conjuro (ataque)",
  pt: "Teste de conjuração (ataque)",
};

/** What a control that rolls a Spellcast Roll (Attack) adds to its name. */
export const attackSuffix: LocalizedText = { en: "(Attack)", es: "(ataque)", pt: "(ataque)" };

/** A weapon's Burden: the field's name and its two values, by the stored value. */
export const burdenLabel: LocalizedText = { en: "Burden", es: "Carga", pt: "Carga" };
export const burdenCopy = {
  "One-Handed": { en: "One-Handed", es: "Una mano", pt: "Uma mão" },
  "Two-Handed": { en: "Two-Handed", es: "Dos manos", pt: "Duas mãos" },
} satisfies Record<"One-Handed" | "Two-Handed", LocalizedText>;

/** A modifier as the game writes it: `+2`, `-1`, `+0`. */
export const signed = (value: number): string =>
  value >= 0 ? `+${value}` : String(value);
