"use client";

import { useState } from "react";
import { Collapsible } from "@/components/collapsible";
import {
  AddCatalogButton,
  CatalogHeading,
  CatalogSelect,
  EmptyCatalog,
} from "@/components/table-canvas/catalog-picker-primitives";
import {
  ALL_TRACKERS,
  NO_TRACKERS,
  canvasTexts,
} from "@/components/table-canvas/canvas-copy";
import { equipmentCategoryGroups, schemas } from "@/lib/creators";
import { t, useLanguage } from "@/lib/i18n";
import type { SavedBrew } from "@/lib/storage";
import type {
  BrewType,
  StatblockSnapshot,
} from "@/lib/types";
import { useCanvasCatalog } from "@/lib/use-canvas-catalog";

export type AddStatblocks = (
  snapshot: StatblockSnapshot,
  name: string,
  count: number,
) => void;

export function CanvasCatalogSections({
  addStatblocks,
}: {
  addStatblocks: AddStatblocks;
}) {
  const { language } = useLanguage();
  const [officialIndex, setOfficialIndex] = useState("");
  const [workshopId, setWorkshopId] = useState("");
  const [officialColossusIndex, setOfficialColossusIndex] = useState("");
  const [workshopColossusId, setWorkshopColossusId] = useState("");
  const [officialEnvIndex, setOfficialEnvIndex] = useState("");
  const [workshopEnvId, setWorkshopEnvId] = useState("");
  const [equipCategory, setEquipCategory] = useState("");
  const [officialEquipIndex, setOfficialEquipIndex] = useState("");
  const [workshopEquipId, setWorkshopEquipId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const catalog = useCanvasCatalog({ language, equipCategory });
  const choose = t(canvasTexts.selectOne, language);
  const addLabel = t(canvasTexts.addAdversary, language);

  const fieldLabel = (type: BrewType, key: string, value: string) => {
    const field = schemas
      .find((schema) => schema.id === type)
      ?.fields.find((candidate) => candidate.key === key);
    const option = field?.options?.find((candidate) => candidate.value === value);
    return option ? t(option.label, language) : value;
  };

  const describeBrew = (brew: SavedBrew) => {
    const tier = brew.data.tier
      ? `${t(canvasTexts.tier, language)} ${brew.data.tier}`
      : "";
    const parts =
      brew.type === "adversary"
        ? [tier, fieldLabel("adversary", "role", brew.data.role)]
        : brew.type === "colossus"
          ? [t(canvasTexts.colossus, language), tier]
          : brew.type === "equipment"
            ? [fieldLabel("equipment", "category", brew.data.category), tier]
            : [tier, fieldLabel("environment", "category", brew.data.category)];
    return [brew.data.name || brew.type, ...parts].filter(Boolean).join(" · ");
  };

  const addWorkshop = (brew: SavedBrew | undefined) => {
    if (!brew) return;
    addStatblocks(
      {
        brewType: brew.type,
        data: brew.data,
        traits: brew.traits,
        segments: brew.segments,
        trackers: brew.trackers,
        language: brew.language,
      },
      brew.data.name || brew.type,
      1,
    );
  };

  return (
    <>
      <div className="mt-4 border-t border-edge pt-3">
        <Collapsible title={t(canvasTexts.adversariesSection, language)}>
          <div className="flex flex-col gap-2">
            <CatalogHeading>{t(canvasTexts.official, language)}</CatalogHeading>
            <CatalogSelect
              label={t(canvasTexts.official, language)}
              value={officialIndex}
              onChange={setOfficialIndex}
            >
              <option value="">{choose}</option>
              {catalog.officialAdversaries.map((resource, index) => (
                <option key={index} value={index}>
                  {resource.data.name}
                </option>
              ))}
            </CatalogSelect>
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-mist">
                {t(canvasTexts.quantity, language)}
              </span>
              <div className="flex items-center overflow-hidden rounded-md border border-edge">
                <button
                  type="button"
                  aria-label="−"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="min-h-10 min-w-10 text-mist hover:bg-white/5"
                >
                  −
                </button>
                <span className="min-w-6 text-center text-sm font-bold text-bone">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="+"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  className="min-h-10 min-w-10 text-mist hover:bg-white/5"
                >
                  +
                </button>
              </div>
            </div>
            <AddCatalogButton
              disabled={officialIndex === ""}
              label={addLabel}
              onClick={() => {
                const resource =
                  catalog.officialAdversaries[Number(officialIndex)];
                if (!resource) return;
                addStatblocks(
                  {
                    brewType: "adversary",
                    data: resource.data,
                    traits: resource.traits,
                    segments: resource.segments,
                    trackers: ALL_TRACKERS,
                    language: resource.language,
                  },
                  resource.data.name,
                  quantity,
                );
              }}
            />
            <CatalogHeading>
              {t(canvasTexts.fromWorkshop, language)}
            </CatalogHeading>
            {catalog.adversaryBrews.length === 0 ? (
              <EmptyCatalog>
                {t(canvasTexts.emptyWorkshop, language)}
              </EmptyCatalog>
            ) : (
              <>
                <CatalogSelect
                  label={t(canvasTexts.fromWorkshop, language)}
                  value={workshopId}
                  onChange={setWorkshopId}
                >
                  <option value="">{choose}</option>
                  {catalog.workshopBrews.map((brew) => (
                    <option key={brew.id} value={brew.id}>
                      {describeBrew(brew)}
                    </option>
                  ))}
                </CatalogSelect>
                <AddCatalogButton
                  disabled={workshopId === ""}
                  label={addLabel}
                  onClick={() =>
                    addWorkshop(
                      catalog.workshopBrews.find(
                        (brew) => brew.id === workshopId,
                      ),
                    )
                  }
                />
              </>
            )}
          </div>
        </Collapsible>
      </div>

      <div className="mt-4 border-t border-edge pt-3">
        <Collapsible title={t(canvasTexts.colossusSection, language)}>
          <div className="flex flex-col gap-2">
            <CatalogHeading>
              {t(canvasTexts.officialColossus, language)}
            </CatalogHeading>
            <CatalogSelect
              label={t(canvasTexts.officialColossus, language)}
              value={officialColossusIndex}
              onChange={setOfficialColossusIndex}
            >
              <option value="">{choose}</option>
              {catalog.officialColossi.map((resource, index) => (
                <option key={index} value={index}>
                  {resource.data.name}
                </option>
              ))}
            </CatalogSelect>
            <AddCatalogButton
              disabled={officialColossusIndex === ""}
              label={addLabel}
              onClick={() => {
                const resource =
                  catalog.officialColossi[Number(officialColossusIndex)];
                if (!resource) return;
                addStatblocks(
                  {
                    brewType: "colossus",
                    data: resource.data,
                    traits: resource.traits,
                    segments: resource.segments,
                    trackers: ALL_TRACKERS,
                    language: resource.language,
                  },
                  resource.data.name,
                  1,
                );
              }}
            />
            <CatalogHeading>
              {t(canvasTexts.fromWorkshopColossus, language)}
            </CatalogHeading>
            {catalog.colossusBrews.length === 0 ? (
              <EmptyCatalog>
                {t(canvasTexts.emptyWorkshopColossus, language)}
              </EmptyCatalog>
            ) : (
              <>
                <CatalogSelect
                  label={t(canvasTexts.fromWorkshopColossus, language)}
                  value={workshopColossusId}
                  onChange={setWorkshopColossusId}
                >
                  <option value="">{choose}</option>
                  {catalog.workshopColossi.map((brew) => (
                    <option key={brew.id} value={brew.id}>
                      {describeBrew(brew)}
                    </option>
                  ))}
                </CatalogSelect>
                <AddCatalogButton
                  disabled={workshopColossusId === ""}
                  label={addLabel}
                  onClick={() =>
                    addWorkshop(
                      catalog.workshopColossi.find(
                        (brew) => brew.id === workshopColossusId,
                      ),
                    )
                  }
                />
              </>
            )}
          </div>
        </Collapsible>
      </div>

      <div className="mt-4 border-t border-edge pt-3">
        <Collapsible title={t(canvasTexts.environmentsSection, language)}>
          <div className="flex flex-col gap-2">
            <CatalogHeading>
              {t(canvasTexts.officialEnvironment, language)}
            </CatalogHeading>
            <CatalogSelect
              label={t(canvasTexts.officialEnvironment, language)}
              value={officialEnvIndex}
              onChange={setOfficialEnvIndex}
            >
              <option value="">{choose}</option>
              {catalog.officialEnvironments.map((resource, index) => (
                <option key={index} value={index}>
                  {resource.data.name}
                </option>
              ))}
            </CatalogSelect>
            <AddCatalogButton
              disabled={officialEnvIndex === ""}
              label={addLabel}
              onClick={() => {
                const resource =
                  catalog.officialEnvironments[Number(officialEnvIndex)];
                if (!resource) return;
                addStatblocks(
                  {
                    brewType: "environment",
                    data: resource.data,
                    traits: resource.traits,
                    segments: resource.segments,
                    trackers: ALL_TRACKERS,
                    language: resource.language,
                  },
                  resource.data.name,
                  1,
                );
              }}
            />
            <CatalogHeading>
              {t(canvasTexts.fromWorkshopEnv, language)}
            </CatalogHeading>
            {catalog.environmentBrews.length === 0 ? (
              <EmptyCatalog>
                {t(canvasTexts.emptyWorkshopEnv, language)}
              </EmptyCatalog>
            ) : (
              <>
                <CatalogSelect
                  label={t(canvasTexts.fromWorkshopEnv, language)}
                  value={workshopEnvId}
                  onChange={setWorkshopEnvId}
                >
                  <option value="">{choose}</option>
                  {catalog.workshopEnvironments.map((brew) => (
                    <option key={brew.id} value={brew.id}>
                      {describeBrew(brew)}
                    </option>
                  ))}
                </CatalogSelect>
                <AddCatalogButton
                  disabled={workshopEnvId === ""}
                  label={addLabel}
                  onClick={() =>
                    addWorkshop(
                      catalog.workshopEnvironments.find(
                        (brew) => brew.id === workshopEnvId,
                      ),
                    )
                  }
                />
              </>
            )}
          </div>
        </Collapsible>
      </div>

      <div className="mt-4 border-t border-edge pt-3">
        <Collapsible title={t(canvasTexts.equipmentSection, language)}>
          <div className="flex flex-col gap-2">
            <CatalogHeading>
              {t(canvasTexts.officialEquipment, language)}
            </CatalogHeading>
            <CatalogSelect
              label={t(canvasTexts.allCategories, language)}
              value={equipCategory}
              onChange={(value) => {
                setEquipCategory(value);
                setOfficialEquipIndex("");
              }}
            >
              <option value="">
                {t(canvasTexts.allCategories, language)}
              </option>
              {equipmentCategoryGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {t(group.label, language)}
                </option>
              ))}
            </CatalogSelect>
            <CatalogSelect
              label={t(canvasTexts.officialEquipment, language)}
              value={officialEquipIndex}
              onChange={setOfficialEquipIndex}
            >
              <option value="">{choose}</option>
              {catalog.filteredOfficialEquipment.map((resource, index) => (
                <option key={index} value={index}>
                  {resource.data.name}
                </option>
              ))}
            </CatalogSelect>
            <AddCatalogButton
              disabled={officialEquipIndex === ""}
              label={addLabel}
              onClick={() => {
                const resource =
                  catalog.filteredOfficialEquipment[
                    Number(officialEquipIndex)
                  ];
                if (!resource) return;
                addStatblocks(
                  {
                    brewType: "equipment",
                    data: resource.data,
                    traits: resource.traits,
                    segments: resource.segments,
                    trackers: NO_TRACKERS,
                    language: resource.language,
                  },
                  resource.data.name,
                  1,
                );
              }}
            />
            <CatalogHeading>
              {t(canvasTexts.fromWorkshopEquip, language)}
            </CatalogHeading>
            {catalog.equipmentBrews.length === 0 ? (
              <EmptyCatalog>
                {t(canvasTexts.emptyWorkshopEquip, language)}
              </EmptyCatalog>
            ) : (
              <>
                <CatalogSelect
                  label={t(canvasTexts.fromWorkshopEquip, language)}
                  value={workshopEquipId}
                  onChange={setWorkshopEquipId}
                >
                  <option value="">{choose}</option>
                  {catalog.workshopEquipment.map((brew) => (
                    <option key={brew.id} value={brew.id}>
                      {describeBrew(brew)}
                    </option>
                  ))}
                </CatalogSelect>
                <AddCatalogButton
                  disabled={workshopEquipId === ""}
                  label={addLabel}
                  onClick={() =>
                    addWorkshop(
                      catalog.workshopEquipment.find(
                        (brew) => brew.id === workshopEquipId,
                      ),
                    )
                  }
                />
              </>
            )}
          </div>
        </Collapsible>
      </div>
    </>
  );
}
