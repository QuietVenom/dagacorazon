"use client";

import {
  featureTitle,
  instantiateFeature,
  type FeatureLibrary,
} from "@/lib/feature-library";
import {
  featureTypeLabel,
  featureTypeOptions,
} from "@/lib/feature-types";
import { t, ui, useLanguage } from "@/lib/i18n";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { Trait } from "@/lib/types";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { fieldClasses } from "@/components/workshop/workshop-fields";

const featureTypeCopy = {
  en: "Type",
  es: "Tipo",
  pt: "Tipo",
};

export function TraitsEditor({
  traits,
  setTraits,
  withType,
  title,
  contentLanguage,
  featureLibrary,
}: {
  traits: Trait[];
  setTraits: (traits: Trait[]) => void;
  withType?: boolean;
  title?: string;
  contentLanguage: ResourceLanguage;
  featureLibrary?: FeatureLibrary;
}) {
  const { language } = useLanguage();
  const update = (index: number, patch: Partial<Trait>) =>
    setTraits(
      traits.map((trait, currentIndex) =>
        currentIndex === index ? { ...trait, ...patch } : trait,
      ),
    );

  return (
    <fieldset className="mt-5 rounded-lg border border-edge bg-ink p-4">
      <legend className="flex items-center gap-3 px-1 font-display text-sm font-semibold text-gold">
        {title ?? t(ui.traits, language)}
      </legend>
      {traits.map((trait, index) => (
        <div
          key={index}
          className="mb-2.5 flex gap-2.5 rounded-lg bg-field p-2.5"
        >
          <div className="flex flex-1 flex-col gap-2">
            {featureLibrary && (
              <div>
                <label
                  htmlFor={`recommendation-${index}`}
                  className="mb-1 block font-display text-[10px] font-semibold tracking-wider text-mist uppercase"
                >
                  {featureLibrary.label[contentLanguage]}
                </label>
                <select
                  id={`recommendation-${index}`}
                  className={`${fieldClasses} cursor-pointer border-gold-dim/50`}
                  value={trait.libraryId ?? ""}
                  onChange={(event) => {
                    const template = featureLibrary.templates.find(
                      (item) => item.id === event.target.value,
                    );
                    if (template) {
                      update(
                        index,
                        instantiateFeature(template, contentLanguage),
                      );
                    } else {
                      update(index, { libraryId: undefined });
                    }
                  }}
                >
                  <option value="">
                    {featureLibrary.choose[contentLanguage]}
                  </option>
                  {featureLibrary.groups.map((group) => {
                    const options = featureLibrary.templates.filter(
                      (item) => item.group === group.key,
                    );
                    if (options.length === 0) return null;
                    return (
                      <optgroup
                        key={group.key}
                        label={group.label[contentLanguage]}
                      >
                        {options.map((option) => (
                          <option key={option.id} value={option.id}>
                            {featureTitle(option, contentLanguage)} ·{" "}
                            {featureTypeLabel(
                              option.type,
                              contentLanguage,
                            )}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
              </div>
            )}
            <div className="flex gap-2">
              <input
                className={`${fieldClasses} flex-1`}
                aria-label={t(ui.traitName, language)}
                placeholder={t(ui.traitName, language)}
                value={trait.name}
                onChange={(event) =>
                  update(index, { name: event.target.value })
                }
              />
              {withType && (
                <select
                  className={`${fieldClasses} max-w-40 cursor-pointer`}
                  aria-label={featureTypeCopy[language]}
                  value={trait.type ?? ""}
                  onChange={(event) =>
                    update(index, { type: event.target.value })
                  }
                >
                  <option value="">
                    {featureTypeCopy[contentLanguage === "pt-br"
                      ? "pt"
                      : contentLanguage]}
                  </option>
                  {featureTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {featureTypeLabel(option.value, contentLanguage)}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <textarea
              className={`${fieldClasses} min-h-14 resize-y text-sm`}
              aria-label={t(ui.traitDesc, language)}
              placeholder={t(ui.traitDesc, language)}
              value={trait.description}
              onChange={(event) =>
                update(index, { description: event.target.value })
              }
            />
          </div>
          <button
            type="button"
            onClick={() =>
              setTraits(
                traits.filter(
                  (_, currentIndex) => currentIndex !== index,
                ),
              )
            }
            aria-label={t(ui.remove, language)}
            className="mt-1 h-fit rounded p-1.5 text-haze transition-colors hover:bg-blood/15 hover:text-blood-bright"
          >
            <TrashIcon />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setTraits([
            ...traits,
            {
              name: "",
              description: "",
              ...(withType ? { type: "" } : {}),
            },
          ])
        }
        className="flex items-center gap-1.5 rounded-lg border border-dashed border-gold-dim bg-gold/8 px-3.5 py-2 font-display text-[11px] font-semibold tracking-wide text-gold transition-colors hover:bg-gold/15"
      >
        <PlusIcon /> {t(ui.add, language)}
      </button>
    </fieldset>
  );
}
