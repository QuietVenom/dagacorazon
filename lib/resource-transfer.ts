/**
 * Stable public facade for Workshop resource transfer.
 *
 * Internal modules own individual codecs, templates, Canvas inspection,
 * backups, and detection. Consumers should continue importing from this file.
 */
export {
  BACKUP_FORMAT,
  BREW_FORMAT,
  BREW_TYPES,
  BREW_VERSION,
  CANVAS_FORMAT,
  brewName,
  sanitizeBrew,
  sanitizeBrewPayload,
  type BackupExport,
  type BrewPayload,
  type DetectedResource,
} from "@/lib/resource-transfer/contracts";
export {
  resourceCodecs,
  serializeBrew,
} from "@/lib/resource-transfer/codecs";
export { emptyBrewTemplate } from "@/lib/resource-transfer/templates";
export {
  countMissingCanvasImages,
  extractCanvasBrews,
} from "@/lib/resource-transfer/canvas-resources";
export { buildBackup } from "@/lib/resource-transfer/backups";
export { detectResource } from "@/lib/resource-transfer/detection";
