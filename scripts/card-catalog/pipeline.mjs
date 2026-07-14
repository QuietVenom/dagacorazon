import { DOMAIN_FILES } from "./constants.mjs";
import {
  ANCESTRY_FEATURE_AUDIT,
  COMMUNITY_FEATURE_AUDIT,
  assertClassFeatureAudit,
  assertFamilyFeatureAudit,
} from "./audits.mjs";
import {
  SPECIALIZATION_FEATURE_AUDIT,
  MASTERY_FEATURE_AUDIT,
  assertSubclassTierAudit,
} from "./curation/index.mjs";
import {
  appliedDowntimeDeclarations,
  appliedOverrides,
  downtimeDeclarations,
  featureOverrides,
} from "./dsl.mjs";
import {
  assertDomainCuration,
} from "./domain-curation/index.mjs";
import {
  parseAncestries,
  parseBeastforms,
  parseClasses,
  parseCommunities,
  parseDomain,
} from "./parsers.mjs";
import { applyCatalogPolicies } from "./policies.mjs";

export async function buildCatalog(readSource) {
  const groups = [
    await parseAncestries(readSource),
    await parseCommunities(readSource),
    ...(await parseClasses(readSource)),
  ];
  for (const domain of DOMAIN_FILES) {
    groups.push(await parseDomain(domain, readSource));
  }
  return groups;
}

export function auditCatalog(groups) {
  applyCatalogPolicies(groups);
  assertFamilyFeatureAudit(
    groups,
    "ancestries",
    ANCESTRY_FEATURE_AUDIT,
    "Ancestry",
  );
  assertFamilyFeatureAudit(
    groups,
    "communities",
    COMMUNITY_FEATURE_AUDIT,
    "Community",
  );
  assertClassFeatureAudit(groups);
  assertSubclassTierAudit(
    groups,
    "specialization",
    SPECIALIZATION_FEATURE_AUDIT,
  );
  assertSubclassTierAudit(groups, "mastery", MASTERY_FEATURE_AUDIT);
  assertDomainCuration(groups);

  const unusedOverrides = [...featureOverrides.keys()].filter(
    (key) => !appliedOverrides.has(key),
  );
  if (unusedOverrides.length > 0) {
    throw new Error(
      `Card mechanic overrides did not match generated features: ${unusedOverrides.join(", ")}`,
    );
  }

  const unusedDowntime = [...downtimeDeclarations.keys()].filter(
    (key) => !appliedDowntimeDeclarations.has(key),
  );
  if (unusedDowntime.length > 0) {
    throw new Error(
      `Downtime declarations did not match generated features: ${unusedDowntime.join(", ")}`,
    );
  }

  const definitionCount = groups.reduce(
    (total, group) => total + group.definitions.length,
    0,
  );
  if (definitionCount !== 279) {
    throw new Error(
      `Expected 279 card definitions, generated ${definitionCount}.`,
    );
  }
  return definitionCount;
}

export async function createCatalog(readSource) {
  const groups = await buildCatalog(readSource);
  const definitionCount = auditCatalog(groups);
  const beastforms = await parseBeastforms(readSource);
  return { groups, beastforms, definitionCount };
}
