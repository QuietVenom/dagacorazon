"use client";

import { DomainCardPreview } from "@/components/player-character-builder/domain-card-details";
import {
  cardDefinitionsOwnedElsewhere,
  DomainCardOptions,
  homebrewCardDefinitions,
} from "@/components/player-character-builder/domain-card-options";

import { useId, useState } from "react";
import { getCard, getCards } from "@/lib/card-catalog";
import { resourceLanguage, t } from "@/lib/i18n-core";
import {
  domainEligibleAtLevel,
  domainGrantRequirementId,
  domainGrantSources,
  multiclassDomainsAt,
  type DomainGrantSource,
} from "@/lib/player-character-acquisition";
import {
  clearDomainGrant,
  defaultDomainDestination,
  selectDomainGrant,
} from "@/lib/player-character-builder";
import {
  findDomainGrant,
  type DeclaredDomainGrant,
} from "@/lib/player-character-domain-grants";
import { builderCopy } from "@/components/player-character-builder/copy";
import {
  describeRuleError,
  levelUpCopy,
} from "@/components/player-character-builder/level-up-copy";
import {
  BuilderSelect,
  Field,
} from "@/components/player-character-builder/shell";
import type { BuilderSectionProps } from "@/components/player-character-builder/types";

type GrantProps = Pick<
  BuilderSectionProps,
  "language" | "record" | "assessment" | "commit" | "report"
>;

const statusCopy = {
  pending: levelUpCopy.grantPending,
  complete: levelUpCopy.grantComplete,
  invalid: levelUpCopy.grantInvalid,
} as const;

const statusTone = {
  pending: "border-gold-dim text-gold",
  complete: "border-emerald/60 text-emerald",
  invalid: "border-blood text-bone",
} as const;

/** One Domain Card a feature grants, edited beside its source feature. */
function DomainGrantChoice({
  language,
  record,
  assessment,
  commit,
  report,
  acquired,
  grant,
}: GrantProps & { acquired: DomainGrantSource; grant: DeclaredDomainGrant }) {
  const locale = resourceLanguage(language);
  const headingId = useId();
  const requirementId = domainGrantRequirementId(acquired.scope, grant);
  const requirement = assessment.nodes.find((node) => node.id === requirementId);
  const selectedInstanceId = findDomainGrant(record, grant)?.cardInstanceId;
  const selectedCard = record.cards.find((card) => card.id === selectedInstanceId);
  const [definitionId, setDefinitionId] = useState(
    selectedCard?.definitionId ?? "",
  );

  const source = getCard(acquired.source.definitionId, locale);
  const featureName =
    source?.content.features.find((feature) => feature.id === grant.featureId)
      ?.name ?? grant.featureId;
  const multiclassDomains = multiclassDomainsAt(
    record,
    acquired.level,
    (id) =>
      assessment.nodes.some(
        (node) => node.id === id && node.status === "complete",
      ),
  );
  const owned = cardDefinitionsOwnedElsewhere(record, selectedInstanceId);
  const domainCards = getCards(locale, { family: "domain" });
  // The same eligibility the command enforces: this Level's Domains. Cards the
  // character already owns another way are listed, marked, and not selectable,
  // as in the level-up pickers, so an empty list never goes unexplained.
  const eligible = domainCards.filter((card) =>
    domainEligibleAtLevel(record, card.id, acquired.level, multiclassDomains),
  );
  const key = {
    sourceCardInstanceId: acquired.source.id,
    featureId: grant.featureId,
    grantIndex: grant.grantIndex,
  };
  const attempt = (run: () => void) => {
    try {
      run();
    } catch (error) {
      const message = describeRuleError(error, language);
      // Unlisted rejections here are eligibility failures for this grant.
      report(
        error instanceof Error && message === error.message
          ? t(levelUpCopy.grantRejected, language)
          : message,
      );
    }
  };
  const status = requirement?.status ?? "pending";

  return (
    <section
      aria-labelledby={headingId}
      className="min-w-0 rounded-lg border border-edge bg-ink p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 id={headingId} className="font-display text-lg font-bold text-bone">
          {featureName}
          <span className="ml-2 text-sm font-normal text-mist">
            {source?.content.name}
          </span>
        </h4>
        <span
          className={`rounded-full border px-3 py-0.5 text-sm ${statusTone[status]}`}
        >
          {t(statusCopy[status], language)}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-mist">
        {t(levelUpCopy.grantHelp, language)}
      </p>
      {status === "invalid" ? (
        <p className="mt-2 rounded-lg border border-blood/60 bg-blood/10 p-3 text-sm text-bone">
          {t(levelUpCopy.grantInvalidHelp, language)}
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field label={`${featureName}: ${t(builderCopy.domainCard, language)}`}>
          <BuilderSelect
            value={definitionId}
            onChange={(event) => setDefinitionId(event.target.value)}
          >
            <option value="">{t(builderCopy.none, language)}</option>
            <DomainCardOptions
              cards={eligible}
              owned={owned}
              ownedLabel={t(levelUpCopy.cardAlreadyOwned, language)}
              homebrew={homebrewCardDefinitions(record)}
            />
          </BuilderSelect>
        </Field>
      </div>
      <DomainCardPreview definitionId={definitionId} language={language} />
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!definitionId}
          className="min-h-11 rounded-lg border border-gold bg-gold/10 px-4 font-semibold text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50"
          onClick={() =>
            attempt(() =>
              commit(
                selectDomainGrant(record, {
                  ...key,
                  definitionId,
                  destination: defaultDomainDestination(
                    record,
                    selectedInstanceId,
                  ),
                }),
              ),
            )
          }
        >
          {t(levelUpCopy.grantSelect, language)} {featureName}
        </button>
        {selectedInstanceId ? (
          <>
            <button
              type="button"
              className="min-h-11 rounded-lg border border-edge px-3 text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              onClick={() =>
                attempt(() => {
                  commit(clearDomainGrant(record, key));
                  setDefinitionId("");
                })
              }
            >
              {t(levelUpCopy.deselect, language)} {featureName}
            </button>
          </>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Feature-granted Domain Card choices acquired in `scope`, each labelled with
 * its source feature. Renders nothing when the scope has no valid grant source.
 */
export function DomainGrantChoices({
  scope,
  ...props
}: GrantProps & { scope: DomainGrantSource["scope"] }) {
  const sources = domainGrantSources(props.record).filter(
    (candidate) =>
      candidate.scope === scope &&
      // A grant counts only while its source is a valid acquisition.
      candidate.grants.some((grant) =>
        props.assessment.nodes.some(
          (node) => node.id === domainGrantRequirementId(scope, grant),
        ),
      ),
  );
  if (sources.length === 0) return null;
  return (
    <div className="grid gap-4">
      {sources.flatMap((acquired) =>
        acquired.grants.map((grant) => (
          <DomainGrantChoice
            key={`${acquired.source.id}:${grant.featureId}:${grant.grantIndex}:${
              findDomainGrant(props.record, grant)?.cardInstanceId ?? ""
            }`}
            {...props}
            acquired={acquired}
            grant={grant}
          />
        )),
      )}
    </div>
  );
}
