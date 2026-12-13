import { NO_CREATOR } from "@/lib/creator";
import {
  CANVAS_KEY,
  canvasSessionKey,
  type CanvasSessionState,
  type LegacyCanvasElement,
} from "@/lib/canvas-storage";
import type { CanvasElement } from "@/lib/types";

interface LegacyInitializationOptions {
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  id: string;
  now: string;
  setSessionState: (state: CanvasSessionState) => void;
}

export function initializeLegacyCanvas({
  storage,
  id,
  now,
  setSessionState,
}: LegacyInitializationOptions): void {
  const key = canvasSessionKey(id);
  const legacy = storage.getItem(CANVAS_KEY);

  try {
    if (legacy !== null) storage.removeItem(CANVAS_KEY);
    storage.setItem(key, legacy ?? "[]");
    setSessionState({
      activeSessionId: id,
      sessions: [
        {
          id,
          name: "Sesión principal",
          createdAt: now,
          updatedAt: now,
          creator: NO_CREATOR,
        },
      ],
    });
  } catch (error) {
    storage.removeItem(key);
    if (legacy !== null) storage.setItem(CANVAS_KEY, legacy);
    throw error;
  }
}

interface InlineImageMigrationDependencies {
  createId: () => string;
  dataUrlToBlob: (source: string) => Promise<Blob>;
  saveImage: (id: string, image: Blob) => Promise<void>;
  deleteImage: (id: string) => Promise<void>;
  commit: (
    update: (elements: LegacyCanvasElement[]) => LegacyCanvasElement[],
  ) => void;
}

export async function migrateInlineCanvasImages(
  elements: LegacyCanvasElement[],
  dependencies: InlineImageMigrationDependencies,
): Promise<number> {
  const legacyImages = elements.filter(
    (element) => element.image?.startsWith("data:") && !element.imageId,
  );
  if (legacyImages.length === 0) return 0;

  const results = await Promise.allSettled(
    legacyImages.map(async (element) => {
      const imageId = dependencies.createId();
      await dependencies.saveImage(
        imageId,
        await dependencies.dataUrlToBlob(element.image!),
      );
      return [element.id, imageId] as const;
    }),
  );
  const migrations = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  if (migrations.length === 0) return 0;

  const imageIds = new Map<string, string>(migrations);
  try {
    dependencies.commit((previous) =>
      previous.map((element) => {
        const imageId = imageIds.get(element.id);
        if (!imageId) return element;
        const migrated: CanvasElement = {
          ...(element as CanvasElement),
          kind: element.kind === "map" ? "image" : element.kind,
          imageId,
        };
        delete migrated.image;
        return migrated;
      }),
    );
  } catch (error) {
    await Promise.allSettled(
      migrations.map(([, imageId]) => dependencies.deleteImage(imageId)),
    );
    throw error;
  }
  return migrations.length;
}
