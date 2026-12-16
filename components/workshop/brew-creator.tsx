"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  resourceLanguage as toResourceLanguage,
  t,
  useLanguage,
  type LocalizedText,
} from "@/lib/i18n";
import type { CreatorSchema } from "@/lib/creators";
import { equipmentCategoryUsesTraits } from "@/lib/equipment-categories";
import { useBrews, type SavedBrew } from "@/lib/storage";
import type { ResourceLanguage } from "@/lib/resource-types";
import { normalizeBrewData } from "@/lib/brew-normalization";
import { adversaryFeatures } from "@/lib/adversary-features";
import { colossusFeatures } from "@/lib/colossus-features";
import { useCanvas } from "@/lib/canvas";
import { emptyTrackerState } from "@/lib/types";
import { InfoModal } from "@/components/info-popovers";
import { moduleInfo } from "@/lib/information";
import { useResourcePicker } from "@/lib/use-resource-picker";
import {
  buildFacetOptions,
  filterResourcesByFacets,
} from "@/lib/resource-facets";
import {
  creatorHasVitals,
  useBrewDraft,
} from "@/components/workshop/use-brew-draft";
import type { BrewPayload } from "@/lib/resource-transfer";
import {
  Field,
  fieldClasses,
} from "@/components/workshop/workshop-fields";
import { TraitsEditor } from "@/components/workshop/traits-editor";
import { EquipmentEffectsEditor } from "@/components/workshop/equipment-effects-editor";
import { SegmentsEditor as ExtractedSegmentsEditor } from "@/components/workshop/segments-editor";
import { SavedBrewLibrary } from "@/components/workshop/saved-brew-library";
import { OfficialResourcePicker } from "@/components/workshop/official-resource-picker";
import { TrackerEditor } from "@/components/workshop/tracker-editor";
import { BrewCreatorPreview } from "@/components/workshop/brew-creator-preview";
import { useWorkshopActions } from "@/components/workshop/use-workshop-actions";
import { WorkshopActionBar } from "@/components/workshop/workshop-action-bar";

const texts = {
  contentLanguage: {
    en: "Content language",
    es: "Idioma del contenido",
    pt: "Idioma do conteúdo",
  },
  allTab: { en: "All", es: "Todos", pt: "Todos" },
};

/** Localized names for the content-language picker in the form. */
const CONTENT_LANGUAGE_OPTIONS: { value: ResourceLanguage; label: LocalizedText }[] = [
  { value: "es", label: { en: "Spanish", es: "Español", pt: "Espanhol" } },
  { value: "pt-br", label: { en: "Portuguese (BR)", es: "Portugués (BR)", pt: "Português (BR)" } },
  { value: "en", label: { en: "English", es: "Inglés", pt: "Inglês" } },
];

export function BrewCreator({ schema }: { schema: CreatorSchema }) {
  const { language } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const { addElement } = useCanvas();
  const hasVitals = creatorHasVitals(schema);
  const preferredLanguage: ResourceLanguage = toResourceLanguage(language);
  const {
    contentLanguage,
    draft,
    payload,
    validation,
    loadSaved,
    retainSavedIdentity,
    setContentLanguage,
    startOfficial,
    startPortable,
    updateEffects,
    updateField,
    updateSegments,
    updateTrackers,
    updateTraits,
  } = useBrewDraft({ schema, preferredLanguage });
  const {
    effects,
    savedId: currentId,
    segments,
    trackers,
    traits,
  } = draft;
  const normalizedData = payload.data;
  const displayedTraits = payload.traits;
  const effectsValid = validation.valid;
  const { brews, save: saveToStorage, remove } = useBrews();
  const normalizeData = useCallback(
    (value: Record<string, string>) => normalizeBrewData(schema.id, value),
    [schema.id],
  );
  const setTraits = updateTraits;
  const setEffects = updateEffects;
  const setSegments = updateSegments;
  const setTrackers = updateTrackers;

  // ── Category tabs (grouped creators, e.g. equipment) ──
  // The active tab segments both the picker and the library, and decides which
  // category-scoped filters are relevant. "all" = no category constraint.
  const groups = schema.groups;
  const groupField = groups?.field ?? "";
  const [activeTab, setActiveTab] = useState("all");
  const activeTabValues = useMemo(() => {
    if (!groups || activeTab === "all") return [] as string[];
    return groups.tabs.find((tab) => tab.id === activeTab)?.values ?? [];
  }, [groups, activeTab]);
  const {
    facetFields,
    facetOptions,
    facets,
    filteredResources,
    hasResourcePicker,
    inActiveTab,
    resourceLanguage,
    resourceLanguages,
    selectedResource,
    setFacets,
    setPickedLanguage,
    setSelectedResource,
    resetResourceSelection,
  } = useResourcePicker({
    schema,
    language,
    normalizeData,
    activeTabValues,
    groupField,
  });

  const saved = useMemo(
    () =>
      brews
        .filter((b) => b.type === schema.id)
        .map((brew) => ({ ...brew, data: normalizeData(brew.data) })),
    [brews, normalizeData, schema.id],
  );
  const visibleSaved = useMemo(
    () => saved.filter((b) => inActiveTab(b.data)),
    [saved, inActiveTab],
  );
  // Library filters: same filterable fields, options drawn from saved brews.
  const [libraryFacets, setLibraryFacets] = useState<Record<string, string>>({});
  const [libraryLanguage, setLibraryLanguage] = useState("");
  const libraryFacetOptions = useMemo(
    () => buildFacetOptions(visibleSaved, facetFields),
    [facetFields, visibleSaved],
  );
  // Languages actually present among saved brews, in canonical order.
  const libraryLanguageOptions = useMemo(() => {
    const present = new Set(visibleSaved.map((b) => b.language).filter(Boolean));
    return (["en", "es", "pt-br"] as ResourceLanguage[]).filter((l) => present.has(l));
  }, [visibleSaved]);
  const filteredSaved = useMemo(
    () =>
      filterResourcesByFacets(
        visibleSaved.filter(
          (brew) => !libraryLanguage || brew.language === libraryLanguage,
        ),
        facetFields,
        libraryFacets,
      ),
    [visibleSaved, facetFields, libraryFacets, libraryLanguage],
  );

  const load = (brew: SavedBrew) => loadSaved(brew);
  const sendToCanvas = useCallback(
    (value: BrewPayload) => {
      addElement({
        kind: "statblock",
        name: value.data.name || schema.id,
        x: 300 + Math.random() * 80,
        y: 240 + Math.random() * 80,
        statblock: {
          brewType: schema.id,
          data: value.data,
          traits: value.traits,
          effects: value.effects,
          segments: value.segments,
          trackers: value.trackers,
          language: value.language,
        },
        trackerState: emptyTrackerState(),
      });
    },
    [addElement, schema.id],
  );
  const actions = useWorkshopActions({
    schema,
    payload,
    savedId: currentId,
    valid: effectsValid,
    cardRef,
    saveBrew: saveToStorage,
    onSaved: retainSavedIdentity,
    onPortableImport: startPortable,
    onCanvas: sendToCanvas,
  });

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-8 max-desk:max-w-[52rem] desk:grid-cols-[1fr_340px]">
      <main className="animate-fade-in">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-semibold">{t(schema.title, language)}</h1>
          <InfoModal
            title={t(schema.title, language)}
            content={t(moduleInfo[schema.id], language)}
          />
        </div>
        <p className="mt-1 mb-5 text-[15px] text-mist">{t(schema.subtitle, language)}</p>

        {groups && (
          <div className="mb-6 flex flex-wrap gap-1.5 border-b border-edge pb-3">
            {[{ id: "all", label: texts.allTab }, ...groups.tabs].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  resetResourceSelection();
                  setLibraryFacets({});
                  setLibraryLanguage("");
                }}
                className={`rounded-lg border px-3.5 py-1.5 font-display text-[12px] font-semibold tracking-wide uppercase transition-colors ${
                  activeTab === tab.id
                    ? "border-gold-dim/60 bg-gold/12 text-gold"
                    : "border-transparent text-mist hover:text-bone"
                }`}
              >
                {t(tab.label, language)}
              </button>
            ))}
          </div>
        )}

        <SavedBrewLibrary
          schema={schema}
          saved={visibleSaved}
          filtered={filteredSaved}
          facetFields={facetFields}
          facetOptions={libraryFacetOptions}
          facets={libraryFacets}
          languages={libraryLanguageOptions}
          selectedLanguage={libraryLanguage}
          onFacetChange={(key, value) => setLibraryFacets((current) => ({ ...current, [key]: value }))}
          onLanguageChange={setLibraryLanguage}
          onLoad={load}
          onDelete={remove}
        />

        <OfficialResourcePicker
          visible={hasResourcePicker}
          fields={facetFields}
          options={facetOptions}
          facets={facets}
          resources={filteredResources}
          languages={resourceLanguages}
          selectedLanguage={resourceLanguage}
          selectedResource={selectedResource}
          onFacetChange={(key, value) => {
            setFacets((current) => ({ ...current, [key]: value }));
            setSelectedResource("");
          }}
          onLanguageChange={(value) => {
            setPickedLanguage(value);
            resetResourceSelection();
          }}
          onResourceChange={(value) => {
            setSelectedResource(value);
            const resource = filteredResources[Number(value)];
            if (resource) startOfficial(resource);
          }}
        />

        <div className="grid grid-cols-2 gap-4">
          {schema.fields.map((field) => {
            // Category-scoped fields (e.g. a weapon trait) only show once the
            // chosen category calls for them.
            if (field.categories && field.categories.length > 0) {
              const category = normalizedData[groupField] ?? "";
              if (!field.categories.includes(category)) return null;
            }
            return (
              <Field
                key={field.key}
                field={field}
                value={normalizedData[field.key] ?? ""}
                onChange={(v) => updateField(field.key, v)}
                schemaId={schema.id}
              />
            );
          })}
          <div className="col-span-2 sm:col-span-1">
            <label
              htmlFor="content-language"
              className="mb-1.5 block font-display text-[11px] font-semibold tracking-wider text-mist uppercase"
            >
              {t(texts.contentLanguage, language)}
            </label>
            <select
              id="content-language"
              className={`${fieldClasses} cursor-pointer`}
              value={contentLanguage}
              onChange={(e) =>
                setContentLanguage(e.target.value as ResourceLanguage)
              }
            >
              {CONTENT_LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {schema.withTraits &&
          (schema.id !== "equipment" ||
            equipmentCategoryUsesTraits(normalizedData.category)) && (
          <TraitsEditor
            traits={traits}
            setTraits={setTraits}
            withType={schema.id !== "equipment"}
            contentLanguage={contentLanguage}
            featureLibrary={
              schema.id === "adversary"
                ? adversaryFeatures
                : schema.id === "colossus"
                  ? colossusFeatures
                  : undefined
            }
          />
        )}

        {schema.withSegments && (
          <ExtractedSegmentsEditor
            segments={segments}
            setSegments={setSegments}
            contentLanguage={contentLanguage}
          />
        )}

        {schema.id === "equipment" && (
          <EquipmentEffectsEditor effects={effects} setEffects={setEffects} />
        )}

        <TrackerEditor
          hasVitals={hasVitals}
          trackers={trackers}
          onChange={setTrackers}
        />

        <WorkshopActionBar
          valid={effectsValid}
          busy={actions.busy}
          status={actions.status}
          onSave={() => void actions.save()}
          onExportJson={() => void actions.exportJson()}
          onExportImage={() => void actions.exportImage()}
          onCanvas={() => void actions.addToCanvas()}
          onImport={(file) => void actions.importJson(file)}
        />
      </main>

      <BrewCreatorPreview
        ref={cardRef}
        brewType={schema.id}
        data={normalizedData}
        traits={displayedTraits}
        segments={segments}
        trackers={trackers}
        contentLanguage={contentLanguage}
        withSegments={schema.withSegments}
      />
    </div>
  );
}
