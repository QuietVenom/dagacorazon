"use client";

import type { CreatorField } from "@/lib/creators";
import { t, useLanguage } from "@/lib/i18n";
import type { Resource, ResourceLanguage } from "@/lib/resource-types";
import {
  facetClasses,
  fieldClasses,
  getOptionLabel,
} from "@/components/workshop/workshop-fields";

const copy = {
  startFrom: { en: "Start from", es: "Empezar desde", pt: "Começar de" },
  fromScratch: { en: "— From scratch —", es: "— Desde cero —", pt: "— Do zero —" },
  contentLanguage: { en: "Content language", es: "Idioma del contenido", pt: "Idioma do conteúdo" },
  result: { en: "result", es: "resultado", pt: "resultado" },
  results: { en: "results", es: "resultados", pt: "resultados" },
};

const languageLabels: Record<ResourceLanguage, string> = {
  en: "EN",
  es: "ES",
  "pt-br": "PT-BR",
};

export function OfficialResourcePicker({
  visible,
  fields,
  options,
  facets,
  resources,
  languages,
  selectedLanguage,
  selectedResource,
  onFacetChange,
  onLanguageChange,
  onResourceChange,
}: {
  visible: boolean;
  fields: CreatorField[];
  options: Record<string, string[]>;
  facets: Record<string, string>;
  resources: Resource[];
  languages: ResourceLanguage[];
  selectedLanguage: ResourceLanguage;
  selectedResource: string;
  onFacetChange: (key: string, value: string) => void;
  onLanguageChange: (value: ResourceLanguage) => void;
  onResourceChange: (index: string) => void;
}) {
  const { language } = useLanguage();
  if (!visible) return null;

  return (
    <div className="mb-5">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor="start-from" className="font-display text-[11px] font-semibold tracking-wider text-gold uppercase">
          {t(copy.startFrom, language)}
        </label>
        {languages.length > 1 && (
          <div className="flex rounded-md border border-edge text-[10px] font-semibold" role="group" aria-label={t(copy.contentLanguage, language)}>
            {languages.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onLanguageChange(value)}
                aria-pressed={selectedLanguage === value}
                className={`min-h-8 px-2 py-1 uppercase ${
                  selectedLanguage === value
                    ? "bg-gold-dim/30 text-gold-bright"
                    : "text-haze hover:text-mist"
                }`}
              >
                {languageLabels[value]}
              </button>
            ))}
          </div>
        )}
      </div>
      {fields.length > 0 && (
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {fields.map((field) => (
            <select
              key={field.key}
              aria-label={t(field.label, language)}
              className={facetClasses}
              value={facets[field.key] ?? ""}
              onChange={(event) => onFacetChange(field.key, event.target.value)}
            >
              <option value="">{t(field.label, language)}</option>
              {options[field.key]?.map((value) => (
                <option key={value} value={value}>{getOptionLabel(field, value, language)}</option>
              ))}
            </select>
          ))}
          <span className="ml-auto font-mono text-[11px] text-haze">
            {resources.length} {t(resources.length === 1 ? copy.result : copy.results, language)}
          </span>
        </div>
      )}
      <select
        id="start-from"
        className={`${fieldClasses} cursor-pointer border-gold-dim/50`}
        value={selectedResource}
        onChange={(event) => onResourceChange(event.target.value)}
      >
        <option value="">{t(copy.fromScratch, language)}</option>
        {resources.map((resource, index) => (
          <option key={`${resource.source}-${resource.data.name}-${index}`} value={index}>
            {resource.data.name} · {resource.source}
          </option>
        ))}
      </select>
    </div>
  );
}
