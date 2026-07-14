import { applyDomainCuration } from "../domain-curation/index.mjs";
import {
  constant,
  reference,
  sum,
  tierTable,
  loadoutCondition,
  modeCondition,
  toggleCondition,
  usage,
  manualFeature,
  manualAction,
  input,
  override,
} from "../dsl.mjs";
import "./ancestries-communities.mjs";
export { beastformFeatureConfig, beastformFeatureActions } from "./beastforms.mjs";
import "./classes.mjs";
import "./downtime.mjs";
export {
  SPECIALIZATION_FEATURE_AUDIT,
  MASTERY_FEATURE_AUDIT,
  assertSubclassTierAudit,
} from "./subclasses.mjs";
import { buildTouchedFeature } from "./touched.mjs";

applyDomainCuration(override, {
  constant,
  reference,
  sum,
  tierTable,
  loadoutCondition,
  modeCondition,
  toggleCondition,
  usage,
  manualFeature,
  manualAction,
  input,
  buildTouchedFeature,
});

