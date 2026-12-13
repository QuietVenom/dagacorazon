export const constant = (value) => ({ kind: "constant", value });
export const reference = (source, options = {}) => ({ kind: "reference", source, ...options });
export const triggerReference = (field) => reference("trigger", { field });
export const sum = (...terms) => ({ kind: "sum", terms });
export const tierTable = (one, two, three, four) => ({
  kind: "table",
  source: "tier",
  values: { "1": one, "2": two, "3": three, "4": four },
});
export const loadoutCondition = (domain) => ({
  kind: "loadoutDomainCount",
  domain,
  operator: "gte",
  value: 4,
});
export const cardModeChosenCondition = (definitionId, featureId, stateId, unset) => ({
  kind: "cardModeChosen",
  definitionId,
  featureId,
  stateId,
  unset,
});
export const cardModeCondition = (definitionId, featureId, stateId, value) => ({
  kind: "cardMode",
  definitionId,
  featureId,
  stateId,
  value,
});
export const modeCondition = (stateId, value) => ({ kind: "mode", stateId, value });
export const toggleCondition = (stateId, value = true) => ({ kind: "toggle", stateId, value });
export const usage = (id, label, refresh, consume = "manual") => ({
  id,
  kind: "usage",
  label,
  limit: constant(1),
  consume,
  refresh,
});

export const featureOverrides = new Map();
export const appliedOverrides = new Set();
export const override = (cardId, featureId, value) =>
  featureOverrides.set(`${cardId}#${featureId}`, value);

/**
 * Features that change the rest itself. Kept apart from `override` so a
 * feature can carry both its mechanics and this declaration.
 */
export const downtimeDeclarations = new Map();
export const appliedDowntimeDeclarations = new Set();
export const declareDowntime = (cardId, featureId, value) =>
  downtimeDeclarations.set(`${cardId}#${featureId}`, value);

export const manualFeature = (manualReason) => ({
  mechanicalCoverage: "manual",
  manualReason,
  states: [],
  mechanics: [],
  actions: [],
});
export const manualAction = (id, steps, options = {}) => ({
  id,
  trigger: { kind: "manual" },
  selections: [],
  steps,
  ...options,
});
export const input = (id, label, minimum, maximum, defaultValue = 1) => ({
  id,
  kind: "number",
  label,
  minimum,
  maximum,
  default: defaultValue,
});

export const resourceCostFeature = (resource, amount, actionId) => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id: `${resource}-cost`, kind: "resource", resource, operation: resource === "hope" ? "spend" : "mark", amount: constant(amount) }],
  actions: [manualAction(actionId, [{ mechanicId: `${resource}-cost`, role: "cost" }])],
});


