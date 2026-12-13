"use client";

import {
  DomainCardDetails,
  domainCardMeta,
} from "@/components/player-character-builder/domain-card-details";
import { useState } from "react";
import { extraCardDefinitions } from "@/components/player-character-builder/domain-card-options";
import ReactMarkdown from "react-markdown";

import { getCard } from "@/lib/card-catalog";
import {
  classDomainPair,
  initialDomainCardOptions,
  type InitialDomainCardOption,
} from "@/lib/initial-domain-cards";
import type { PlayerDomain } from "@/lib/player-character";
import {
  characterCreationCatalog,
  getClassCreationDefinition,
  getClassItemLabel,
  getStartingSupplyLabel,
  classRequestsSpellCarrier,
} from "@/lib/character-creation-catalog";
import { equipmentDefinitions, getEquipment, listEquipment, type LocalizedEquipment } from "@/lib/equipment-catalog";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  applyClassEquipmentPreset,
  clearInitialDomainCard,
  selectClassItem,
  selectInitialDomainCard,
  selectStartingEquipment,
  selectStartingPotion,
  setSpellCarrier,
  setInitialExperience,
} from "@/lib/player-character-builder/commands";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  domainGuide,
  equipmentGuide,
} from "@/components/player-character-builder/guides";
import {
  experienceExampleGroups,
  experienceGuide,
} from "@/components/player-character-builder/narrative-guides";
import { RulesGuide } from "@/components/player-character-builder/rules-guide";
import { DomainGrantChoices } from "@/components/player-character-builder/domain-grant-choices";
import { levelUpCopy } from "@/components/player-character-builder/level-up-copy";
import { WritingField } from "@/components/player-character-builder/writing-field";
import {
  BuilderSelect,
  BuilderSectionHeading,
  Field,
  fieldClass,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";
import { projectPlayerCharacterRecord } from "@/lib/player-character-record";
import { resolvePlayerCharacterStatsWithCards } from "@/lib/card-runtime";
import { damageRoll } from "@/components/player-character-sheet/presentation";
import { domainCopy, rangeCopy, traitCopy, damageTypeCopy } from "@/components/player-character-sheet/copy";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";
import { CardEnglishName } from "@/components/ui/card-english-name";

function selectedCardDefinitionId(
  record: BuilderSectionProps["record"],
  instanceId: string | null,
) {
  return record.cards.find((card) => card.id === instanceId)?.definitionId ?? "";
}

function selectedEquipmentDefinitionId(
  record: BuilderSectionProps["record"],
  instanceId: string | null,
) {
  return (
    record.equipment.find((item) => item.id === instanceId)?.definitionId ?? ""
  );
}

type StartingSlot = "primaryWeaponId" | "secondaryWeaponId" | "armorId";

function EquipmentDetails({ item, record, language, selected, proficiency, armorScore, armorThresholds }: {
  item: LocalizedEquipment;
  record: PlayerCharacterRecord;
  language: BuilderSectionProps["language"];
  selected: boolean;
  proficiency: number;
  armorScore?: number;
  armorThresholds?: string;
}) {
  const thresholds = item.baseThresholds?.split("/").map(Number);
  const currentThresholds = thresholds?.length === 2 && thresholds.every(Number.isFinite)
    ? thresholds.map((value) => value + record.level).join(" / ")
    : null;
  const facts = item.category === "Armor"
    ? [
        [t(builderCopy.baseThresholds, language), item.baseThresholds],
        [t(builderCopy.currentThresholds, language), selected ? armorThresholds ?? currentThresholds : currentThresholds],
        [t(builderCopy.armorBaseScore, language), item.baseScore],
        [t(builderCopy.armorCurrentScore, language), selected ? armorScore ?? item.baseScore : item.baseScore],
      ]
    : [
        [t(builderCopy.weaponTrait, language), item.trait ? t(traitCopy[item.trait].label, language) : null],
        [t(builderCopy.weaponRange, language), item.range ? t(rangeCopy[item.range], language) : null],
        [t(builderCopy.weaponDamage, language), item.damage ? `${damageRoll(proficiency, item.damage)} ${item.damageType ? t(damageTypeCopy[item.damageType], language) : ""}` : null],
        [t(builderCopy.weaponBurden, language), item.burden === "One-Handed" ? t(builderCopy.oneHanded, language) : item.burden === "Two-Handed" ? t(builderCopy.twoHanded, language) : null],
      ];
  return <div className={`mt-3 rounded-lg border bg-ink p-4 ${selected ? "border-emerald/50" : "border-edge"}`}>
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h4 className="font-display text-base font-bold text-gold">{item.name}</h4>
      <span className="text-xs text-mist">{t(item.category === "Physical Weapon" ? builderCopy.physicalWeapon : item.category === "Magic Weapon" ? builderCopy.magicWeapon : item.category === "Secondary Weapon" ? builderCopy.secondaryWeapon : item.category === "Wheelchair" ? builderCopy.wheelchair : builderCopy.armor, language)}</span>
    </div>
    <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      {facts.map(([label, value]) => value != null ? <div key={label}><dt className="text-mist">{label}</dt><dd className="text-bone">{value}</dd></div> : null)}
    </dl>
    {item.description ? <p className="mt-3 text-sm leading-relaxed text-mist">{item.description}</p> : null}
    {item.features.map((feature) => <div key={feature} className="mt-2 text-sm leading-relaxed text-mist"><ReactMarkdown>{feature}</ReactMarkdown></div>)}
    {item.damageType === "Magical" ? <p className="mt-3 text-sm text-gold">{t(builderCopy.magicRequirement, language)}</p> : null}
  </div>;
}

export function EquipmentSection({ language, record, commit, report, assessment }: BuilderSectionProps) {
  const [previewIds, setPreviewIds] = useState<Partial<Record<StartingSlot, string>>>({});
  const locale = resourceLanguage(language);
  const all = listEquipment(locale);
  const classDefinitionId = selectedCardDefinitionId(record, record.creation.classCardInstanceId);
  const classCreation = getClassCreationDefinition(classDefinitionId);
  const projected = projectPlayerCharacterRecord(record, locale, { equipment: equipmentDefinitions });
  const resolved = resolvePlayerCharacterStatsWithCards(projected.character, record.cards);
  const proficiency = resolved.proficiency.value;
  const options: { key: StartingSlot; label: string; values: LocalizedEquipment[]; recommendedId: string | null }[] = [
    { key: "primaryWeaponId", label: t(builderCopy.primary, language), values: all.filter((item) => item.tier === 1 && ["Physical Weapon", "Magic Weapon", "Wheelchair"].includes(item.category)), recommendedId: classCreation?.equipment.primaryWeaponDefinitionId ?? null },
    { key: "secondaryWeaponId", label: t(builderCopy.secondary, language), values: all.filter((item) => item.tier === 1 && item.category === "Secondary Weapon"), recommendedId: classCreation?.equipment.secondaryWeaponDefinitionId ?? null },
    { key: "armorId", label: t(builderCopy.armor, language), values: all.filter((item) => item.tier === 1 && item.category === "Armor"), recommendedId: classCreation?.equipment.armorDefinitionId ?? null },
  ];
  const attempt = (operation: () => PlayerCharacterRecord) => {
    try { commit(operation()); }
    catch (error) { report(error instanceof Error ? error.message : String(error)); }
  };
  const invalid = assessment.nodes.flatMap((node) => node.children ?? [node]).filter((node) => node.id.startsWith("creation.equipment") && node.status === "invalid");
  const pending = assessment.nodes.flatMap((node) => node.children ?? [node]).filter((node) => node.id.startsWith("creation.equipment") && node.status === "pending" && ["primaryWeaponId", "secondaryWeaponId", "armorId"].some((suffix) => node.id.endsWith(suffix)));
  return <>
    <BuilderSectionHeading title={t(builderCopy.equipment, language)} description={t(builderCopy.equipmentIntro, language)} action={<RulesGuide language={language} title={t(builderCopy.equipment, language)} content={t(equipmentGuide, language)} />} />
    {classCreation ? <details className="group mb-6 rounded-xl border border-gold-dim bg-gold/5 p-4 sm:p-5">
      <summary className="min-h-11 cursor-pointer font-display text-lg font-bold text-gold marker:text-gold">{t(builderCopy.suggestedLoadout, language)}</summary>
      <div className="pt-2">
      <p className="mt-1 text-sm text-mist">{t(builderCopy.suggestedLoadoutHelp, language)}</p>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {options.map((option) => option.recommendedId ? <div key={option.key}>
          <p className="text-sm font-semibold text-bone">{option.label}</p>
          {getEquipment(option.recommendedId, locale) ? <EquipmentDetails item={getEquipment(option.recommendedId, locale)!} record={record} language={language} selected={false} proficiency={proficiency} /> : null}
        </div> : <p key={option.key} className="text-sm text-mist">{t(builderCopy.noSecondaryNeeded, language)}</p>)}
      </div>
      <button type="button" className="mt-5 min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold" onClick={() => attempt(() => applyClassEquipmentPreset(record, classDefinitionId))}>{t(builderCopy.applyEquipmentPreset, language)}</button>
      </div>
    </details> : <p className="mb-6 text-sm text-mist">{t(builderCopy.chooseClassItem, language)}</p>}
    {invalid.length > 0 ? <aside role="alert" className="mb-5 rounded-lg border border-blood/60 bg-blood/10 p-4 text-sm text-bone">
      {invalid.map((node) => <p key={node.id}>{node.reason === "missing-spellcast-source" ? t(builderCopy.magicRequirement, language) : t(builderCopy.invalidEquipmentChoice, language)}</p>)}
    </aside> : null}
    {pending.length > 0 ? <aside className="mb-5 rounded-lg border border-edge bg-field p-4 text-sm text-mist">
      {pending.map((node) => <p key={node.id}>{node.id.endsWith("primaryWeaponId") ? t(builderCopy.equipmentNeedsPrimary, language) : node.id.endsWith("secondaryWeaponId") ? t(builderCopy.equipmentNeedsSecondary, language) : t(builderCopy.equipmentNeedsArmor, language)}</p>)}
    </aside> : null}
    <div className="grid gap-5 lg:grid-cols-2">
      {options.map((option) => {
        const currentId = selectedEquipmentDefinitionId(record, record.creation.equipment[option.key]);
        const previewId = previewIds[option.key] ?? (currentId || option.recommendedId || "");
        const preview = getEquipment(previewId, locale);
        const selected = getEquipment(currentId, locale);
        const comparing = Boolean(preview && preview.id !== currentId);
        const saveLabel = preview && comparing
          ? selected
            ? t(builderCopy.replaceEquipmentChoice, language).replace("{current}", selected.name).replace("{next}", preview.name)
            : t(builderCopy.saveEquipmentChoice, language).replace("{item}", preview.name)
          : null;
        return <section key={option.key} className="min-w-0 rounded-xl border border-edge bg-field p-4">
          <h3 className="text-base font-semibold text-bone">{option.label}</h3>
          <Field label={`${option.label} — ${t(builderCopy.previewChoice, language)}`}>
            <BuilderSelect value={previewId} onChange={(event) => setPreviewIds((current) => ({ ...current, [option.key]: event.target.value }))}>
              <option value="">{t(builderCopy.none, language)}</option>
              {option.values.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </BuilderSelect>
          </Field>
          {preview ? <div>
            <p className={`mt-3 text-xs font-semibold uppercase tracking-wide ${comparing ? "text-gold" : "text-emerald"}`}>{t(comparing ? builderCopy.unsavedPreview : builderCopy.savedEquipmentChoice, language)}</p>
            <EquipmentDetails item={preview} record={record} language={language} selected={!comparing} proficiency={proficiency} armorScore={resolved.armorScore.value} armorThresholds={`${resolved.majorThreshold.value} / ${resolved.severeThreshold.value}`} />
          </div> : null}
          {saveLabel ? <button type="button" onClick={() => attempt(() => selectStartingEquipment(record, option.key, previewId))} className="mt-3 min-h-11 rounded-lg border border-gold-dim px-4 py-2 text-sm font-semibold text-gold">{saveLabel}</button> : null}
          {selected && selected.id !== preview?.id ? <div className="mt-5 border-t border-edge pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald">{t(builderCopy.savedEquipmentChoice, language)}</p>
            <EquipmentDetails item={selected} record={record} language={language} selected proficiency={proficiency} armorScore={resolved.armorScore.value} armorThresholds={`${resolved.majorThreshold.value} / ${resolved.severeThreshold.value}`} />
          </div> : null}
          {currentId ? <button type="button" onClick={() => attempt(() => selectStartingEquipment(record, option.key, null))} className="mt-3 min-h-11 rounded-lg border border-edge px-4 py-2 text-sm text-mist">{t(builderCopy.removeEquipmentChoice, language).replace("{item}", selected?.name ?? currentId)}</button> : null}
        </section>;
      })}
    </div>
    <section className="mt-7 rounded-xl border border-edge bg-field p-4 sm:p-5">
      <h3 className="font-display text-lg font-bold text-gold">{t(builderCopy.startingInventory, language)}</h3>
      <p className="mt-1 text-sm text-mist">{t(builderCopy.guaranteedHelp, language)}</p>
      <p className="mt-3 text-sm font-semibold text-bone">{t(builderCopy.guaranteedItems, language)}</p>
      <ul className="mt-2 flex flex-wrap gap-2">{record.startingSupplyIds.map((id) => <li key={id} className="rounded-full border border-edge px-3 py-2 text-sm text-bone">{getStartingSupplyLabel(id, locale) ?? id}</li>)}<li className="rounded-full border border-edge px-3 py-2 text-sm text-bone">{t(builderCopy.gold, language)}: {record.gold.handfuls} {t(record.gold.handfuls === 1 ? builderCopy.goldHandful : builderCopy.goldHandfuls, language)}</li></ul>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Field label={t(builderCopy.potion, language)}><BuilderSelect value={record.creation.equipment.potionDefinitionId ?? ""} onChange={(event) => attempt(() => selectStartingPotion(record, event.target.value || null))}>
          <option value="">{t(builderCopy.none, language)}</option>
          {characterCreationCatalog.startingPotionDefinitionIds.map((id) => <option key={id} value={id}>{getEquipment(id, locale)?.name ?? id}</option>)}
        </BuilderSelect></Field>
        <Field label={t(builderCopy.classItem, language)}><BuilderSelect value={classCreation?.classItemOptionIds.includes(record.creation.equipment.classItemOptionId ?? "") ? record.creation.equipment.classItemOptionId ?? "" : ""} disabled={!classCreation} onChange={(event) => attempt(() => selectClassItem(record, event.target.value || null))}>
          <option value="">{t(builderCopy.none, language)}</option>
          {classCreation?.classItemOptionIds.map((id) => <option key={id} value={id}>{getClassItemLabel(id, locale) ?? id}</option>)}
        </BuilderSelect></Field>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{characterCreationCatalog.startingPotionDefinitionIds.map((id) => { const potion = getEquipment(id, locale); const selected = record.creation.equipment.potionDefinitionId === id; return potion ? <p key={id} className={`rounded-lg border p-3 text-sm ${selected ? "border-emerald bg-emerald/10 text-bone" : "border-edge text-mist"}`}><strong className={selected ? "text-emerald" : "text-bone"}>{potion.name}</strong>: {potion.description}</p> : null; })}</div>
      {record.creation.equipment.classItemOptionId ? <p className="mt-3 text-sm text-bone">{t(builderCopy.currentChoice, language)}: {getClassItemLabel(record.creation.equipment.classItemOptionId, locale) ?? record.creation.equipment.classItemOptionId}</p> : null}
      {record.creation.equipment.classItemOptionId && !classCreation?.classItemOptionIds.includes(record.creation.equipment.classItemOptionId) ? <button type="button" onClick={() => attempt(() => selectClassItem(record, null))} className="mt-2 min-h-11 rounded-lg border border-blood/60 px-4 text-sm text-bone">{t(builderCopy.clear, language)}</button> : null}
      {classRequestsSpellCarrier(classDefinitionId) ? <Field label={t(builderCopy.spellCarrier, language)}><input className={fieldClass} maxLength={120} defaultValue={record.creation.spellCarrier} onBlur={(event) => attempt(() => setSpellCarrier(record, event.target.value))} aria-describedby="spell-carrier-help" /><span id="spell-carrier-help" className="mt-1 block text-sm text-mist">{t(builderCopy.spellCarrierHelp, language)}</span></Field> : null}
    </section>
  </>;
}

const INLINE_EXPERIENCE_EXAMPLES = 4;

export function ExperiencesSection({
  language,
  record,
  commit,
}: BuilderSectionProps) {
  const title = t(builderCopy.experiences, language);
  // Cards that give a permanent bonus to chosen Experiences. The choice is
  // made on the card in the Character Sheet, so the Builder says where.
  const sheetBonuses = record.cards.flatMap((instance) => {
    const card = getCard(instance.definitionId, resourceLanguage(language));
    if (!card) return [];
    return card.features
      .filter((feature) =>
        feature.states.some((state) => state.kind === "experienceBonus"),
      )
      .map((feature) => ({
        key: `${instance.id}:${feature.id}`,
        feature:
          card.content.features.find((entry) => entry.id === feature.id)?.name ??
          feature.id,
        card: card.content.name,
      }));
  });
  return (
    <>
      <BuilderSectionHeading
        title={title}
        description={t(builderCopy.experienceHelp, language)}
        action={
          <RulesGuide
            language={language}
            title={title}
            content={t(experienceGuide, language)}
          />
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {([0, 1] as const).map((slot) => {
          const id = record.creation.experienceIds[slot];
          const experience = record.experiences.find((entry) => entry.id === id);
          return (
            <div
              key={slot}
              className="relative min-w-0 rounded-lg border border-edge bg-ink p-4"
            >
              <span
                aria-label={t(builderCopy.experienceModifier, language)}
                className="absolute top-4 right-4 rounded-full border border-gold-dim bg-gold/10 px-3 py-0.5 font-display text-sm font-bold text-gold"
              >
                +2
              </span>
              <WritingField
                language={language}
                label={t(
                  slot === 0
                    ? builderCopy.experienceOne
                    : builderCopy.experienceTwo,
                  language,
                )}
                help={t(builderCopy.experienceNameHelp, language)}
                multiline={false}
                required
                value={experience?.name ?? ""}
                onCommit={(text) =>
                  commit(setInitialExperience(record, slot, text))
                }
              />
            </div>
          );
        })}
      </div>
      {sheetBonuses.length > 0 ? (
        <ul
          data-experience-sheet-bonus
          className="mt-4 space-y-1 rounded-lg border border-gold-dim bg-gold/8 p-4 text-sm leading-relaxed text-bone"
        >
          {sheetBonuses.map((bonus) => (
            <li key={bonus.key}>
              {t(builderCopy.experienceSheetBonus, language)
                .replace("{feature}", bonus.feature)
                .replace("{card}", bonus.card)}
            </li>
          ))}
        </ul>
      ) : null}
      <section className="mt-6 rounded-lg border border-edge bg-ink p-4">
        <h3 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
          {t(builderCopy.experienceExamples, language)}
        </h3>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
          {experienceExampleGroups.map((group) => (
            <div key={group.label.en} className="min-w-0">
              <dt className="text-sm font-semibold text-bone">
                {t(group.label, language)}
              </dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-mist">
                {group.examples[language]
                  .slice(0, INLINE_EXPERIENCE_EXAMPLES)
                  .join(" · ")}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-mist">
          {t(builderCopy.experienceExamplesMore, language)}
        </p>
      </section>
    </>
  );
}

export function DomainsSection({
  language,
  record,
  commit,
  report,
  assessment,
}: BuilderSectionProps) {
  const locale = resourceLanguage(language);
  const [filter, setFilter] = useState<PlayerDomain | "all">("all");
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const classId = selectedCardDefinitionId(
    record,
    record.creation.classCardInstanceId,
  );
  const domains = classDomainPair(classId);
  const options = initialDomainCardOptions(classId, locale);
  const extraDefinitions = extraCardDefinitions(record);

  const slots = ([0, 1] as const).map((slot) => {
    const definitionId = selectedCardDefinitionId(
      record,
      record.creation.domainCardInstanceIds[slot],
    );
    const resolved = definitionId ? getCard(definitionId, locale) : undefined;
    return {
      slot,
      definitionId,
      card: resolved?.family === "domain" ? (resolved as InitialDomainCardOption) : undefined,
      invalid:
        assessment.nodes.find(
          (node) => node.id === `creation.domain-card.${slot}`,
        )?.status === "invalid",
    };
  });

  const activeFilter =
    filter !== "all" && domains?.includes(filter) ? filter : "all";
  const visible =
    activeFilter === "all"
      ? options
      : options.filter((card) => card.domain === activeFilter);
  const inspectedResolved = inspectedId ? getCard(inspectedId, locale) : undefined;
  const inspected =
    inspectedResolved?.family === "domain"
      ? (inspectedResolved as InitialDomainCardOption)
      : undefined;
  const inspectedEligible =
    inspected != null && options.some((card) => card.id === inspected.id);
  const inspectedSavedSlot = inspected
    ? slots.find((entry) => entry.definitionId === inspected.id)?.slot
    : undefined;

  const attempt = (operation: () => PlayerCharacterRecord) => {
    try {
      commit(operation());
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
    }
  };

  const slotName = (slot: 0 | 1) =>
    t(slot === 0 ? builderCopy.domainSlotOne : builderCopy.domainSlotTwo, language);
  const slotLabel = (slot: 0 | 1) =>
    t(slot === 0 ? builderCopy.domainOne : builderCopy.domainTwo, language);

  return (
    <>
      <BuilderSectionHeading
        title={t(builderCopy.domains, language)}
        description={
          domains
            ? `${domains.map((domain) => t(domainCopy[domain], language)).join(" · ")} — ${t(builderCopy.domainsIntro, language)}`
            : t(builderCopy.classNeeded, language)
        }
        action={
          <RulesGuide
            language={language}
            title={t(builderCopy.domains, language)}
            content={t(domainGuide, language)}
          />
        }
      />

      <section aria-label={t(builderCopy.savedDomainCards, language)}>
        <h3 className="text-base font-semibold text-bone">
          {t(builderCopy.savedDomainCards, language)}
        </h3>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {slots.map(({ slot, definitionId, card, invalid }) => (
            <div
              key={slot}
              className={`min-w-0 rounded-xl border p-4 ${invalid ? "border-blood/60 bg-blood/10" : card ? "border-emerald/50 bg-field" : "border-edge bg-field"}`}
            >
              <p className="text-sm font-semibold text-bone">{slotLabel(slot)}</p>
              {card ? (
                <>
                  <p
                    className={`mt-2 text-xs font-semibold uppercase tracking-wide ${invalid ? "text-blood" : "text-emerald"}`}
                  >
                    {t(builderCopy.savedEquipmentChoice, language)}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-gold">
                    {card.content.name}
                    <CardEnglishName card={card} />
                  </p>
                  <p className="text-xs text-mist">{domainCardMeta(card, language)}</p>
                  {invalid ? (
                    <p role="alert" className="mt-2 text-sm text-bone">
                      {t(builderCopy.invalidDomainChoice, language)}
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectedId(card.id)}
                      className="min-h-11 rounded-lg border border-gold-dim px-4 py-2 text-sm font-semibold text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {t(builderCopy.inspectDomainCard, language)}
                    </button>
                    <button
                      type="button"
                      onClick={() => attempt(() => clearInitialDomainCard(record, slot))}
                      className="min-h-11 rounded-lg border border-edge px-4 py-2 text-sm text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {t(builderCopy.removeEquipmentChoice, language).replace(
                        "{item}",
                        card.content.name,
                      )}
                    </button>
                  </div>
                </>
              ) : definitionId ? (
                <>
                  <p role="alert" className="mt-2 text-sm text-bone">
                    {t(builderCopy.invalidDomainChoice, language)}
                  </p>
                  <button
                    type="button"
                    onClick={() => attempt(() => clearInitialDomainCard(record, slot))}
                    className="mt-3 min-h-11 rounded-lg border border-edge px-4 py-2 text-sm text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {t(builderCopy.clear, language)}
                  </button>
                </>
              ) : (
                <p className="mt-2 text-sm text-mist">{t(builderCopy.none, language)}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {domains ? (
        <section className="mt-7" aria-label={t(builderCopy.eligibleDomainCards, language)}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-bone">
              {t(builderCopy.eligibleDomainCards, language)}
            </h3>
            <div
              role="group"
              aria-label={t(builderCopy.domainFilter, language)}
              className="flex flex-wrap gap-2"
            >
              {(["all", ...domains] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={activeFilter === value}
                  onClick={() => setFilter(value)}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    activeFilter === value
                      ? "border-gold bg-gold/10 font-semibold text-gold"
                      : "border-edge text-mist hover:text-bone"
                  }`}
                >
                  {value === "all"
                    ? t(builderCopy.bothDomains, language)
                    : t(domainCopy[value], language)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            <ul className="grid gap-2">
              {visible.map((card) => {
                const savedSlot = slots.find(
                  (entry) => entry.definitionId === card.id,
                )?.slot;
                const selected = card.id === inspected?.id;
                return (
                  <li key={card.id}>
                    <button
                      type="button"
                      onClick={() => setInspectedId(card.id)}
                      aria-pressed={selected}
                      className={`flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                        selected
                          ? "border-gold bg-gold/10"
                          : "border-edge bg-field hover:border-gold-dim"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-bone">
                          {card.content.name}
                          <CardEnglishName card={card} />
                        </span>
                        <span className="block text-xs text-mist">
                          {domainCardMeta(card, language)}
                        </span>
                      </span>
                      {savedSlot != null ? (
                        <span className="rounded-full border border-emerald/50 px-2 py-0.5 text-xs font-semibold text-emerald">
                          {slotName(savedSlot)}
                        </span>
                      ) : extraDefinitions.has(card.id) ? (
                        // Choosing it makes it this slot's card and drops the mark.
                        <span
                          data-extra-tag
                          className="rounded-full border border-gold px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-gold"
                        >
                          Extra
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="min-w-0">
              {inspected ? (
                <div className="rounded-xl border border-edge bg-field p-4">
                  <p
                    className={`text-xs font-semibold uppercase tracking-wide ${
                      inspectedSavedSlot != null ? "text-emerald" : "text-gold"
                    }`}
                  >
                    {inspectedSavedSlot != null
                      ? `${t(builderCopy.savedEquipmentChoice, language)} — ${slotName(inspectedSavedSlot)}`
                      : t(builderCopy.unsavedPreview, language)}
                  </p>
                  <DomainCardDetails card={inspected} language={language} />
                  {!inspectedEligible ? (
                    <p role="alert" className="mt-3 text-sm text-bone">
                      {t(builderCopy.invalidDomainChoice, language)}
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {slots.map(({ slot, definitionId, card: saved }) => {
                        if (definitionId === inspected.id) return null;
                        const duplicate =
                          slots[slot === 0 ? 1 : 0].definitionId === inspected.id;
                        const action = saved
                          ? t(builderCopy.replaceEquipmentChoice, language)
                              .replace("{current}", saved.content.name)
                              .replace("{next}", inspected.content.name)
                          : t(builderCopy.saveEquipmentChoice, language).replace(
                              "{item}",
                              inspected.content.name,
                            );
                        return (
                          <div key={slot} className="min-w-0">
                            <button
                              type="button"
                              disabled={duplicate}
                              onClick={() =>
                                attempt(() =>
                                  selectInitialDomainCard(record, slot, inspected.id),
                                )
                              }
                              className="min-h-11 w-full rounded-lg border border-gold-dim px-4 py-2 text-sm font-semibold text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {slotName(slot)}: {action}
                            </button>
                            {duplicate ? (
                              <p className="mt-1 text-xs text-mist">
                                {t(builderCopy.duplicateDomainCard, language)}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <p className="rounded-xl border border-edge bg-field p-4 text-sm text-mist">
                  {t(builderCopy.inspectDomainCard, language)}
                </p>
              )}
            </div>
          </div>
        </section>
      ) : null}
      {assessment.nodes.some((node) =>
        node.id.startsWith("creation.domain-grant."),
      ) ? (
        <section className="mt-6">
          <h3 className="mb-3 font-display text-lg font-bold text-bone">
            {t(levelUpCopy.grantHeading, language)}
          </h3>
          <DomainGrantChoices
            scope="creation"
            language={language}
            record={record}
            assessment={assessment}
            commit={commit}
            report={report}
          />
        </section>
      ) : null}
    </>
  );
}
