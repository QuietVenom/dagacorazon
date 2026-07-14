"use client";

import { useCallback, useMemo, useState } from "react";
import type { CreatorSchema } from "@/lib/creators";
import type { ResourceLanguage } from "@/lib/resource-types";
import { resourceLanguage as toResourceLanguage, type Language } from "@/lib/i18n";
import { useResources } from "@/lib/use-resources";
import {
  buildFacetOptions,
  filterResourcesByFacets,
  resourceMatchesTab,
  visibleFacetFields,
} from "@/lib/resource-facets";

export function useResourcePicker({
  schema,
  language,
  normalizeData,
  activeTabValues,
  groupField,
}: {
  schema: CreatorSchema;
  language: Language;
  normalizeData: (value: Record<string, string>) => Record<string, string>;
  activeTabValues: string[];
  groupField: string;
}) {
  const [selectedResource, setSelectedResource] = useState("");
  const [facets, setFacets] = useState<Record<string, string>>({});
  const [pickedLanguage, setPickedLanguage] = useState<ResourceLanguage | null>(null);
  const preferredLanguage: ResourceLanguage = toResourceLanguage(language);
  const requestedLanguage = pickedLanguage ?? preferredLanguage;
  const {
    resources: rawResources,
    availableLanguages: resourceLanguages,
    selectedLanguage: resourceLanguage,
    isLoading,
    error,
  } = useResources(schema.id, requestedLanguage);

  const resources = useMemo(
    () => rawResources.map((resource) => ({ ...resource, data: normalizeData(resource.data) })),
    [normalizeData, rawResources],
  );

  const inActiveTab = useCallback(
    (row: Record<string, string>) =>
      resourceMatchesTab(row, groupField, activeTabValues),
    [activeTabValues, groupField],
  );

  const facetFields = useMemo(
    () => visibleFacetFields(schema.fields, groupField, activeTabValues),
    [activeTabValues, groupField, schema.fields],
  );

  const visibleResources = useMemo(
    () => resources.filter((resource) => inActiveTab(resource.data)),
    [inActiveTab, resources],
  );

  const facetOptions = useMemo(
    () => buildFacetOptions(visibleResources, facetFields),
    [facetFields, visibleResources],
  );

  const filteredResources = useMemo(
    () => filterResourcesByFacets(visibleResources, facetFields, facets),
    [facetFields, facets, visibleResources],
  );

  const resetResourceSelection = useCallback(() => {
    setSelectedResource("");
    setFacets({});
  }, []);

  return {
    error,
    facetFields,
    facetOptions,
    facets,
    filteredResources,
    hasResourcePicker: isLoading || resourceLanguages.length > 0 || resources.length > 0,
    inActiveTab,
    isLoading,
    preferredLanguage,
    resourceLanguage,
    resourceLanguages,
    selectedResource,
    setFacets,
    setPickedLanguage,
    setSelectedResource,
    resetResourceSelection,
  };
}
