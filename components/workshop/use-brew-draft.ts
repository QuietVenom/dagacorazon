"use client";

import { useCallback, useMemo, useState, type SetStateAction } from "react";
import { normalizeBrewData } from "@/lib/brew-normalization";
import type { CreatorSchema } from "@/lib/creators";
import { equipmentCategoryUsesTraits } from "@/lib/equipment-categories";
import {
  validateEquipmentEffects,
  type EquipmentEffect,
  type EquipmentEffectError,
} from "@/lib/equipment-effects";
import type { ResourceLanguage } from "@/lib/resource-types";
import type {
  SavedBrew,
  SavedSegment,
} from "@/lib/storage";
import type { Trait, TrackerConfig } from "@/lib/types";
import type { BrewPayload } from "@/lib/resource-transfer";

export type WorkshopActionKind =
  | "save"
  | "import"
  | "export-json"
  | "export-image"
  | "canvas";

export type WorkshopActionStatus =
  | { state: "idle" }
  | { state: "pending"; action: WorkshopActionKind }
  | { state: "success"; action: WorkshopActionKind; message: string }
  | {
      state: "failure";
      action: WorkshopActionKind;
      message: string;
      reason?: string;
    };

export interface BrewDraftValidation {
  valid: boolean;
  effectErrors: EquipmentEffectError[];
}

export interface BrewDraft {
  data: Record<string, string>;
  traits: Trait[];
  effects: EquipmentEffect[];
  segments: SavedSegment[];
  trackers: TrackerConfig;
  language: ResourceLanguage | null;
  savedId?: string;
}

export type DraftResource = Pick<
  BrewPayload,
  "data" | "traits" | "effects" | "segments" | "trackers" | "language"
>;

const resolveUpdate = <T,>(
  update: SetStateAction<T>,
  current: T,
): T => (typeof update === "function"
  ? (update as (value: T) => T)(current)
  : update);

export function creatorHasVitals(schema: CreatorSchema): boolean {
  return schema.fields.some(
    (field) => field.key === "hp" || field.key === "stress",
  );
}

export function defaultDraftTrackers(
  schema: CreatorSchema,
): TrackerConfig {
  return {
    health: creatorHasVitals(schema),
    countdown: false,
    token: false,
  };
}

export function createEmptyBrewDraft(
  schema: CreatorSchema,
): BrewDraft {
  return {
    data: {},
    traits: [],
    effects: [],
    segments: [],
    trackers: defaultDraftTrackers(schema),
    language: null,
    savedId: undefined,
  };
}

function draftFromResource(
  schema: CreatorSchema,
  resource: DraftResource,
  savedId?: string,
): BrewDraft {
  return {
    data: normalizeBrewData(schema.id, resource.data),
    traits: resource.traits,
    effects: resource.effects ?? [],
    segments: resource.segments,
    trackers: resource.trackers ?? defaultDraftTrackers(schema),
    language: resource.language ?? null,
    savedId,
  };
}

export function loadSavedBrewDraft(
  schema: CreatorSchema,
  brew: SavedBrew,
): BrewDraft {
  return draftFromResource(schema, brew, brew.id);
}

export function startOfficialBrewDraft(
  schema: CreatorSchema,
  resource: DraftResource,
): BrewDraft {
  return draftFromResource(schema, resource);
}

export function startPortableBrewDraft(
  schema: CreatorSchema,
  payload: BrewPayload,
): BrewDraft {
  return draftFromResource(schema, payload);
}

export function deriveBrewPayload(
  schema: CreatorSchema,
  draft: BrewDraft,
  contentLanguage: ResourceLanguage,
): BrewPayload {
  const data = normalizeBrewData(schema.id, draft.data);
  const traits =
    schema.id !== "equipment" ||
    equipmentCategoryUsesTraits(data.category)
      ? draft.traits
      : [];
  return {
    type: schema.id,
    language: contentLanguage,
    data,
    traits,
    effects: schema.id === "equipment" ? draft.effects : [],
    segments: draft.segments,
    trackers: draft.trackers,
  };
}

export function useBrewDraft({
  schema,
  preferredLanguage,
}: {
  schema: CreatorSchema;
  preferredLanguage: ResourceLanguage;
}) {
  const [draft, setDraft] = useState<BrewDraft>(() =>
    createEmptyBrewDraft(schema),
  );
  const contentLanguage = draft.language ?? preferredLanguage;
  const payload = useMemo(
    () => deriveBrewPayload(schema, draft, contentLanguage),
    [contentLanguage, draft, schema],
  );
  const validation = useMemo<BrewDraftValidation>(() => {
    const effectErrors =
      schema.id === "equipment"
        ? validateEquipmentEffects(draft.effects)
        : [];
    return { valid: effectErrors.length === 0, effectErrors };
  }, [draft.effects, schema.id]);

  const updateData = useCallback(
    (update: SetStateAction<Record<string, string>>) => {
      setDraft((current) => ({
        ...current,
        data: normalizeBrewData(
          schema.id,
          resolveUpdate(update, current.data),
        ),
      }));
    },
    [schema.id],
  );

  const updateField = useCallback(
    (key: string, value: string) => {
      updateData((current) => ({ ...current, [key]: value }));
    },
    [updateData],
  );

  const updateTraits = useCallback((update: SetStateAction<Trait[]>) => {
    setDraft((current) => ({
      ...current,
      traits: resolveUpdate(update, current.traits),
    }));
  }, []);

  const updateEffects = useCallback(
    (update: SetStateAction<EquipmentEffect[]>) => {
      setDraft((current) => ({
        ...current,
        effects: resolveUpdate(update, current.effects),
      }));
    },
    [],
  );

  const updateSegments = useCallback(
    (update: SetStateAction<SavedSegment[]>) => {
      setDraft((current) => ({
        ...current,
        segments: resolveUpdate(update, current.segments),
      }));
    },
    [],
  );

  const updateTrackers = useCallback(
    (update: SetStateAction<TrackerConfig>) => {
      setDraft((current) => ({
        ...current,
        trackers: resolveUpdate(update, current.trackers),
      }));
    },
    [],
  );

  const setContentLanguage = useCallback((language: ResourceLanguage) => {
    setDraft((current) => ({ ...current, language }));
  }, []);

  const loadSaved = useCallback(
    (brew: SavedBrew) => {
      setDraft(loadSavedBrewDraft(schema, brew));
    },
    [schema],
  );

  const startOfficial = useCallback(
    (resource: DraftResource) => {
      setDraft(startOfficialBrewDraft(schema, resource));
    },
    [schema],
  );

  const startPortable = useCallback(
    (resource: BrewPayload) => {
      setDraft(startPortableBrewDraft(schema, resource));
    },
    [schema],
  );

  const reset = useCallback(() => {
    setDraft(createEmptyBrewDraft(schema));
  }, [schema]);

  const retainSavedIdentity = useCallback((savedId: string) => {
    setDraft((current) => ({ ...current, savedId }));
  }, []);

  return {
    contentLanguage,
    draft,
    payload,
    validation,
    loadSaved,
    reset,
    retainSavedIdentity,
    setContentLanguage,
    startOfficial,
    startPortable,
    updateData,
    updateEffects,
    updateField,
    updateSegments,
    updateTrackers,
    updateTraits,
  };
}
