"use client";

import { PlusIcon, TrashIcon } from "@/components/icons";
import {
  EQUIPMENT_EFFECT_SCOPES,
  emptyResourceEffect,
  emptyStatEffect,
  validateEquipmentEffects,
  type EquipmentEffect,
  type EquipmentEffectErrorCode,
  type EquipmentEffectScope,
} from "@/lib/equipment-effects";
import {
  t,
  ui,
  useLanguage,
  type Language,
  type LocalizedText,
} from "@/lib/i18n";
import { createId } from "@/lib/id";
import {
  PLAYER_STAT_KEYS,
  type PlayerStatKey,
} from "@/lib/player-stat";
import { fieldClasses } from "@/components/workshop/workshop-fields";

const copy = {
  mechanicalEffects: {
    en: "Mechanical effects",
    es: "Efectos mecánicos",
    pt: "Efeitos mecânicos",
  },
  mechanicalEffectsHelp: {
    en: "Mechanical effects are language-independent and use canonical English keys. They define how equipped items affect a character.",
    es: "Los efectos mecánicos son independientes del idioma y usan claves canónicas en inglés. Definen cómo los objetos equipados afectan al personaje.",
    pt: "Os efeitos mecânicos são independentes do idioma e usam chaves canônicas em inglês. Eles definem como itens equipados afetam um personagem.",
  },
  addStatEffect: {
    en: "Stat modifier",
    es: "Modificador de estadística",
    pt: "Modificador de estatística",
  },
  addResourceEffect: {
    en: "Resource action",
    es: "Acción de recurso",
    pt: "Ação de recurso",
  },
  effectType: {
    en: "Effect type",
    es: "Tipo de efecto",
    pt: "Tipo de efeito",
  },
  stat: { en: "Stat", es: "Estadística", pt: "Estatística" },
  value: { en: "Value", es: "Valor", pt: "Valor" },
  scope: { en: "Scope", es: "Alcance", pt: "Escopo" },
  resource: { en: "Resource", es: "Recurso", pt: "Recurso" },
  operation: { en: "Operation", es: "Operación", pt: "Operação" },
  amount: { en: "Amount", es: "Cantidad", pt: "Quantidade" },
} satisfies Record<string, LocalizedText>;

const fieldLabel =
  "mb-1 block font-display text-[10px] font-semibold tracking-wider text-mist uppercase";

const effectErrorLabel = (
  code: EquipmentEffectErrorCode,
  language: Language,
) => {
  const labels: Record<EquipmentEffectErrorCode, LocalizedText> = {
    "duplicate-id": {
      en: "Duplicate effect",
      es: "Efecto duplicado",
      pt: "Efeito duplicado",
    },
    "invalid-id": {
      en: "Missing identifier",
      es: "Falta el identificador",
      pt: "Identificador ausente",
    },
    "invalid-kind": {
      en: "Invalid effect type",
      es: "Tipo de efecto inválido",
      pt: "Tipo de efeito inválido",
    },
    "invalid-stat": {
      en: "Invalid English stat key",
      es: "Clave inglesa de estadística inválida",
      pt: "Chave inglesa de estatística inválida",
    },
    "invalid-operation": {
      en: "Invalid operation",
      es: "Operación inválida",
      pt: "Operação inválida",
    },
    "invalid-value": {
      en: "Value must be non-zero",
      es: "El valor debe ser distinto de cero",
      pt: "O valor deve ser diferente de zero",
    },
    "invalid-switch": {
      en: "Invalid switch",
      es: "Interruptor inválido",
      pt: "Interruptor inválido",
    },
    "invalid-scope": {
      en: "Invalid scope",
      es: "Alcance inválido",
      pt: "Escopo inválido",
    },
    "invalid-resource": {
      en: "Invalid resource operation",
      es: "Operación de recurso inválida",
      pt: "Operação de recurso inválida",
    },
    "invalid-amount": {
      en: "Amount must be positive",
      es: "La cantidad debe ser positiva",
      pt: "A quantidade deve ser positiva",
    },
  };
  return t(labels[code], language);
};

export function EquipmentEffectsEditor({
  effects,
  setEffects,
}: {
  effects: EquipmentEffect[];
  setEffects: (effects: EquipmentEffect[]) => void;
}) {
  const { language } = useLanguage();
  const errors = validateEquipmentEffects(effects);
  const replace = (index: number, effect: EquipmentEffect) =>
    setEffects(
      effects.map((current, currentIndex) =>
        currentIndex === index ? effect : current,
      ),
    );

  return (
    <fieldset className="mt-5 rounded-lg border border-gold-dim/40 bg-ink p-4">
      <legend className="px-1 font-display text-sm font-semibold text-gold">
        {t(copy.mechanicalEffects, language)}
      </legend>
      <p className="mb-4 max-w-3xl text-sm leading-relaxed text-mist">
        {t(copy.mechanicalEffectsHelp, language)}
      </p>

      <div className="space-y-3">
        {effects.map((effect, index) => {
          const rowErrors = errors.filter(
            (error) => error.index === index,
          );
          return (
            <div
              key={`${effect.id}-${index}`}
              className={`rounded-lg border bg-field p-3 ${
                rowErrors.length > 0 ? "border-blood/70" : "border-edge"
              }`}
            >
              <div className="grid gap-3 sm:grid-cols-2 desk:grid-cols-4">
                <label className="block">
                  <span className={fieldLabel}>
                    {t(copy.effectType, language)}
                  </span>
                  <select
                    className={`${fieldClasses} cursor-pointer`}
                    value={effect.kind}
                    onChange={(event) =>
                      replace(
                        index,
                        event.target.value === "resource"
                          ? emptyResourceEffect(effect.id)
                          : emptyStatEffect(effect.id),
                      )
                    }
                  >
                    <option value="stat">stat</option>
                    <option value="resource">resource</option>
                  </select>
                </label>

                {effect.kind === "stat" ? (
                  <>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.stat, language)}
                      </span>
                      <select
                        className={`${fieldClasses} cursor-pointer font-mono text-sm`}
                        value={effect.stat}
                        onChange={(event) =>
                          replace(index, {
                            ...effect,
                            stat: event.target.value as PlayerStatKey,
                          })
                        }
                      >
                        {PLAYER_STAT_KEYS.map((stat) => (
                          <option key={stat} value={stat}>
                            {stat}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.value, language)}
                      </span>
                      <input
                        type="number"
                        step="1"
                        className={fieldClasses}
                        value={effect.value}
                        onChange={(event) =>
                          replace(index, {
                            ...effect,
                            value: Number(event.target.value),
                          })
                        }
                      />
                    </label>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.scope, language)}
                      </span>
                      <select
                        className={`${fieldClasses} cursor-pointer font-mono text-sm`}
                        value={effect.scope}
                        onChange={(event) =>
                          replace(index, {
                            ...effect,
                            scope: event.target
                              .value as EquipmentEffectScope,
                          })
                        }
                      >
                        {EQUIPMENT_EFFECT_SCOPES.map((scope) => (
                          <option key={scope} value={scope}>
                            {scope}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : effect.kind === "resource" ? (
                  <>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.resource, language)}
                      </span>
                      <select
                        className={`${fieldClasses} cursor-pointer font-mono text-sm`}
                        value={effect.resource}
                        onChange={(event) => {
                          const resource = event.target.value as
                            | "stress"
                            | "hope";
                          replace(index, {
                            ...effect,
                            resource,
                            operation:
                              resource === "stress" ? "mark" : "spend",
                          });
                        }}
                      >
                        <option value="stress">stress</option>
                        <option value="hope">hope</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.operation, language)}
                      </span>
                      <input
                        className={`${fieldClasses} font-mono text-sm`}
                        value={effect.operation}
                        readOnly
                      />
                    </label>
                    <label className="block">
                      <span className={fieldLabel}>
                        {t(copy.amount, language)}
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        className={fieldClasses}
                        value={effect.amount}
                        onChange={(event) =>
                          replace(index, {
                            ...effect,
                            amount: Number(event.target.value),
                          })
                        }
                      />
                    </label>
                  </>
                ) : null}
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <div
                  aria-live="polite"
                  className="text-xs text-blood-bright"
                >
                  {rowErrors.map((error) => (
                    <p key={error.code}>
                      {effectErrorLabel(error.code, language)}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEffects(
                      effects.filter(
                        (_, currentIndex) => currentIndex !== index,
                      ),
                    )
                  }
                  aria-label={t(ui.remove, language)}
                  className="rounded p-2 text-mist transition-colors hover:bg-blood/15 hover:text-blood-bright"
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            setEffects([...effects, emptyStatEffect(createId())])
          }
          className="flex min-h-11 items-center gap-1.5 rounded-lg border border-dashed border-gold-dim bg-gold/8 px-3.5 py-2 font-display text-[11px] font-semibold tracking-wide text-gold transition-colors hover:bg-gold/15"
        >
          <PlusIcon /> {t(copy.addStatEffect, language)}
        </button>
        <button
          type="button"
          onClick={() =>
            setEffects([...effects, emptyResourceEffect(createId())])
          }
          className="flex min-h-11 items-center gap-1.5 rounded-lg border border-dashed border-gold-dim bg-gold/8 px-3.5 py-2 font-display text-[11px] font-semibold tracking-wide text-gold transition-colors hover:bg-gold/15"
        >
          <PlusIcon /> {t(copy.addResourceEffect, language)}
        </button>
      </div>
    </fieldset>
  );
}
