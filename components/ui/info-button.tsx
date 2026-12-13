import type { ButtonHTMLAttributes, Ref } from "react";

/**
 * The app's one information control: a small italic "i" in a gold ring. Its
 * press area is 32 px, and 44 px on a touch screen; the ring is the 22 px
 * glyph inside. `active` is its look while what it opens is showing, and
 * `solid` backs the ring when it sits over a frame's line.
 */
export function InfoButton({
  label,
  active = false,
  solid = false,
  className = "",
  ref,
  ...button
}: {
  /** What the control opens, for assistive technology and the tooltip. */
  label: string;
  active?: boolean;
  solid?: boolean;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children" | "type">) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      {...button}
      className={`group/info grid size-8 flex-none place-items-center rounded-full pointer-coarse:size-11 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${className}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-[22px] place-items-center rounded-full border font-serif text-[13px] font-bold italic leading-none ${
          solid ? "bg-card" : ""
        } ${
          active
            ? "border-gold bg-gold/15 text-gold-bright"
            : "border-gold-dim text-gold group-hover/info:border-gold group-hover/info:text-gold-bright"
        }`}
      >
        i
      </span>
    </button>
  );
}
