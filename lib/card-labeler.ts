import { isBeastformTranslated } from "@/lib/beastform-catalog";
import { getCardContent } from "@/lib/card-catalog";
import { cardLabelKey, humanizeId } from "@/lib/card-labels";
import { damageTypeCopy, rangeCopy } from "@/lib/game-terms";
import { resolveStatefulCardFeatures } from "@/lib/card-runtime/collection";
import type { CharacterCardInstance } from "@/lib/card-runtime/contracts";
import type { CardRollType } from "@/lib/card-types";
import { getTraitGuidance, type InitialTraitKey } from "@/lib/character-creation-catalog";
import { resourceLanguage, t, type Language, type LocalizedText } from "@/lib/i18n-core";

/**
 * Terms every card shares, as the glossary gives them
 * (`.codex/skills/daggerheart-localization/references/glossary.md`).
 */
const rollTypes: Record<CardRollType, LocalizedText> = {
  attack: { en: "Attack Roll", es: "Tirada de Ataque", pt: "Teste de Ataque" },
  spellcast: { en: "Spellcast Roll", es: "Tirada de Conjuro", pt: "Teste de Conjuração" },
  trait: { en: "Trait Roll", es: "Tirada de Atributo", pt: "Teste de Traço" },
  reaction: { en: "Reaction Roll", es: "Tirada de Reacción", pt: "Teste de Reação" },
  feature: { en: "Feature Roll", es: "Tirada de rasgo", pt: "Rolagem de característica" },
  damage: { en: "Damage Roll", es: "Tirada de daño", pt: "Rolagem de dano" },
};
// A card names a damage type in lowercase, and magic damage as "magic".
const damageTypes: Record<string, LocalizedText> = {
  ...Object.fromEntries(
    Object.entries(damageTypeCopy).map(([type, text]) => [type.toLowerCase(), text]),
  ),
  magic: { ...damageTypeCopy.Magical, en: "Magic" },
};
const ranges: Record<string, LocalizedText> = rangeCopy;
const targets: Record<"ally" | "gm" | "table", LocalizedText> = {
  ally: { en: "Ally", es: "Aliado", pt: "Aliado" },
  gm: { en: "GM", es: "MJ", pt: "MJ" },
  table: { en: "Table", es: "Mesa", pt: "Mesa" },
};
const terms = {
  difficulty: { en: "Difficulty", es: "Dificultad", pt: "Dificuldade" },
  evasion: { en: "Evasion", es: "Evasión", pt: "Evasão" },
} satisfies Record<string, LocalizedText>;

/** The shared terms in one language. */
export function cardVocabulary(language: Language) {
  return {
    language,
    rollType: (rollType: CardRollType) => t(rollTypes[rollType], language),
    damageType: (damageType: string) => {
      const known = damageTypes[damageType.toLowerCase()];
      return known ? t(known, language) : humanizeId(damageType);
    },
    range: (range: string) => (range in ranges ? t(ranges[range], language) : range),
    target: (target: "ally" | "gm" | "table") => t(targets[target], language),
    /** A trait by its key ("agility"), or a word that is not a trait as it reads. */
    trait: (trait: string) =>
      getTraitGuidance(trait as InitialTraitKey, resourceLanguage(language))?.label ?? humanizeId(trait),
    term: (term: keyof typeof terms) => t(terms[term], language),
  };
}

/** A card by its definition, or a character's card, which may be composed. */
export type LabelledCard = string | CharacterCardInstance;

function featureOwners(instance: CharacterCardInstance): Map<string, string> {
  try {
    return new Map(
      resolveStatefulCardFeatures(instance).map(({ definition, feature }) => [
        feature.id,
        definition.id,
      ]),
    );
  } catch {
    // An invalid composition is reported by the record's validation, not here.
    return new Map();
  }
}

/**
 * The labels of one card's controls, in the language the card is served in:
 * a card that falls back to English falls back with its labels, shared terms
 * included, so a card never mixes languages. `language` is that language, for
 * any other text shown as part of the card's controls.
 */
export function cardLabeler(card: LabelledCard, requested: Language) {
  const definitionId = typeof card === "string" ? card : card.definitionId;
  const served = getCardContent(definitionId, resourceLanguage(requested));
  const language: Language = served && served.language !== "en" ? requested : "en";
  // A composed card (a Mixed Ancestry, an assumed Shapeshifter form) holds
  // features of other cards: each is read from the card that owns it.
  const owners =
    typeof card !== "string" && (card.composition || card.shapeshifterFeature)
      ? featureOwners(card)
      : undefined;
  const content = (featureId: string) => {
    const owner = owners?.get(featureId);
    const source =
      owner && owner !== definitionId
        ? getCardContent(owner, resourceLanguage(requested))
        : served;
    return source?.content.features.find((feature) => feature.id === featureId);
  };
  const find = (featureId: string, key: string, fallback: string) =>
    content(featureId)?.labels?.[key] ?? fallback;
  return {
    ...cardVocabulary(language),
    featureName: (featureId: string) => content(featureId)?.name ?? humanizeId(featureId),
    action: (featureId: string, actionId: string) =>
      find(featureId, cardLabelKey.action(actionId), humanizeId(actionId)),
    state: (featureId: string, state: { id: string; label: string }) =>
      find(featureId, cardLabelKey.state(state.id), state.label),
    option: (featureId: string, stateId: string, value: string) =>
      find(featureId, cardLabelKey.option(stateId, value), humanizeId(value)),
    input: (featureId: string, actionId: string, input: { id: string; label: string }) =>
      find(featureId, cardLabelKey.input(actionId, input.id), input.label),
    alternative: (
      featureId: string,
      actionId: string,
      alternative: { id: string; label: string },
    ) => find(featureId, cardLabelKey.alternative(actionId, alternative.id), alternative.label),
    effect: (featureId: string, effect: string) =>
      find(featureId, cardLabelKey.effect(effect), humanizeId(effect)),
  };
}

/**
 * The shared terms for a Beastform's profile, in the language the form's text
 * is served in: an untranslated form reads in English as a whole.
 */
export function beastformVocabulary(formId: string | undefined, requested: Language) {
  const translated =
    formId !== undefined && isBeastformTranslated(formId, resourceLanguage(requested));
  return cardVocabulary(translated ? requested : "en");
}
