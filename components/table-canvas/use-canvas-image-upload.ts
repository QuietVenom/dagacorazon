"use client";

import { useCallback, useState } from "react";
import {
  deleteCanvasImage,
  requestPersistentCanvasStorage,
  saveCanvasImage,
} from "@/lib/canvas-image-storage";
import { createId } from "@/lib/id";
import type { CanvasElement } from "@/lib/types";

type AddElement = (partial: Omit<CanvasElement, "id" | "x" | "y">) => void;

export function useCanvasImageUpload(addElement: AddElement) {
  const [imageStorageError, setImageStorageError] = useState(false);

  const storeImage = useCallback(
    async (file: File, kind: "pc-token" | "image") => {
      const imageId = createId();
      setImageStorageError(false);

      try {
        requestPersistentCanvasStorage();
        await saveCanvasImage(imageId, file);
        addElement({
          kind,
          name: file.name.replace(/\.\w+$/, ""),
          imageId,
        });
        return true;
      } catch {
        await deleteCanvasImage(imageId).catch(() => undefined);
        setImageStorageError(true);
        return false;
      }
    },
    [addElement],
  );

  const chooseImage = useCallback(
    (kind: "pc-token" | "image") => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (file) await storeImage(file, kind);
      };
      input.click();
    },
    [storeImage],
  );

  return {
    chooseImage,
    imageStorageError,
    storeImage,
  };
}
