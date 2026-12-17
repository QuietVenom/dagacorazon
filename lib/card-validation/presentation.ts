import type { CardCatalogValidationIssue } from "@/lib/card-validation/primitives";
import { validateCondition } from "@/lib/card-validation/conditions";

export function validateFeaturePresentation(
  value: Record<string, unknown>,
  path: string,
  stateIds: ReadonlySet<string>,
  issues: CardCatalogValidationIssue[],
): void {
  if (value.activation !== undefined) {
    validateCondition(value.activation, `${path}.activation`, stateIds, issues);
  }
}

