"use client";

import { attackRangeOptions, attackTypeOptions } from "@/lib/adversary-attack";
import { emptySegment, emptySegmentAttack, segmentCount } from "@/lib/colossus";
import { colossusFeatures } from "@/lib/colossus-features";
import { t, ui, useLanguage } from "@/lib/i18n";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { SavedSegment } from "@/lib/storage";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { TraitsEditor } from "@/components/workshop/traits-editor";
import {
  DamageInput,
  fieldClasses,
} from "@/components/workshop/workshop-fields";

const copy = {
  segments: { en: "Colossus segments", es: "Segmentos del coloso", pt: "Segmentos do colosso" },
  segment: { en: "Segment", es: "Segmento", pt: "Segmento" },
  segmentName: { en: "Segment name", es: "Nombre del segmento", pt: "Nome do segmento" },
  segmentCount: { en: "Quantity", es: "Cantidad", pt: "Quantidade" },
  pluralName: { en: "Plural name", es: "Nombre plural", pt: "Nome plural" },
  hp: { en: "HP", es: "PV", pt: "PV" },
  difficulty: { en: "Difficulty", es: "Dificultad", pt: "Dificuldade" },
  standardAttack: { en: "Standard Attack", es: "Ataque estándar", pt: "Ataque padrão" },
  attackModifier: { en: "Modifier", es: "Modificador", pt: "Modificador" },
  attackName: { en: "Attack name", es: "Nombre del ataque", pt: "Nome do ataque" },
  range: { en: "Range", es: "Rango", pt: "Alcance" },
  damage: { en: "Damage", es: "Daño", pt: "Dano" },
  damageType: { en: "Damage Type", es: "Tipo de daño", pt: "Tipo de dano" },
  segmentFeatures: { en: "Segment Features", es: "Rasgos del segmento", pt: "Características do segmento" },
  adjacent: { en: "Adjacent segments", es: "Segmentos adyacentes", pt: "Segmentos adjacentes" },
};

const labelClasses =
  "mb-1 block font-display text-[10px] font-semibold tracking-wider text-mist uppercase";

function CountStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex w-fit items-center overflow-hidden rounded-lg border border-edge bg-field">
      <button
        type="button"
        aria-label="−"
        onClick={() => onChange(Math.max(1, value - 1))}
        className="px-3 py-2 text-mist hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        −
      </button>
      <span className="min-w-8 text-center text-sm font-bold text-bone">{value}</span>
      <button
        type="button"
        aria-label="+"
        onClick={() => onChange(Math.min(20, value + 1))}
        className="px-3 py-2 text-mist hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        +
      </button>
    </div>
  );
}

export function SegmentsEditor({
  segments,
  setSegments,
  contentLanguage,
}: {
  segments: SavedSegment[];
  setSegments: (segments: SavedSegment[]) => void;
  contentLanguage: ResourceLanguage;
}) {
  const { language } = useLanguage();
  const update = (index: number, patch: Partial<SavedSegment>) =>
    setSegments(
      segments.map((segment, currentIndex) =>
        currentIndex === index ? { ...segment, ...patch } : segment,
      ),
    );
  const updateAttack = (
    index: number,
    patch: Partial<SavedSegment["attack"] & object>,
  ) =>
    update(index, {
      attack: {
        ...emptySegmentAttack(),
        ...segments[index].attack,
        ...patch,
      },
    });
  const toggleAdjacent = (index: number, name: string) => {
    const current = segments[index].adjacentSegments ?? [];
    update(index, {
      adjacentSegments: current.includes(name)
        ? current.filter((candidate) => candidate !== name)
        : [...current, name],
    });
  };

  return (
    <fieldset className="mt-5 rounded-lg border border-edge bg-ink p-4">
      <legend className="px-1 font-display text-sm font-semibold text-gold">
        {t(copy.segments, language)}
      </legend>
      {segments.map((segment, index) => {
        const count = segmentCount(segment);
        const others = segments
          .filter((_, currentIndex) => currentIndex !== index)
          .map((candidate) => candidate.name)
          .filter(Boolean);
        const adjacent = segment.adjacentSegments ?? [];
        return (
          <div key={index} className="mb-3 rounded-lg border border-edge bg-field/40 p-3">
            <div className="mb-2 flex items-start gap-2">
              <div className="flex-1">
                <label className={labelClasses}>{t(copy.segmentName, language)}</label>
                <input
                  className={fieldClasses}
                  value={segment.name}
                  onChange={(event) => update(index, { name: event.target.value })}
                />
              </div>
              <button
                type="button"
                onClick={() => setSegments(segments.filter((_, currentIndex) => currentIndex !== index))}
                aria-label={t(ui.remove, language)}
                className="mt-5 rounded p-1.5 text-mist hover:bg-blood/15 hover:text-blood-bright"
              >
                <TrashIcon />
              </button>
            </div>
            <div className="mb-2 flex flex-wrap gap-3">
              <div>
                <label className={labelClasses}>{t(copy.segmentCount, language)}</label>
                <CountStepper value={count} onChange={(value) => update(index, { count: value })} />
              </div>
              {count > 1 && (
                <div className="flex-1">
                  <label className={labelClasses}>{t(copy.pluralName, language)}</label>
                  <input
                    className={fieldClasses}
                    value={segment.pluralName ?? ""}
                    onChange={(event) => update(index, { pluralName: event.target.value })}
                  />
                </div>
              )}
            </div>
            <div className="mb-2 grid grid-cols-2 gap-3">
              <label className={labelClasses}>
                {t(copy.difficulty, language)}
                <input
                  className={fieldClasses}
                  value={segment.difficulty ?? ""}
                  onChange={(event) => update(index, { difficulty: event.target.value })}
                />
              </label>
              <label className={labelClasses}>
                {t(copy.hp, language)}
                <input
                  className={fieldClasses}
                  value={segment.hp}
                  onChange={(event) => update(index, { hp: event.target.value })}
                />
              </label>
            </div>
            <div className="mb-2 rounded-lg border border-edge bg-ink/50 p-2.5">
              <p className={labelClasses}>{t(copy.standardAttack, language)}</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className={labelClasses}>
                  {t(copy.attackModifier, language)}
                  <input className={fieldClasses} value={segment.attack?.modifier ?? ""} onChange={(event) => updateAttack(index, { modifier: event.target.value })} />
                </label>
                <label className={labelClasses}>
                  {t(copy.attackName, language)}
                  <input className={fieldClasses} value={segment.attack?.name ?? ""} onChange={(event) => updateAttack(index, { name: event.target.value })} />
                </label>
                <label className={labelClasses}>
                  {t(copy.range, language)}
                  <select className={`${fieldClasses} cursor-pointer`} value={segment.attack?.range ?? ""} onChange={(event) => updateAttack(index, { range: event.target.value })}>
                    <option value="">—</option>
                    {attackRangeOptions.map((option) => <option key={option.value} value={option.value}>{t(option.label, language)}</option>)}
                  </select>
                </label>
                <label className={labelClasses}>
                  {t(copy.damage, language)}
                  <DamageInput value={segment.attack?.damage ?? ""} onChange={(value) => updateAttack(index, { damage: value })} placeholder="4d8 + 10" />
                </label>
                <label className={labelClasses}>
                  {t(copy.damageType, language)}
                  <select className={`${fieldClasses} cursor-pointer`} value={segment.attack?.damageType ?? ""} onChange={(event) => updateAttack(index, { damageType: event.target.value })}>
                    <option value="">—</option>
                    {attackTypeOptions.map((option) => <option key={option.value} value={option.value}>{t(option.label, language)}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <TraitsEditor
              traits={segment.features ?? []}
              setTraits={(features) => update(index, { features })}
              withType
              title={t(copy.segmentFeatures, language)}
              contentLanguage={contentLanguage}
              featureLibrary={colossusFeatures}
            />
            {others.length > 0 && (
              <div className="mt-2">
                <span className={labelClasses}>{t(copy.adjacent, language)}</span>
                <div className="flex flex-wrap gap-1.5">
                  {others.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleAdjacent(index, name)}
                      aria-pressed={adjacent.includes(name)}
                      className={`rounded-full border px-2.5 py-1 text-xs ${
                        adjacent.includes(name)
                          ? "border-gold-dim/60 bg-gold/15 text-gold"
                          : "border-edge text-mist hover:text-bone"
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => setSegments([...segments, emptySegment()])}
        className="flex items-center gap-1.5 rounded-lg border border-dashed border-gold-dim bg-gold/8 px-3.5 py-2 font-display text-[11px] font-semibold tracking-wide text-gold hover:bg-gold/15"
      >
        <PlusIcon /> {t(copy.segment, language)}
      </button>
    </fieldset>
  );
}
