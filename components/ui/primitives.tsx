import type { ElementType, ReactNode } from "react";

/**
 * Shared primitives of the app's visual language, first built for the
 * Character Sheet. Sizes, colors, and spacing come from
 * `content/character-sheet-layout-prototype/SPEC.md` (section 4.3); the
 * `dagacorazon-ui-design` skill says when to use each one.
 *
 * Type scale (SPEC section 4.2):
 * - display (Cinzel, bold, uppercase): 10, 10.5, 11, 12 px labels; 19 px card
 *   names; 30 px character name.
 * - body (Crimson Text): 12, 13, 14, 14.5, 15, 16, 17 px.
 * - mono (Geist Mono): 10, 11, 12 px counts; 15 px stepper glyphs; 19, 24,
 *   26 px values.
 */

const CORNERS = [
  "-left-[5px] -top-[5px]",
  "-right-[5px] -top-[5px]",
  "-bottom-[5px] -left-[5px]",
  "-bottom-[5px] -right-[5px]",
] as const;

/** The four decorative diamonds centered on a gold frame's corners. */
export function FrameCorners({ className = "" }: { className?: string }) {
  return (
    <>
      {CORNERS.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 size-[9px] rotate-45 bg-gold shadow-[0_0_0_3px_var(--color-abyss)] ${position} ${className}`}
        />
      ))}
    </>
  );
}

/** Border, inner gold line, and surface shared by every gold frame. */
export const goldFrameClass =
  "relative rounded-[4px] border border-gold-dim bg-ink shadow-[inset_0_0_0_4px_var(--color-ink),inset_0_0_0_5px_rgb(212_168_67/0.3)]";

/**
 * Gold frame: a 1 px gold border, a second gold line 4 px inside it, and a
 * diamond on each corner. It frames the State, Traits, and Action modules and
 * the Cards area.
 */
export function GoldFrame({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <Tag className={`${goldFrameClass} ${className}`} {...rest}>
      <FrameCorners />
      {children}
    </Tag>
  );
}

/** A gold title centered between two lines that fade away from it. */
export function SectionTitle({
  as: Tag = "h2",
  id,
  children,
}: {
  as?: "h2" | "h3" | "h4" | "p";
  id?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="h-px min-w-0 flex-1 bg-linear-to-r from-transparent to-gold-dim"
      />
      <Tag
        id={id}
        className="flex-none font-display text-[11px] font-bold uppercase tracking-[0.18em] text-gold"
      >
        {children}
      </Tag>
      <span
        aria-hidden="true"
        className="h-px min-w-0 flex-1 bg-linear-to-l from-transparent to-gold-dim"
      />
    </div>
  );
}

export type PipTone = "gold" | "blood" | "fear" | "ash";

const PIP_TONE: Record<PipTone, string> = {
  gold: "border-gold bg-gold",
  blood: "border-blood-bright bg-blood-bright",
  fear: "border-fear bg-fear",
  ash: "border-ash bg-ash",
};

/** One decorative diamond of a tracker; the count beside it is the text. */
export function Pip({
  marked,
  tone = "gold",
  size = "sm",
}: {
  marked: boolean;
  tone?: PipTone;
  size?: "xs" | "sm" | "md";
}) {
  return (
    <span
      data-pip={marked ? "marked" : "empty"}
      className={`${size === "md" ? "size-3" : size === "xs" ? "size-[7px]" : "size-[11px]"} rotate-45 border-[1.5px] ${
        marked ? PIP_TONE[tone] : "border-pip-empty bg-transparent"
      }`}
    />
  );
}

/** A row of decorative pips: `marked` of `total`. */
export function PipRow({
  marked,
  total,
  tone = "gold",
  size = "sm",
  className = "",
}: {
  marked: number;
  total: number;
  tone?: PipTone;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const safeTotal = Math.max(0, Math.round(total));
  const safeMarked = Math.min(Math.max(0, Math.round(marked)), safeTotal);
  return (
    <div
      aria-hidden="true"
      className={`flex flex-wrap items-center justify-center ${className}`}
    >
      {Array.from({ length: safeTotal }, (_, index) => (
        <Pip key={index} marked={index < safeMarked} tone={tone} size={size} />
      ))}
    </div>
  );
}

/**
 * The − and + control: a 30 px gold-ringed circle. With a coarse pointer its
 * hit area grows to 44 px without changing its look.
 */
export function StepperButton({
  kind,
  label,
  disabled = false,
  onClick,
}: {
  kind: "decrease" | "increase";
  /** Accessible name: the operation and the resource. */
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="relative grid size-[30px] flex-none place-items-center rounded-full border border-gold-dim bg-transparent font-mono text-[15px] leading-none text-gold transition-colors hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-gold-dim disabled:hover:bg-transparent pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px] pointer-coarse:after:content-['']"
    >
      <span aria-hidden="true">{kind === "decrease" ? "−" : "+"}</span>
    </button>
  );
}

/**
 * A bounded mark the player owns: − stepper, label with its count between two
 * fading lines, one pip per slot, + stepper. The steppers are the controls and
 * the count is the text; the pips are decorative.
 */
export function VitalRow({
  label,
  marked,
  total,
  tone = "gold",
  decreaseLabel,
  increaseLabel,
  onDecrease,
  onIncrease,
  unavailableText,
  dense = false,
  onInfo,
  infoLabel,
}: {
  /** Makes the label and the pips a button, for the detail of this mark. */
  onInfo?: () => void;
  /** Accessible name of that button; required with `onInfo`. */
  infoLabel?: string;
  /** Phone layout: no side lines, smaller label and pips. */
  dense?: boolean;
  label: string;
  marked: number;
  total: number;
  /** Shown in place of the count when the maximum cannot be resolved yet. */
  unavailableText?: string;
  tone?: PipTone;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const unavailable = unavailableText !== undefined;
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <StepperButton
        kind="decrease"
        label={decreaseLabel}
        disabled={unavailable || marked <= 0}
        onClick={onDecrease}
      />
      <div
        className={`relative flex min-w-0 flex-1 flex-col ${dense ? "gap-1" : "gap-1.5"}`}
      >
        {onInfo ? (
          // Over the label and the pips, which are not controls themselves.
          <button
            type="button"
            data-vital-info
            aria-haspopup="dialog"
            aria-label={infoLabel}
            onClick={onInfo}
            className="absolute -inset-x-1 -inset-y-1.5 z-10 cursor-pointer rounded-md hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold-bright"
          />
        ) : null}
        <div
          className={`flex items-center ${dense ? "justify-center gap-1" : "gap-2"}`}
        >
          {dense ? null : (
            <span
              aria-hidden="true"
              className="h-px min-w-0 flex-1 bg-linear-to-r from-transparent to-gold-dim"
            />
          )}
          <span
            className={`flex-none font-display font-bold uppercase text-gold ${
              dense
                ? "text-[9px] tracking-[0.08em]"
                : "text-[10.5px] tracking-[0.12em]"
            }`}
          >
            {label}
          </span>
          {unavailable ? (
            <span className="flex-none text-xs text-mist">{unavailableText}</span>
          ) : (
            <span className="flex-none font-mono text-xs font-bold text-bone">
              {marked}
              <span className="text-mist">/{total}</span>
            </span>
          )}
          {dense ? null : (
            <span
              aria-hidden="true"
              className="h-px min-w-0 flex-1 bg-linear-to-l from-transparent to-gold-dim"
            />
          )}
        </div>
        <PipRow
          marked={marked}
          total={unavailable ? 0 : total}
          tone={tone}
          size={dense ? "xs" : "sm"}
          className={dense ? "min-h-[9px] gap-1" : "min-h-[18px] gap-2"}
        />
      </div>
      <StepperButton
        kind="increase"
        label={increaseLabel}
        disabled={unavailable || marked >= total}
        onClick={onIncrease}
      />
    </div>
  );
}

export type PillOption<Value extends string | number> = {
  value: Value;
  label: string;
  /** Number of items behind the option, shown after its label. */
  count?: number;
};

/**
 * Segmented control: one option selected at a time. `md` is the sub-category
 * selector (40 px); `sm` is a filter (36 px, 44 px hit area on touch).
 */
export function PillGroup<Value extends string | number>({
  label,
  options,
  value,
  onChange,
  size = "md",
}: {
  /** Accessible name of the group. */
  label: string;
  options: readonly PillOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  size?: "md" | "sm";
}) {
  const sizeClass =
    size === "md"
      ? "min-h-10 px-[18px] tracking-[0.12em]"
      : "min-h-9 min-w-9 px-[11px] tracking-[0.08em] pointer-coarse:min-h-11";
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-0.5 rounded-[23px] border border-edge bg-field p-[3px]"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`flex items-center justify-center gap-2 rounded-full font-display text-[11px] font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright ${sizeClass} ${
              selected
                ? "bg-gold text-ink"
                : "bg-transparent text-ash hover:text-bone"
            }`}
          >
            {option.label}{" "}
            {option.count === undefined ? null : (
              <span className="font-mono text-[11px] tracking-normal">
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
