import { ImageResponse } from "next/og";
import { AppIconArtwork } from "@/components/brand-mark";
import { APPLE_ICON } from "@/lib/brand-mark";

export const size = { width: APPLE_ICON.size, height: APPLE_ICON.size };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <AppIconArtwork size={APPLE_ICON.size} art={APPLE_ICON.art} />,
    size,
  );
}
