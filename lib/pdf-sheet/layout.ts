import { getCard, getCardDefinition, isHopeFeature } from "@/lib/card-catalog";
import {
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import type { CardFamily } from "@/lib/card-types/primitives";
import {
  cardFamilyCopy,
  damageTypeCopy,
  domainCardTypeCopy,
  domainCopy,
  rangeCopy,
  signed,
  traitCopy,
} from "@/lib/game-terms";
import { resourceLanguage, t, type Language } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  RANGER_COMPANION_TRAINING_IDS,
  type ResolvedRangerCompanion,
} from "@/lib/ranger-companion";
import { trainingCopy } from "@/lib/ranger-companion-copy";
import { pdfSheetCopy } from "@/lib/pdf-sheet/copy";
import {
  fit,
  inventoryLines,
  mainSheet,
  type LayoutContext,
} from "@/lib/pdf-sheet/layout-main";
import {
  REPEATED_SHEETS,
  SLOTS,
  cardsPerSheet,
  type BoxKey,
  type RepeatedSheetKind,
} from "@/lib/pdf-sheet/template";
import {
  namedText,
  plainText,
  type TextMeasure,
} from "@/lib/pdf-sheet/text";
import type {
  CompanionSheet,
  DetailsSheet,
  DomainCardEntry,
  FeatureEntry,
  HeritageSheet,
  NarrativeEntry,
  SheetDocument,
  SheetPage,
  SubclassCardEntry,
} from "@/lib/pdf-sheet/types";

/** What a character sheet PDF is laid out from. */
export interface SheetSource {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  companion: ResolvedRangerCompanion | null;
  language: Language;
  measure: TextMeasure;
}

/** One active feature with the card it belongs to. */
interface OwnedFeature {
  instance: CharacterCardInstance;
  family: CardFamily;
  featureId: string;
  name: string;
  text: string;
}

function ownedFeatures(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): OwnedFeature[] {
  const byId = new Map(cards.map((card) => [card.id, card]));
  return character.features.flatMap((feature) => {
    const instance = feature.card && byId.get(feature.card.instanceId);
    const definition = instance && getCardDefinition(instance.definitionId);
    if (!feature.card || !instance || !definition) return [];
    return [
      {
        instance,
        family: definition.family,
        featureId: feature.card.featureId,
        name: feature.name,
        text: feature.description,
      },
    ];
  });
}

/** An entry of a features sheet from text that is already plain. */
const asEntry = (
  context: LayoutContext,
  name: string,
  type: string,
  text: string,
): FeatureEntry => ({ name, type, text: fit(context, "feature", text) });

/** A card's features as one text; each is named when the card has several. */
function cardText(features: readonly { name: string; rulesText: string }[]): string {
  return features.length === 1
    ? plainText(features[0].rulesText)
    : features.map((feature) => namedText(feature.name, feature.rulesText)).join("\n");
}

function domainCardEntry(
  context: LayoutContext,
  instance: CharacterCardInstance,
): DomainCardEntry | null {
  const { language } = context;
  const card = getCard(instance.definitionId, resourceLanguage(language));
  if (!card || card.family !== "domain" || instance.location.kind !== "domain") {
    return null;
  }
  return {
    name: card.content.name,
    domain: t(domainCopy[card.domain], language),
    type: t(domainCardTypeCopy[card.cardType], language),
    recallCost: String(card.recallCost),
    text: fit(context, "domainCard", cardText(card.content.features)),
    inVault: instance.location.zone === "vault",
  };
}

function subclassCardEntry(
  context: LayoutContext,
  instance: CharacterCardInstance,
  features: readonly OwnedFeature[],
): SubclassCardEntry | null {
  const { language } = context;
  const card = getCard(instance.definitionId, resourceLanguage(language));
  if (!card || card.family !== "subclass") return null;
  return {
    name: card.content.name,
    tier: card.tier,
    className:
      getCard(card.classId, resourceLanguage(language))?.content.name ?? "",
    spellcastTrait: card.spellcastTrait
      ? t(traitCopy[card.spellcastTrait].label, language)
      : "",
    text: fit(
      context,
      "subclassFeature",
      features.map((feature) => namedText(feature.name, feature.text)).join("\n"),
    ),
  };
}

/** The Ranger Companion on its own sheet, with every training and its marks. */
function companionSheet(
  context: LayoutContext,
  companion: ResolvedRangerCompanion,
): CompanionSheet {
  const { language } = context;
  return {
    kind: "companion",
    name: companion.name,
    type: companion.type,
    evasion: String(companion.evasion),
    stressMaximum: String(companion.maxStress),
    experiences: companion.experiences
      .filter((experience) => experience.name.trim())
      .slice(0, SLOTS.companionExperiences)
      .map((experience) => ({
        name: experience.name,
        bonus: signed(experience.modifier),
      })),
    attack: companion.attackDescription,
    range: t(rangeCopy[companion.attack.range], language),
    damageType: t(
      damageTypeCopy[companion.attack.type === "magic" ? "Magical" : "Physical"],
      language,
    ),
    damageDie: companion.attack.damageDie,
    training: RANGER_COMPANION_TRAINING_IDS.map((id) => ({
      name: t(trainingCopy[id].name, language),
      text: fit(context, "companionTraining", t(trainingCopy[id].description, language)),
      marks: companion.training.filter((selection) => selection.optionId === id).length,
    })),
  };
}

function narrativeEntries(
  context: LayoutContext,
  kind: "background" | "connection",
  freeform: string,
): NarrativeEntry[] {
  const responses = (context.character.narrative?.responses ?? [])
    .filter((response) => response.kind === kind && response.answer.trim())
    .map((response) => ({ question: response.question, answer: response.answer }));
  // Text written without a question takes the next free answer box.
  const all = freeform.trim()
    ? [...responses, { question: "", answer: freeform.trim() }]
    : responses;
  return all.slice(0, SLOTS.narrativeResponses).map((entry) => ({
    question: fit(context, "question", entry.question),
    answer: fit(context, "answer", entry.answer),
  }));
}

function detailsSheet(context: LayoutContext): DetailsSheet {
  const { character } = context;
  const narrative = character.narrative;
  const detail = (key: keyof DetailsSheet["description"]) =>
    fit(
      context,
      "detail",
      narrative?.descriptionDetails.find((entry) => entry.key === key)?.text ?? "",
    );
  return {
    kind: "details",
    pronouns: character.pronouns,
    description: {
      clothes: detail("clothes"),
      eyes: detail("eyes"),
      body: detail("body"),
      color: detail("color"),
      attitude: detail("attitude"),
    },
    notes: fit(context, "notes", character.notes),
    background: narrativeEntries(context, "background", narrative?.background ?? ""),
    connections: narrativeEntries(
      context,
      "connection",
      (narrative?.connections ?? []).join("\n"),
    ),
  };
}

/** A list divided into the copies of a repeated sheet, and what had no room. */
function paged<Entry extends { name: string }>(
  kind: RepeatedSheetKind,
  entries: readonly Entry[],
): { pages: Entry[][]; leftOut: Entry[] } {
  const size = cardsPerSheet(kind);
  const room = size * REPEATED_SHEETS[kind].copies;
  const kept = entries.slice(0, room);
  return {
    pages: Array.from({ length: Math.ceil(kept.length / size) }, (_, index) =>
      kept.slice(index * size, (index + 1) * size),
    ),
    leftOut: entries.slice(room),
  };
}

/**
 * A character laid out on the sheets of the template: what goes in each
 * field, how many sheets of cards and features it takes, and what had no room.
 * The numbers are the ones the Sheet shows; no Hit Point, Stress, Hope, Armor
 * Slot, or use is marked.
 */
export function layoutCharacterSheet(source: SheetSource): SheetDocument {
  const { character, cards, companion, language, measure } = source;
  const context: LayoutContext = {
    character,
    cards,
    stats: resolvePlayerCharacterStatsWithCards(character, cards),
    language,
    measure,
  };
  const features = ownedFeatures(character, cards);
  const typeName = (family: CardFamily) => t(cardFamilyCopy[family], language);
  const toEntry = (feature: OwnedFeature) =>
    asEntry(context, feature.name, typeName(feature.family), plainText(feature.text));
  const ofFamily = (family: CardFamily) =>
    features.filter((feature) => feature.family === family);
  const named = (feature: OwnedFeature) => namedText(feature.name, feature.text);
  const fitsBox = (text: string, box: BoxKey) => fit(context, box, text).whole;

  // Class features: the Hope Feature has its own box; the others take the
  // four boxes, and one that does not fit its box goes whole to a features sheet.
  const classFeatures = ofFamily("class");
  const hopeFeature = classFeatures.find((feature) => isHopeFeature(feature.featureId));
  const otherClass = classFeatures.filter((feature) => feature !== hopeFeature);
  const boxed = otherClass
    .filter((feature) => fitsBox(named(feature), "classFeature"))
    .slice(0, SLOTS.classFeatures);
  const hopeFits =
    hopeFeature !== undefined && fitsBox(named(hopeFeature), "hopeFeature");

  const ancestry = ofFamily("ancestry");
  const community = ofFamily("community");
  const subclassInstances = cards.filter(
    (card) => features.some((feature) => feature.instance === card && feature.family === "subclass"),
  );
  const ofInstance = (instance: CharacterCardInstance) =>
    features.filter((feature) => feature.instance === instance);

  const domainCards = cards
    .map((card) => domainCardEntry(context, card))
    .filter((entry): entry is DomainCardEntry => entry !== null);
  const loadout = domainCards.filter((card) => !card.inVault);
  const inventory = inventoryLines(character).join("\n");

  const featureEntries: FeatureEntry[] = [
    ...(hopeFeature && !hopeFits ? [toEntry(hopeFeature)] : []),
    ...otherClass.filter((feature) => !boxed.includes(feature)).map(toEntry),
    ...subclassInstances.slice(SLOTS.subclassCards).flatMap(ofInstance).map(toEntry),
    ...ancestry.slice(SLOTS.ancestryFeatures).map(toEntry),
    ...community.slice(1).map(toEntry),
    ...ofFamily("transformation").map(toEntry),
    ...character.experiences
      .slice(SLOTS.experiences)
      .map((experience) =>
        asEntry(
          context,
          experience.name,
          t(pdfSheetCopy.experience, language),
          signed(experience.modifier),
        ),
      ),
    ...(inventory && !fitsBox(inventory, "inventory")
      ? [
          asEntry(
            context,
            t(pdfSheetCopy.inventory, language),
            t(pdfSheetCopy.inventory, language),
            inventory,
          ),
        ]
      : []),
  ];

  const heritage: HeritageSheet = {
    kind: "heritage",
    ancestryName: character.assumedAncestry ?? character.ancestry,
    ancestryFeatures: ancestry
      .slice(0, SLOTS.ancestryFeatures)
      .map((feature) => fit(context, "ancestryFeature", named(feature))),
    communityName: character.community,
    communityFeature: fit(
      context,
      "communityFeature",
      community.slice(0, 1).map(named).join("\n"),
    ),
    subclassCards: subclassInstances
      .slice(0, SLOTS.subclassCards)
      .map((instance) => subclassCardEntry(context, instance, ofInstance(instance)))
      .filter((entry): entry is SubclassCardEntry => entry !== null),
    loadout: loadout.slice(0, SLOTS.loadoutCards),
  };

  const otherCards = paged("domainCards", [
    ...loadout.slice(SLOTS.loadoutCards),
    ...domainCards.filter((card) => card.inVault),
  ]);
  const featurePages = paged("features", featureEntries);
  const leftOut = [...otherCards.leftOut, ...featurePages.leftOut].map(
    (entry) => entry.name,
  );
  const pages: SheetPage[] = [
    mainSheet(context, {
      hopeFeature: hopeFeature && hopeFits ? named(hopeFeature) : (hopeFeature?.name ?? ""),
      classFeatures: boxed.map(named),
      inventory,
    }),
    heritage,
    ...(companion ? [companionSheet(context, companion)] : []),
    ...otherCards.pages.map((entries) => ({ kind: "domainCards" as const, cards: entries })),
    ...featurePages.pages.map((entries) => ({ kind: "features" as const, features: entries })),
    detailsSheet(context),
    { kind: "playGuide" },
  ];
  return { title: character.name, pages, leftOut };
}
