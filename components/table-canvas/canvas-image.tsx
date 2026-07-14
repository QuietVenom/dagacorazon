"use client";

import {
  useEffect,
  useState,
  type ImgHTMLAttributes,
} from "react";
import { readCanvasImage } from "@/lib/canvas-image-storage";

export function useCanvasImage(
  imageId?: string,
  legacyImage?: string,
): string | undefined {
  const [storedSource, setStoredSource] = useState<{
    imageId: string;
    source: string;
  } | null>(null);

  useEffect(() => {
    if (!imageId) return;

    let objectUrl: string | undefined;
    let cancelled = false;

    void readCanvasImage(imageId)
      .then((image) => {
        if (!image || cancelled) return;
        objectUrl = URL.createObjectURL(image);
        setStoredSource({ imageId, source: objectUrl });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId]);

  if (!imageId) return legacyImage;
  return storedSource?.imageId === imageId
    ? storedSource.source
    : undefined;
}

export function CanvasImage({
  imageId,
  legacyImage,
  alt,
  ...props
}: {
  imageId?: string;
  legacyImage?: string;
  alt: string;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "alt" | "src">) {
  const source = useCanvasImage(imageId, legacyImage);
  if (!source) return null;
  // Blob and data URLs are browser-local and cannot use Next.js optimization.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} src={source} alt={alt} />;
}
