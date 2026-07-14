export function serializeDocument(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}
