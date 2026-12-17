import {
  APP_ICON_ART,
  BRAND_COLORS,
  MARK,
  MARK_CANVAS,
  markGeometry,
  type AppIconArt,
} from "@/lib/brand-mark";

export const MARK_VIEW_BOX = `0 0 ${MARK_CANVAS} ${MARK_CANVAS}`;

/**
 * The dagger mark as SVG shapes, for an `<svg>` whose view box is
 * `MARK_VIEW_BOX`. No hook and no browser call: the navigation logo and the
 * generated icons draw it alike.
 */
export function BrandMark({
  weight,
  color = "currentColor",
}: {
  weight: number;
  color?: string;
}) {
  const { axis, pommel, heart } = MARK;
  const geometry = markGeometry(weight);
  return (
    <g
      fill="none"
      stroke={color}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx={axis} cy={pommel.y} r={pommel.r} fill={color} stroke="none" />
      <line x1={axis} y1={pommel.y} x2={axis} y2={heart.y - heart.r} />
      <circle cx={axis} cy={heart.y} r={heart.r} />
      <path d={geometry.leftWing} />
      <path d={geometry.rightWing} />
      <path d={geometry.blade} strokeLinejoin="miter" strokeMiterlimit={12} />
    </g>
  );
}

const FRAME = { radius: 20, inset: 2.4, weight: 4.8 };

/** An app icon: the mark in gold on the app's dark page, drawn as its art asks. */
export function AppIconArtwork({ size, art }: { size: number; art: AppIconArt }) {
  const { scale, weight } = APP_ICON_ART[art];
  const offset = (MARK_CANVAS * (1 - scale)) / 2;
  const framed = art === "framed";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={MARK_VIEW_BOX}
    >
      <rect
        width={MARK_CANVAS}
        height={MARK_CANVAS}
        rx={framed ? FRAME.radius : 0}
        fill={BRAND_COLORS.abyss}
      />
      {framed ? (
        <rect
          x={FRAME.inset}
          y={FRAME.inset}
          width={MARK_CANVAS - FRAME.inset * 2}
          height={MARK_CANVAS - FRAME.inset * 2}
          rx={FRAME.radius - FRAME.inset}
          fill="none"
          stroke={BRAND_COLORS.gold}
          strokeWidth={FRAME.weight}
        />
      ) : null}
      <g transform={`translate(${offset} ${offset}) scale(${scale})`}>
        {/* Called, not mounted: the image generator of `next/og` writes an
            SVG's children as they are and does not run a component. */}
        {BrandMark({ weight, color: BRAND_COLORS.gold })}
      </g>
    </svg>
  );
}
