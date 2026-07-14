import type { CreatorField } from "@/lib/creators";

export interface FacetedResource {
  data: Record<string, string>;
}

export function sortFacetValues(values: Iterable<string>): string[] {
  return [...new Set(values)].filter(Boolean).sort((left, right) => {
    const leftNumber = Number(left);
    const rightNumber = Number(right);
    return !Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)
      ? leftNumber - rightNumber
      : left.localeCompare(right);
  });
}

export function resourceMatchesTab(
  data: Record<string, string>,
  groupField: string,
  activeTabValues: string[],
): boolean {
  return (
    activeTabValues.length === 0 ||
    activeTabValues.includes(data[groupField] ?? "")
  );
}

export function visibleFacetFields(
  fields: CreatorField[],
  groupField: string,
  activeTabValues: string[],
): CreatorField[] {
  return fields.filter((field) => {
    if (!field.filterable) return false;
    if (groupField && field.key === groupField) return false;
    if (field.categories && field.categories.length > 0) {
      return (
        activeTabValues.length === 0 ||
        field.categories.some((category) =>
          activeTabValues.includes(category),
        )
      );
    }
    return true;
  });
}

export function buildFacetOptions<T extends FacetedResource>(
  resources: T[],
  fields: CreatorField[],
): Record<string, string[]> {
  const options: Record<string, string[]> = {};
  for (const field of fields) {
    options[field.key] = sortFacetValues(
      resources.map((resource) => resource.data[field.key]),
    );
  }
  return options;
}

export function filterResourcesByFacets<T extends FacetedResource>(
  resources: T[],
  fields: CreatorField[],
  facets: Record<string, string>,
): T[] {
  return resources.filter((resource) =>
    fields.every(
      (field) =>
        !facets[field.key] ||
        resource.data[field.key] === facets[field.key],
    ),
  );
}
