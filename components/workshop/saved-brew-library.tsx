"use client";

import type { CreatorField, CreatorSchema } from "@/lib/creators";
import { t, ui, useLanguage } from "@/lib/i18n";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { SavedBrew } from "@/lib/storage";
import { Collapsible } from "@/components/collapsible";
import { TrashIcon } from "@/components/icons";
import {
  facetClasses,
  getOptionLabel,
} from "@/components/workshop/workshop-fields";

const copy = {
  library: { en: "Library", es: "Biblioteca", pt: "Biblioteca" },
  load: { en: "Load", es: "Cargar", pt: "Carregar" },
  language: { en: "Language", es: "Idioma", pt: "Idioma" },
};

const languageLabels: Record<ResourceLanguage, string> = {
  en: "EN",
  es: "ES",
  "pt-br": "PT-BR",
};

export function SavedBrewLibrary({
  schema,
  saved,
  filtered,
  facetFields,
  facetOptions,
  facets,
  languages,
  selectedLanguage,
  onFacetChange,
  onLanguageChange,
  onLoad,
  onDelete,
}: {
  schema: CreatorSchema;
  saved: SavedBrew[];
  filtered: SavedBrew[];
  facetFields: CreatorField[];
  facetOptions: Record<string, string[]>;
  facets: Record<string, string>;
  languages: ResourceLanguage[];
  selectedLanguage: string;
  onFacetChange: (key: string, value: string) => void;
  onLanguageChange: (value: string) => void;
  onLoad: (brew: SavedBrew) => void;
  onDelete: (id: string) => void;
}) {
  const { language } = useLanguage();
  if (saved.length === 0) return null;

  return (
    <div className="mb-6 rounded-lg border border-edge bg-ink/60 p-3">
      <Collapsible
        title={`${t(copy.library, language)} · ${t(schema.title, language)}`}
        count={saved.length}
      >
        {(facetFields.length > 0 || languages.length > 0) && (
          <div className="mb-2 flex flex-wrap gap-2">
            {facetFields.map((field) => (
              <select
                key={field.key}
                aria-label={t(field.label, language)}
                className={facetClasses}
                value={facets[field.key] ?? ""}
                onChange={(event) => onFacetChange(field.key, event.target.value)}
              >
                <option value="">{t(field.label, language)}</option>
                {facetOptions[field.key]?.map((value) => (
                  <option key={value} value={value}>
                    {getOptionLabel(field, value, language)}
                  </option>
                ))}
              </select>
            ))}
            {languages.length > 0 && (
              <select
                aria-label={t(copy.language, language)}
                className={facetClasses}
                value={selectedLanguage}
                onChange={(event) => onLanguageChange(event.target.value)}
              >
                <option value="">{t(copy.language, language)}</option>
                {languages.map((value) => (
                  <option key={value} value={value}>{languageLabels[value]}</option>
                ))}
              </select>
            )}
          </div>
        )}
        <ul className="max-h-64 space-y-1.5 overflow-y-auto">
          {filtered.map((brew) => (
            <li key={brew.id} className="flex items-center justify-between gap-2 rounded-lg border border-edge bg-ink px-3 py-2 text-sm">
              <span className="truncate text-bone">
                {brew.data.name || `(${t(schema.title, language)})`}
              </span>
              <span className="flex shrink-0 gap-1">
                <button type="button" onClick={() => onLoad(brew)} className="rounded px-2 py-1 text-xs text-gold hover:bg-gold/10">
                  {t(copy.load, language)}
                </button>
                <button type="button" onClick={() => onDelete(brew.id)} aria-label={t(ui.remove, language)} className="rounded p-1 text-mist hover:bg-blood/15 hover:text-blood-bright">
                  <TrashIcon />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </Collapsible>
    </div>
  );
}
