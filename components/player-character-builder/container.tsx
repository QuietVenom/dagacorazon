"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCharacterRepository } from "@/lib/character-storage";
import { DamagedCharacterScreen } from "@/components/character-lobby/damaged-character-screen";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { t, type Language } from "@/lib/i18n-core";
import { resolvePlayerCharacterStatsWithCards } from "@/lib/card-runtime";
import { resourceLanguage } from "@/lib/i18n-core";
import {
  assessPlayerCharacter,
  projectPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  BuilderIdentitySummary,
  BuilderStatsSummary,
} from "@/components/player-character-builder/summary";
import { useClientMounted } from "@/lib/use-client-mounted";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  DomainsSection,
  EquipmentSection,
  ExperiencesSection,
} from "@/components/player-character-builder/equipment-experience-domain-sections";
import {
  HeritageSection,
} from "@/components/player-character-builder/heritage-traits-sections";
import { TraitsSection } from "@/components/player-character-builder/traits-section";
import {
  ClassSection,
  GettingStartedSection,
} from "@/components/player-character-builder/identity-class-sections";
import { BuilderShell } from "@/components/player-character-builder/shell";
import { CompanionSection } from "@/components/player-character-builder/companion-section";
import { hasBeastboundCompanion } from "@/lib/player-character-builder/companion";
import { LevelUpSection } from "@/components/player-character-builder/level-up-section";
import {
  BackgroundSection,
  ConnectionsSection,
} from "@/components/player-character-builder/narrative-sections";
import type {
  BuilderSectionId,
  BuilderSectionProps,
} from "@/components/player-character-builder/types";

const sectionIds = new Set<BuilderSectionId>([
  "start",
  "class",
  "heritage",
  "traits",
  "equipment",
  "background",
  "experiences",
  "domains",
  "companion",
  "connections",
  "level-up",
]);

function sectionFromQuery(value: string | null): BuilderSectionId {
  return value && sectionIds.has(value as BuilderSectionId)
    ? (value as BuilderSectionId)
    : "start";
}

function BuilderSection({
  section,
  ...props
}: BuilderSectionProps & { section: BuilderSectionId }) {
  switch (section) {
    case "class":
      return <ClassSection {...props} />;
    case "heritage":
      return <HeritageSection {...props} />;
    case "traits":
      return <TraitsSection {...props} />;
    case "equipment":
      return <EquipmentSection {...props} />;
    case "background":
      return <BackgroundSection {...props} />;
    case "experiences":
      return <ExperiencesSection {...props} />;
    case "domains":
      return <DomainsSection {...props} />;
    case "companion":
      return <CompanionSection {...props} />;
    case "connections":
      return <ConnectionsSection {...props} />;
    case "level-up":
      return <LevelUpSection key={props.selectedLevel} {...props} />;
    default:
      return <GettingStartedSection {...props} />;
  }
}

export function PlayerCharacterBuilderContainer({
  language,
  characterId,
  referenceRecord,
}: {
  language: Language;
  characterId: string;
  referenceRecord?: PlayerCharacterRecord;
}) {
  const searchParams = useSearchParams();
  const repository = useCharacterRepository();
  const mounted = useClientMounted();
  const [message, setMessage] = useState(t(builderCopy.saved, language));

  const record =
    repository.getById(characterId) ??
    (repository.empty && referenceRecord?.id === characterId
      ? referenceRecord
      : undefined);
  const assessment = useMemo(
    () =>
      record
        ? assessPlayerCharacter(record, { equipment: equipmentDefinitions })
        : undefined,
    [record],
  );
  // Same projection and stat resolution as the Sheet, so both always agree.
  const overview = useMemo(() => {
    if (!record) return undefined;
    try {
      const { character } = projectPlayerCharacterRecord(
        record,
        resourceLanguage(language),
        { equipment: equipmentDefinitions },
      );
      return {
        character,
        stats: resolvePlayerCharacterStatsWithCards(character, record.cards),
      };
    } catch {
      // The overview is an aid: a record the Sheet cannot project must still
      // be editable here, so the Builder renders without it.
      return undefined;
    }
  }, [language, record]);
  const requestedSection = sectionFromQuery(searchParams.get("section"));
  const ineligibleCompanion = requestedSection === "companion" && record !== undefined && !hasBeastboundCompanion(record);
  const activeSection = ineligibleCompanion ? "class" : requestedSection;
  const requestedLevel = Number(searchParams.get("level"));
  const currentLevel = record?.level ?? 1;
  const selectedLevel =
    Number.isSafeInteger(requestedLevel) &&
    requestedLevel >= 2 &&
    requestedLevel <= currentLevel
      ? requestedLevel
      : Math.max(2, currentLevel);

  if (repository.error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section
          role="alert"
          className="rounded-card border border-blood bg-card p-6"
        >
          <h1 className="font-display text-2xl font-bold text-bone">
            {t(builderCopy.recovery, language)}
          </h1>
          <code className="mt-4 block wrap-break-word text-sm text-mist">
            {repository.error.message}
          </code>
        </section>
      </main>
    );
  }

  if (!mounted) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 text-mist"
      >
        …
      </main>
    );
  }

  const damaged = repository.getDamagedById(characterId);
  if (damaged) return <DamagedCharacterScreen damaged={damaged} language={language} />;

  if (!record || !assessment) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section role="alert" className="rounded-card border border-edge bg-card p-6">
          <h1 className="font-display text-2xl font-bold text-bone">
            {t(builderCopy.missing, language)}
          </h1>
        </section>
      </main>
    );
  }

  const commit = (next: PlayerCharacterRecord) => {
    try {
      setMessage(t(builderCopy.saving, language));
      repository.save(next);
      setMessage(t(builderCopy.saved, language));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  };
  const props: BuilderSectionProps = {
    language,
    record,
    assessment,
    commit,
    report: setMessage,
    selectedLevel,
  };

  return (
    <BuilderShell
      language={language}
      record={record}
      assessment={assessment}
      activeSection={activeSection}
      saveMessage={message}
      identity={
        overview ? (
          <BuilderIdentitySummary
            language={language}
            character={overview.character}
            stats={overview.stats}
          />
        ) : null
      }
      summary={
        overview ? (
          <BuilderStatsSummary language={language} stats={overview.stats} />
        ) : null
      }
    >
      {ineligibleCompanion ? (
        <p role="status" className="mb-4 rounded-lg border border-gold-dim bg-gold/10 p-3 text-sm text-bone">
          {t(builderCopy.companionUnavailable, language)}
        </p>
      ) : null}
      <BuilderSection section={activeSection} {...props} />
    </BuilderShell>
  );
}
