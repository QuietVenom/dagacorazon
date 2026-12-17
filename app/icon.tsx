import { ImageResponse } from "next/og";
import { AppIconArtwork } from "@/components/brand-mark";
import { APP_ICONS } from "@/lib/brand-mark";

export function generateImageMetadata() {
  return APP_ICONS.map(({ id, size }) => ({
    id,
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const iconId = String(await id);
  const icon = APP_ICONS.find((entry) => entry.id === iconId) ?? APP_ICONS[0];
  return new ImageResponse(<AppIconArtwork size={icon.size} art={icon.art} />, {
    width: icon.size,
    height: icon.size,
  });
}
