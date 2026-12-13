import {
  CARD_DOWNTIME_EFFECTS,
  CARD_DOWNTIME_MOVES,
  CARD_DOWNTIME_RESTS,
  MECHANICAL_COVERAGE,
} from "@/lib/card-types/primitives";
import {
  LOCAL_ID_PATTERN,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
import { validateFeatureStates } from "@/lib/card-validation/states";
import { validateFeaturePresentation } from "@/lib/card-validation/presentation";
import { validateFeatureMechanics } from "@/lib/card-validation/mechanics";
import {
  validateFeatureActions,
  validateMechanicReachability,
} from "@/lib/card-validation/actions";

export function validateFeature(
  value: unknown,
  path: string,
  cardFamily: unknown,
  issues: CardCatalogValidationIssue[],
): void {
  if (!isRecord(value)) {
    issues.push({ path, message: "Expected a feature definition." });
    return;
  }
  if (typeof value.id !== "string" || !LOCAL_ID_PATTERN.test(value.id)) {
    issues.push({ path: `${path}.id`, message: "Expected a canonical kebab-case feature ID." });
  }
  if (!isOneOf(value.mechanicalCoverage, MECHANICAL_COVERAGE)) {
    issues.push({ path: `${path}.mechanicalCoverage`, message: "Missing mechanical coverage classification." });
  }
  if (
    cardFamily === "class" &&
    value.mechanicalCoverage === "manual" &&
    (typeof value.manualReason !== "string" || !value.manualReason.trim())
  ) {
    issues.push({
      path: `${path}.manualReason`,
      message: "Manual Class features require an intentional rationale.",
    });
  }
  if (value.ancestryFeatureSwap !== undefined && value.ancestryFeatureSwap !== true) {
    issues.push({ path: `${path}.ancestryFeatureSwap`, message: "Expected true when declared." });
  }
  if (
    value.domainCardGrants !== undefined &&
    (cardFamily !== "subclass" ||
      !Number.isSafeInteger(value.domainCardGrants) ||
      Number(value.domainCardGrants) < 1 ||
      Number(value.domainCardGrants) > 3)
  ) {
    issues.push({
      path: `${path}.domainCardGrants`,
      message: "Domain Card grants are a count from 1 through 3 on Subclass features.",
    });
  }
  if (value.downtime !== undefined) {
    const downtime = value.downtime;
    const moveRequired =
      isRecord(downtime) &&
      (downtime.effect === "move-modifier" || downtime.effect === "restriction");
    if (
      !isRecord(downtime) ||
      !isOneOf(downtime.rest, CARD_DOWNTIME_RESTS) ||
      !isOneOf(downtime.effect, CARD_DOWNTIME_EFFECTS) ||
      (downtime.move !== undefined &&
        !isOneOf(downtime.move, CARD_DOWNTIME_MOVES)) ||
      // A change to one move names that move; the other effects name none.
      moveRequired !== (downtime.move !== undefined) ||
      (downtime.toggle !== undefined &&
        !(
          Array.isArray(value.states) &&
          value.states.some(
            (state) =>
              isRecord(state) &&
              state.kind === "toggle" &&
              state.id === downtime.toggle,
          )
        )) ||
      Object.keys(downtime).some(
        (key) =>
          key !== "rest" &&
          key !== "effect" &&
          key !== "move" &&
          key !== "toggle",
      )
    ) {
      issues.push({
        path: `${path}.downtime`,
        message:
          "A downtime declaration names a rest, an effect, a move only for a move-modifier or restriction, and optionally a toggle state of the same feature.",
      });
    }
  }
  if (
    !Array.isArray(value.states) ||
    !Array.isArray(value.mechanics) ||
    !Array.isArray(value.actions)
  ) {
    issues.push({
      path,
      message: "Feature states, mechanics, and actions must be arrays.",
    });
    return;
  }

  const { stateIds, stateKinds } = validateFeatureStates(
    value.states,
    path,
    issues,
  );
  validateFeaturePresentation(value, path, stateIds, issues);
  const mechanicsById = validateFeatureMechanics(
    value.mechanics,
    path,
    cardFamily,
    stateIds,
    issues,
  );
  const referencedMechanics = validateFeatureActions(
    value.actions,
    path,
    stateIds,
    stateKinds,
    mechanicsById,
    issues,
  );
  validateMechanicReachability(
    mechanicsById,
    referencedMechanics,
    path,
    issues,
  );
}

