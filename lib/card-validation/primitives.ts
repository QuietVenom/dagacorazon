export interface CardCatalogValidationIssue {
  path: string;
  message: string;
}

export const TRAIT_KEYS = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
] as const;

export const ID_PATTERN =
  /^(ancestry|community|transformation|class|subclass|domain)\.[a-z0-9.-]+$/;
export const LOCAL_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isRecord = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isOneOf = <T extends readonly unknown[]>(
  value: unknown,
  values: T,
): value is T[number] => values.includes(value as T[number]);

export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function rejectFields(
  record: Record<string, unknown>,
  fields: readonly string[],
  path: string,
  issues: CardCatalogValidationIssue[],
): void {
  for (const field of fields) {
    if (record[field] !== undefined) {
      issues.push({
        path: `${path}.${field}`,
        message: `Field is not valid for ${String(record.family)} cards.`,
      });
    }
  }
}
