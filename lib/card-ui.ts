import type { PlayerConditionKey } from "@/lib/player-conditions";
import type { CardActionErrorCode, CardManualRollChange } from "@/lib/card-runtime";
import { getCardDefinition } from "@/lib/card-catalog";
import { cardLabeler, type LabelledCard } from "@/lib/card-labeler";
import { humanizeId } from "@/lib/card-labels";
import type { CardFeatureDefinition } from "@/lib/card-types/features";
import type { CardCondition } from "@/lib/card-types/primitives";
import {
  RANGER_COMPANION_GUIDANCE,
  type RangerCompanionErrorCode,
} from "@/lib/ranger-companion";
import { t, type Language, type LocalizedText } from "@/lib/i18n-core";

const fallback = {
  en: "This action is not available with the current state.",
  es: "Esta acción no está disponible con el estado actual.",
  pt: "Esta ação não está disponível com o estado atual.",
} satisfies LocalizedText;

const messages: Partial<Record<CardActionErrorCode, LocalizedText>> = {
  "usage-exhausted": {
    en: "This use is exhausted until the required rest.",
    es: "Este uso está agotado hasta el descanso correspondiente.",
    pt: "Este uso está esgotado até o descanso correspondente.",
  },
  "stress-limit": {
    en: "There is not enough unmarked Stress capacity.",
    es: "No hay suficiente capacidad de Estrés sin marcar.",
    pt: "Não há capacidade de Estresse desmarcada suficiente.",
  },
  "insufficient-hope": {
    en: "There is not enough Hope.",
    es: "No hay suficiente Esperanza.",
    pt: "Não há Esperança suficiente.",
  },
  "armor-limit": {
    en: "There is no Armor Slot available to mark.",
    es: "No hay un Espacio de armadura disponible para marcar.",
    pt: "Não há Espaço de armadura disponível para marcar.",
  },
  "invalid-selection": {
    en: "Select the required eligible card.",
    es: "Selecciona la carta elegible requerida.",
    pt: "Selecione a carta elegível necessária.",
  },
  "invalid-action-input": {
    en: "Enter a value within the action's displayed limits.",
    es: "Ingresa un valor dentro de los límites mostrados para la acción.",
    pt: "Insira um valor dentro dos limites exibidos para a ação.",
  },
  "missing-character-context": {
    en: "Complete the required character selection before using this action.",
    es: "Completa la selección de personaje requerida antes de usar esta acción.",
    pt: "Conclua a seleção de personagem necessária antes de usar esta ação.",
  },
  "no-spellcast-trait": {
    en: "This character has no Spellcast trait, so the Sheet cannot prepare this roll. Roll it by hand with the trait your GM allows.",
    es: "Este personaje no tiene Atributo de Conjuro, así que la Hoja no puede preparar esta tirada. Tírala a mano con el atributo que permita tu MJ.",
    pt: "Este personagem não tem Traço de Conjuração, então a Ficha não pode preparar este teste. Faça-o à mão com o traço que o MJ permitir.",
  },
  "invalid-alternative": {
    en: "Choose an alternative that matches the triggering roll.",
    es: "Elige una alternativa que coincida con la tirada activadora.",
    pt: "Escolha uma alternativa compatível com a rolagem ativadora.",
  },
  "invalid-trigger-context": {
    en: "Confirm the required triggering event and values.",
    es: "Confirma el evento activador y sus valores requeridos.",
    pt: "Confirme o evento ativador e os valores necessários.",
  },
  "invalid-roll-context": {
    en: "This action requires a different pending roll.",
    es: "Esta acción requiere otra tirada pendiente.",
    pt: "Esta ação requer outra rolagem pendente.",
  },
  "inactive-card": {
    en: "Move this card to the Loadout before using it.",
    es: "Mueve esta carta al Equipamiento antes de usarla.",
    pt: "Mova esta carta para o Loadout antes de usá-la.",
  },
  "loadout-limit": {
    en: "Choose a Loadout card to move to the Vault.",
    es: "Elige una carta del Equipamiento para moverla a la Bóveda.",
    pt: "Escolha uma carta do Loadout para mover ao Cofre.",
  },
  "beastform-restricted": {
    en: "Domain spell actions are unavailable while Beastform is active.",
    es: "Las acciones de conjuros de Dominio no están disponibles durante la forma animal.",
    pt: "Ações de feitiços de Domínio ficam indisponíveis durante a forma animal.",
  },
  "resource-restricted": {
    en: "An active card mode prevents this resource operation.",
    es: "Un modo activo de una carta impide esta operación de recurso.",
    pt: "Um modo ativo de uma carta impede esta operação de recurso.",
  },
};

const resourceNames: Record<string, LocalizedText> = {
  hope: { en: "Hope", es: "Esperanza", pt: "Esperança" },
  stress: { en: "Stress", es: "Estrés", pt: "Estresse" },
  hp: { en: "Hit Points", es: "Puntos de vida", pt: "Pontos de vida" },
  armorSlots: { en: "Armor Slots", es: "Espacios de armadura", pt: "Espaços de armadura" },
};

const fill = (text: LocalizedText, language: Language, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, String(value)),
    t(text, language),
  );

/**
 * Names the Sheet-owned requirement that keeps an action unavailable. A roll,
 * an attack, or damage is never such a requirement, so none is described here.
 */
function unmetConditionText(
  condition: CardCondition,
  language: Language,
  feature: CardFeatureDefinition | undefined,
  card: LabelledCard | undefined,
): string | undefined {
  // A state is named as its card labels it, in the language the card is in.
  const stateLabel = (
    cardId: LabelledCard | undefined,
    owner: CardFeatureDefinition | undefined,
    stateId: string,
  ) => {
    const state = owner?.states.find((candidate) => candidate.id === stateId);
    if (!state) return stateId;
    return cardId && owner ? cardLabeler(cardId, language).state(owner.id, state) : state.label;
  };
  if (condition.kind === "loadoutDomainCount") {
    return fill(
      {
        en: "Needs {count} {domain} cards in the Loadout.",
        es: "Requiere {count} cartas de {domain} en el Equipamiento.",
        pt: "Requer {count} cartas de {domain} no Loadout.",
      },
      language,
      { count: condition.value, domain: condition.domain },
    );
  }
  if (condition.kind === "cardModeChosen" || condition.kind === "cardMode") {
    const label = stateLabel(
      condition.definitionId,
      getCardDefinition(condition.definitionId)?.features.find(
        (candidate) => candidate.id === condition.featureId,
      ),
      condition.stateId,
    );
    return fill(
      { en: "Choose your {label} first.", es: "Elige primero tu {label}.", pt: "Escolha primeiro seu {label}." },
      language,
      { label },
    );
  }
  if (condition.kind === "toggle" || condition.kind === "mode") {
    const label = stateLabel(card, feature, condition.stateId);
    if (condition.kind === "toggle" && condition.value === false) {
      return fill(
        { en: "Turn off {label} first.", es: "Desactiva primero {label}.", pt: "Desative primeiro {label}." },
        language,
        { label },
      );
    }
    const state = feature?.states.find((candidate) => candidate.id === condition.stateId);
    // A mode with several positions is not "on" or "off": name the one needed.
    if (condition.kind === "mode" && state?.kind === "mode" && state.options.length > 2) {
      return fill(
        { en: "Set {label} to {option} first.", es: "Pon primero {label} en {option}.", pt: "Ponha primeiro {label} em {option}." },
        language,
        {
          label,
          option:
            card && feature
              ? cardLabeler(card, language).option(
                  feature.id,
                  condition.stateId,
                  String(condition.value),
                )
              : humanizeId(String(condition.value)),
        },
      );
    }
    return fill(
      { en: "Turn on {label} first.", es: "Activa primero {label}.", pt: "Ative primeiro {label}." },
      language,
      { label },
    );
  }
  if (condition.kind === "characterResource") {
    const resource = t(resourceNames[condition.resource], language);
    const text =
      condition.operator === "eq"
        ? { en: "Needs {resource} at {value}.", es: "Requiere {resource} en {value}.", pt: "Requer {resource} em {value}." }
        : condition.operator === "gte"
          ? { en: "Needs at least {value} {resource}.", es: "Requiere al menos {value} de {resource}.", pt: "Requer pelo menos {value} de {resource}." }
          : { en: "Needs at most {value} {resource}.", es: "Requiere como máximo {value} de {resource}.", pt: "Requer no máximo {value} de {resource}." };
    return fill(text, language, { resource, value: condition.value });
  }
  if (condition.kind === "resourceAtCapacity") {
    return fill(
      { en: "Needs {resource} at its maximum.", es: "Requiere {resource} en su máximo.", pt: "Requer {resource} no máximo." },
      language,
      { resource: t(resourceNames[condition.resource], language) },
    );
  }
  if (condition.kind === "armorEquipped") {
    return t({ en: "Needs Armor equipped.", es: "Requiere Armadura equipada.", pt: "Requer Armadura equipada." }, language);
  }
  if (condition.kind === "characterCondition") {
    return fill(
      { en: "Applies while you are {condition}.", es: "Se aplica mientras tengas la condición {condition}.", pt: "Aplica-se enquanto você tiver a condição {condition}." },
      language,
      { condition: t(playerConditionLabel[condition.condition], language) },
    );
  }
  if (condition.kind === "armorUnequipped") {
    return t({ en: "Needs no Armor equipped.", es: "Requiere no tener Armadura equipada.", pt: "Requer não ter Armadura equipada." }, language);
  }
  return undefined;
}

/** Displayed names of the player conditions; stored values stay in English. */
export const playerConditionLabel: Record<PlayerConditionKey, { en: string; es: string; pt: string }> = {
  hidden: { en: "Hidden", es: "Oculto", pt: "Oculto" },
  restrained: { en: "Restrained", es: "Inmovilizado", pt: "Imobilizado" },
  vulnerable: { en: "Vulnerable", es: "Vulnerable", pt: "Vulnerável" },
};

export function cardActionErrorText(
  code: CardActionErrorCode,
  language: Language,
  detail?: {
    condition?: CardCondition;
    feature?: CardFeatureDefinition;
    /** The card the feature belongs to, so its states are named as it labels them. */
    card?: LabelledCard;
  },
): string {
  if (code === "condition-not-met" && detail?.condition) {
    const specific = unmetConditionText(
      detail.condition,
      language,
      detail.feature,
      detail.card,
    );
    if (specific) return specific;
  }
  return t(messages[code] ?? fallback, language);
}

const rollNames: Record<string, LocalizedText> = {
  attack: { en: "attack roll", es: "tirada de ataque", pt: "teste de ataque" },
  spellcast: { en: "Spellcast Roll", es: "tirada de Conjuro", pt: "teste de Conjuração" },
  trait: { en: "action roll", es: "tirada de acción", pt: "teste de ação" },
  reaction: { en: "Reaction Roll", es: "tirada de Reacción", pt: "teste de Reação" },
  feature: { en: "roll", es: "tirada", pt: "rolagem" },
  damage: { en: "damage roll", es: "tirada de daño", pt: "rolagem de dano" },
  duality: { en: "Duality Roll", es: "tirada de Dualidad", pt: "teste de Dualidade" },
};

const manualChangeTexts: Record<CardManualRollChange["change"], LocalizedText> = {
  modifier: { en: "add {value} to your {roll}", es: "suma {value} a tu {roll}", pt: "some {value} em: {roll}" },
  rerollSelected: { en: "reroll the dice you choose on your {roll}", es: "vuelve a tirar los dados que elijas de tu {roll}", pt: "role de novo os dados que escolher em: {roll}" },
  doubleSelected: { en: "double the die you choose on your {roll}", es: "duplica el dado que elijas de tu {roll}", pt: "dobre o dado que escolher em: {roll}" },
  rerollDuality: { en: "reroll your Duality Dice", es: "vuelve a tirar tus Dados de Dualidad", pt: "role de novo seus Dados de Dualidade" },
  addDamageDie: { en: "add one more damage die to your {roll}", es: "añade un dado de daño más a tu {roll}", pt: "adicione mais um dado de dano em: {roll}" },
  addStateDie: { en: "roll a d{value} and add it to your {roll}", es: "tira un d{value} y súmalo a tu {roll}", pt: "role um d{value} e some em: {roll}" },
  swapDualityDice: { en: "swap your Hope Die and Fear Die", es: "intercambia tu Dado de Esperanza y tu Dado de Miedo", pt: "troque seu Dado de Esperança e seu Dado de Medo" },
  cancelFearGain: { en: "the GM does not gain that Fear", es: "el GM no gana ese Miedo", pt: "o GM não ganha esse Medo" },
};

/**
 * What the player applies to their own roll after an action whose roll change
 * had no roll made in the app to land on. Undefined when there is nothing.
 */
export function manualRollChangeText(
  changes: readonly CardManualRollChange[],
  language: Language,
): string | undefined {
  if (changes.length === 0) return undefined;
  const parts = changes.map((change) => {
    const signed =
      change.change === "modifier" && change.value !== undefined && change.value >= 0
        ? `+${change.value}`
        : String(change.value ?? "");
    return fill(manualChangeTexts[change.change], language, {
      value: signed,
      roll: t(rollNames[change.rollType ?? "feature"], language),
    });
  });
  return fill(
    {
      en: "Card action applied. Apply to your roll by hand: {changes}.",
      es: "Acción de carta aplicada. Aplica a mano en tu tirada: {changes}.",
      pt: "Ação de carta aplicada. Aplique à mão na sua rolagem: {changes}.",
    },
    language,
    { changes: parts.join("; ") },
  );
}

const companionMessages: Partial<Record<RangerCompanionErrorCode, LocalizedText>> = {
  "companion-unavailable": {
    en: "The companion is unavailable.",
    es: "El compañero no está disponible.",
    pt: "O companheiro está indisponível.",
  },
  "companion-training-required": {
    en: "The companion does not have that training.",
    es: "El compañero no tiene ese entrenamiento.",
    pt: "O companheiro não tem esse treinamento.",
  },
  "companion-action-used": {
    en: "That use is already spent.",
    es: "Ese uso ya está gastado.",
    pt: "Esse uso já foi gasto.",
  },
  "companion-no-spellcast-trait": {
    en: "This character has no Spellcast trait, so the Sheet cannot prepare this roll. Roll it by hand with the trait your GM allows.",
    es: "Este personaje no tiene Atributo de Conjuro, así que la Hoja no puede preparar esta tirada. Tírala a mano con el atributo que permita tu MJ.",
    pt: "Este personagem não tem Traço de Conjuração, então a Ficha não pode preparar este teste. Faça-o à mão com o traço que o MJ permitir.",
  },
  "companion-bonded-unavailable": {
    en: "The companion has no unmarked Stress.",
    es: "El compañero no tiene Estrés sin marcar.",
    pt: "O companheiro não tem Estresse sem marcar.",
  },
  "companion-experience-in-use": {
    en: "That Companion Experience is in use.",
    es: "Esa Experiencia del compañero está en uso.",
    pt: "Essa Experiência do companheiro está em uso.",
  },
  "invalid-ranger-companion": {
    en: "The companion's action could not be completed.",
    es: "No se pudo completar la acción del compañero.",
    pt: "Não foi possível concluir a ação do companheiro.",
  },
};

/** Player-facing text for a Ranger Companion error; never the raw code. */
export function rangerCompanionErrorText(
  code: RangerCompanionErrorCode,
  language: Language,
): string {
  return t(
    companionMessages[code] ??
      messages[code as CardActionErrorCode] ??
      fallback,
    language,
  );
}

export const rangerCompanionGuidance: Record<
  keyof typeof RANGER_COMPANION_GUIDANCE,
  LocalizedText
> = {
  bonded: {
    en: RANGER_COMPANION_GUIDANCE.bonded,
    es: "Aplica a mano el Estrés del compañero y cualquier recuperación lograda, con los controles corregibles de la hoja.",
    pt: "Aplique manualmente o Estresse do companheiro e qualquer recuperação obtida, com os controles corrigíveis da ficha.",
  },
  loyalFriend: {
    en: RANGER_COMPANION_GUIDANCE.loyalFriend,
    es: "Solo marca quien confirmaste que recibe el golpe; el golpe redirigido y su narración quedan en manos del jugador y el MJ.",
    pt: "Só marca quem você confirmou que recebe o golpe; o golpe redirecionado e sua narração ficam com o jogador e o MJ.",
  },
};

/** A Companion reminder in the interface language; unknown text passes through. */
export function rangerCompanionGuidanceText(
  guidance: string,
  language: Language,
): string {
  const match = Object.values(rangerCompanionGuidance).find(
    (text) => text.en === guidance,
  );
  return match ? t(match, language) : guidance;
}
