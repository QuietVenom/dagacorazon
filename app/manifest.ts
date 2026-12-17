import type { MetadataRoute } from "next";
import { APP_ICONS, BRAND_COLORS, appIconPath } from "@/lib/brand-mark";

/**
 * What a phone needs to install the app. One static document: it cannot
 * follow the language switch, so its description is in Spanish.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dagacorazón",
    short_name: "Dagacorazón",
    description:
      "Hojas de personaje, taller de homebrew y mesa de juego para Daggerheart.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: BRAND_COLORS.abyss,
    theme_color: BRAND_COLORS.abyss,
    icons: APP_ICONS.filter(({ art }) => art !== "framed").map(
      ({ id, size, art }) => ({
        src: appIconPath(id),
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: art === "maskable" ? "maskable" : "any",
      }),
    ),
  };
}
