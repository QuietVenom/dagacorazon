import {
  LOCAL_ID_PATTERN,
  TRAIT_KEYS,
  isOneOf,
  isRecord,
  type CardCatalogValidationIssue,
} from "@/lib/card-validation/primitives";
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

  if (value.attackProfiles !== undefined) {
    if (!Array.isArray(value.attackProfiles)) {
      issues.push({ path: `${path}.attackProfiles`, message: "Feature attack profiles must be an array." });
    } else {
      const profileIds = new Set<string>();
      value.attackProfiles.forEach((profile, index) => {
        const profilePath = `${path}.attackProfiles[${index}]`;
        if (!isRecord(profile)) {
          issues.push({ path: profilePath, message: "Expected a declarative feature attack profile." });
          return;
        }
        if (typeof profile.id !== "string" || !LOCAL_ID_PATTERN.test(profile.id) || profileIds.has(profile.id)) {
          issues.push({ path: `${profilePath}.id`, message: "Expected a unique canonical attack profile ID." });
        } else profileIds.add(profile.id);
        if (typeof profile.label !== "string" || !profile.label.trim()) issues.push({ path: `${profilePath}.label`, message: "Attack profile label is required." });
        if (!isOneOf(profile.range, ["Melee", "Very Close", "Close", "Far", "Very Far"] as const)) issues.push({ path: `${profilePath}.range`, message: "Unknown attack range." });
        if (profile.trait !== "spellcast" && profile.trait !== "choice" && !isOneOf(profile.trait, TRAIT_KEYS)) issues.push({ path: `${profilePath}.trait`, message: "Expected a canonical attack trait, choice, or spellcast." });
        if (!isRecord(profile.damage) || !isOneOf(profile.damage.kind, ["fixed", "equippedMeleeWeapon"] as const)) {
          issues.push({ path: `${profilePath}.damage`, message: "Invalid attack damage source." });
        } else {
          if (!isOneOf(profile.damage.damageType, ["Physical", "Magical"] as const)) issues.push({ path: `${profilePath}.damage.damageType`, message: "Unknown attack damage type." });
          if (profile.damage.kind === "fixed" && (typeof profile.damage.expression !== "string" || !profile.damage.expression.trim())) issues.push({ path: `${profilePath}.damage.expression`, message: "Fixed attack damage expression is required." });
        }
      });
    }
  }
}

