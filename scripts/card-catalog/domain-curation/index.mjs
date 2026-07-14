import { manifest as arcana } from "./arcana.mjs";
import { manifest as blade } from "./blade.mjs";
import { manifest as bone } from "./bone.mjs";
import { manifest as codex } from "./codex.mjs";
import { manifest as grace } from "./grace.mjs";
import { manifest as midnight } from "./midnight.mjs";
import { manifest as sage } from "./sage.mjs";
import { manifest as splendor } from "./splendor.mjs";
import { manifest as valor } from "./valor.mjs";

const rawManifests = [arcana, blade, bone, codex, grace, midnight, sage, splendor, valor];

export const DOMAIN_CURATION_MANIFESTS = rawManifests.map((manifest) => {
  const cardId = `domain.${manifest.key}.${manifest.key}-touched`;
  return {
    ...manifest,
    entries: [
      ...manifest.entries,
      {
        cardId,
        featureId: "main",
        build: ({ buildTouchedFeature }) => buildTouchedFeature(manifest),
      },
    ],
  };
});

// Domain increments add their key only after their manifest exactly covers the SRD.
export const AUDITED_DOMAIN_KEYS = new Set([
  "arcana",
  "blade",
  "bone",
  "codex",
  "grace",
  "midnight",
  "sage",
  "splendor",
  "valor",
]);

export function applyDomainCardPolicies(groups) {
  for (const manifest of DOMAIN_CURATION_MANIFESTS) {
    for (const policy of manifest.cardPolicies ?? []) {
      const definition = groups
        .find((group) => group.key === `domain-${manifest.key}`)
        ?.definitions.find((card) => card.id === policy.cardId);
      if (!definition) throw new Error(`Domain policy references unknown card ${policy.cardId}`);
      definition.loadoutPolicy = { ...definition.loadoutPolicy, ...policy.loadoutPolicy };
    }
  }
}

export function applyDomainCuration(override, helpers) {
  for (const manifest of DOMAIN_CURATION_MANIFESTS) {
    for (const entry of manifest.entries) {
      override(entry.cardId, entry.featureId, entry.build(helpers));
    }
  }
}

export function assertDomainCuration(groups) {
  const parsed = new Map();
  const parsedFeatures = new Map();
  for (const group of groups.filter((candidate) => candidate.key.startsWith("domain-"))) {
    const key = group.key.slice("domain-".length);
    const features = group.definitions.flatMap((card) => card.features.map((feature) => [`${card.id}#${feature.id}`, feature]));
    parsed.set(key, new Set(features.map(([id]) => id)));
    parsedFeatures.set(key, new Map(features));
  }
  for (const manifest of DOMAIN_CURATION_MANIFESTS) {
    const actual = parsed.get(manifest.key);
    if (!actual) throw new Error(`Missing parsed Domain catalog for ${manifest.key}`);
    const reviewed = new Set(manifest.entries.map((entry) => `${entry.cardId}#${entry.featureId}`));
    for (const key of reviewed) if (!actual.has(key)) throw new Error(`Domain manifest references unknown feature ${key}`);
    if (!AUDITED_DOMAIN_KEYS.has(manifest.key)) continue;
    const missing = [...actual].filter((key) => !reviewed.has(key));
    const extra = [...reviewed].filter((key) => !actual.has(key));
    if (missing.length || extra.length) throw new Error(`Audited Domain ${manifest.key} manifest mismatch: ${[...missing, ...extra].join(", ")}`);
    for (const [featureKey, feature] of parsedFeatures.get(manifest.key)) {
      if (feature.mechanicalCoverage === "manual" && !feature.manualReason?.trim()) {
        throw new Error(`Audited Domain manual feature without rationale: ${featureKey}`);
      }
    }
  }
}
