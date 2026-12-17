/**
 * The Dagacorazón mark: one geometry for the navigation logo, the browser
 * icon, the Apple icon, and the installed app's icons. No file draws the
 * dagger from its own numbers.
 */

/** The brand colours an icon is painted with, as `app/globals.css` names them. */
export const BRAND_COLORS = { abyss: "#0a0a13", gold: "#d4a843" } as const;

/**
 * Constructed on a 100x100 canvas from one unit
 * (the stroke weight, 4) and one axis of symmetry:
 *
 * - Height 88 (y 6 to 94). The heart ring sits at the golden section of that
 *   height, so hilt : blade = 1 : 1.618.
 * - Circles in a 1 : 2 ratio: pommel radius 1 unit, heart ring radius 2 units.
 * - Blade: the two tangents to the heart ring, meeting in a mitred point that
 *   ends exactly at y 94. Ring plus tangents also read as a map pin.
 * - Guard: each wing leaves the ring radially and is the single circular arc
 *   that reaches its tip, 7 units from the axis.
 *
 * No stroke crosses another: every line starts or ends on the ring.
 */
export const MARK = {
  axis: 50,
  pommel: { y: 10, r: 4 },
  heart: { y: 40, r: 8 },
  tipY: 94,
  wing: { attachDegrees: 22, reach: 28, y: 42 },
} as const;

const round = (value: number) => Number(value.toFixed(2));

export function markGeometry(weight: number) {
  const { axis, heart, tipY, wing } = MARK;
  // The mitred point extends (weight / 2) / sin(a) past the path's vertex,
  // with sin(a) = r / (vertexY - heart.y). Solving for a point ending at tipY:
  const k = weight / 2 / heart.r;
  const vertexY = (tipY + heart.y * k) / (1 + k);
  const a = Math.asin(heart.r / (vertexY - heart.y));
  const tangentX = heart.r * Math.cos(a);
  const tangentY = heart.y + heart.r * Math.sin(a);

  // Wing: arc from P on the ring, leaving along the radius, to the tip T.
  const theta = (wing.attachDegrees * Math.PI) / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const px = heart.r * cos;
  const py = heart.y - heart.r * sin;
  const vx = wing.reach - px;
  const vy = wing.y - py;
  const radius = round((vx * vx + vy * vy) / (2 * (vx * sin + vy * cos)));
  const wingPath = (side: 1 | -1) =>
    `M${round(axis + side * px)} ${round(py)} A${radius} ${radius} 0 0 ${
      side === 1 ? 1 : 0
    } ${axis + side * wing.reach} ${wing.y}`;

  return {
    blade: `M${round(axis - tangentX)} ${round(tangentY)} L${axis} ${round(
      vertexY,
    )} L${round(axis + tangentX)} ${round(tangentY)}`,
    leftWing: wingPath(-1),
    rightWing: wingPath(1),
  };
}

/** The side of the canvas the mark is constructed on. */
export const MARK_CANVAS = 100;

/**
 * How an app icon is drawn around the mark.
 * - `framed`: a rounded tile with a gold frame, for a browser tab.
 * - `plain`: a full square the system cuts to its own shape.
 * - `maskable`: a full square whose mark stays inside the safe zone, the
 *   central circle of 80 percent every launcher shape keeps.
 */
export type AppIconArt = "framed" | "plain" | "maskable";

/** How much of the canvas the mark takes, and its stroke, for each art. */
export const APP_ICON_ART: Record<AppIconArt, { scale: number; weight: number }> = {
  framed: { scale: 0.86, weight: 7 },
  plain: { scale: 0.8, weight: 5 },
  maskable: { scale: 0.7, weight: 5 },
};

/** Every icon the app publishes besides the Apple one; `id` is its URL segment. */
export const APP_ICONS = [
  { id: "tab", size: 32, art: "framed" },
  { id: "192", size: 192, art: "plain" },
  { id: "512", size: 512, art: "plain" },
  { id: "maskable", size: 512, art: "maskable" },
] as const satisfies readonly { id: string; size: number; art: AppIconArt }[];

export const APPLE_ICON = { size: 180, art: "plain" } as const;

/** The address Next.js serves a generated icon at. */
export const appIconPath = (id: (typeof APP_ICONS)[number]["id"]) => `/icon/${id}`;

/**
 * The farthest the drawn mark reaches from the centre of the canvas, as a
 * fraction of the canvas side: what the safe zone of a maskable icon limits.
 */
export function markReach(art: AppIconArt): number {
  const { scale, weight } = APP_ICON_ART[art];
  const centre = MARK_CANVAS / 2;
  const corners = [
    [MARK.wing.reach, MARK.wing.y - centre],
    [0, MARK.tipY - centre],
    [MARK.pommel.r, MARK.pommel.y - MARK.pommel.r - centre],
  ];
  const farthest = Math.max(...corners.map(([x, y]) => Math.hypot(x, y)));
  return ((farthest + weight / 2) * scale) / MARK_CANVAS;
}

/**
 * The address a browser asks for when a page names no icon. Next.js cannot
 * generate a file there, so `next.config.ts` answers it with the tab icon.
 */
export const FAVICON_PATH = "/favicon.ico";
