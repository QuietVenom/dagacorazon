import {
  applyDomainCardPolicies,
} from "./domain-curation/index.mjs";
import {
  appliedDowntimeDeclarations,
  appliedOverrides,
  downtimeDeclarations,
  featureOverrides,
} from "./dsl.mjs";

import { applySpellcastRollKinds } from "./roll-kinds.mjs";

export function applyFeatureOverrides(groups) {
  for (const group of groups) {
    for (const card of group.definitions) {
      card.features = card.features.map((feature) => {
        const key = `${card.id}#${feature.id}`;
        const configured = featureOverrides.get(key);
        if (!configured) return feature;
        appliedOverrides.add(key);
        return { ...feature, ...configured };
      });
    }
  }
}

export function applyDowntimeDeclarations(groups) {
  for (const group of groups) {
    for (const card of group.definitions) {
      card.features = card.features.map((feature) => {
        const key = `${card.id}#${feature.id}`;
        const downtime = downtimeDeclarations.get(key);
        if (!downtime) return feature;
        appliedDowntimeDeclarations.add(key);
        return { ...feature, downtime };
      });
    }
  }
}

export function applyCatalogPolicies(groups) {
  applyFeatureOverrides(groups);
  applyDomainCardPolicies(groups);
  // Last, so the declaration survives any override or policy of the feature.
  applyDowntimeDeclarations(groups);
  applySpellcastRollKinds(groups);
  return groups;
}
