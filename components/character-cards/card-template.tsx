import { useId, type ReactNode } from "react";
import {
  CardWatermark,
  type CardWatermarkKind,
} from "@/components/character-cards/card-watermark";
import { StepperButton } from "@/components/ui/primitives";
import { CardEnglishName } from "@/components/ui/card-english-name";

/**
 * The one card of the Character Sheet (prototype SPEC section 9.3): watermark,
 * eyebrow and name, divider, scrolling text, controls, and a footer that ends
 * with the card's position. Domain Cards, features, equipment, inventory
 * items, and Vault cards all use it inside a `CardCarousel`.
 */
export function SheetCard({
  name,
  englishName,
  eyebrow,
  watermark = "feature",
  tag,
  footer,
  controls,
  uses,
  children,
}: {
  name: string;
  /** The English name of a card shown in another language, under its name. */
  englishName?: string;
  /**
   * Limited uses as check boxes, at the top right under the title: always in
   * view, never scrolled away with the text or the controls.
   */
  uses?: ReactNode;
  /**
   * A mark at the card's top corner for a card that is not by the rules
   * (extra). The card gets a gold outline and the tag joins its name.
   */
  tag?: string;
  /** Source or kind: domain and type, Class, Subclass, item kind. */
  eyebrow: string;
  watermark?: CardWatermarkKind;
  /** Level, Recall Cost, slot, and the position "n/total". */
  footer: ReactNode;
  /** Actions and state. The region is omitted when empty. */
  controls?: ReactNode;
  /** The card's complete text. */
  children?: ReactNode;
}) {
  const titleId = useId();
  const tagId = useId();
  return (
    <article
      aria-labelledby={tag ? `${titleId} ${tagId}` : titleId}
      data-card-tag={tag ? "true" : undefined}
      className={`relative flex min-h-0 flex-[0_0_clamp(264px,30%,340px)] snap-start flex-col overflow-hidden max-desk:min-h-card-min-phone max-sm:flex-[0_0_100%] sm:max-desk:flex-[0_0_clamp(300px,46%,420px)] rounded-[18px] border bg-card-face ${
        tag
          ? "border-gold shadow-[inset_0_0_0_1px_rgb(212_168_67/0.3)]"
          : "border-gold-dim"
      }`}
    >
      <CardWatermark kind={watermark} />
      {tag ? (
        <span
          id={tagId}
          className="absolute right-0 top-0 z-10 rounded-bl-[10px] border-b border-l border-gold bg-gold/15 px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-[0.14em] text-gold-bright"
        >
          {tag}
        </span>
      ) : null}
      <header
        className={`relative flex flex-none flex-col items-center gap-[3px] px-4 text-center ${
          // Room for the tag, so it never sits over the eyebrow.
          tag ? "pt-6" : "pt-3.5"
        }`}
      >
        <span
          data-card-eyebrow
          className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-gold"
        >
          {eyebrow}
        </span>
        <h3
          id={titleId}
          className="font-display text-[19px] font-bold leading-[1.15] tracking-[0.03em] text-bone"
        >
          {name}
          <CardEnglishName card={{ englishName }} />
        </h3>
      </header>
      <span
        aria-hidden="true"
        className="relative mx-[18px] mt-3 h-px flex-none bg-linear-to-r from-transparent via-gold to-transparent"
      />
      {uses ? (
        <div
          data-card-uses
          className="relative flex flex-none flex-col items-end gap-1 px-4 pt-2"
        >
          {uses}
        </div>
      ) : null}
      {/* Focusable so a keyboard user can scroll a long text. With many
          controls the text keeps a minimum height and the controls scroll. */}
      <div
        tabIndex={0}
        role="group"
        aria-labelledby={titleId}
        data-card-body
        className="relative min-h-[72px] flex-1 overflow-y-auto whitespace-pre-line px-4 py-3 text-[14.5px] leading-[1.35] text-vellum focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
      >
        {children}
      </div>
      {controls ? (
        <div
          data-card-controls
          className="relative flex max-h-[55%] flex-none flex-wrap content-start gap-1.5 overflow-y-auto px-4 pb-2.5"
        >
          {controls}
        </div>
      ) : null}
      <footer className="relative flex-none border-t border-edge px-3 py-[7px] text-center text-[13px] text-mist">
        {footer}
      </footer>
    </article>
  );
}

/**
 * An action on a card. `cost` is an action that marks or spends a resource
 * with one press; `plain` is any other action. Two fit per row. An action
 * that cannot be used now is dimmed but still pressable: pressing it reports
 * the reason (a toast on the Sheet) and applies nothing.
 */
export function CardActionButton({
  variant = "plain",
  disabledReason,
  onClick,
  children,
  ...aria
}: {
  "aria-label"?: string;
  "aria-haspopup"?: "dialog";
  variant?: "cost" | "plain";
  /** Why the action cannot be used now. The press still reaches `onClick`. */
  disabledReason?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const reasonId = useId();
  const unavailable = disabledReason !== undefined;
  return (
    <div className="flex flex-[1_1_120px]">
      <button
        type="button"
        aria-disabled={unavailable ? true : undefined}
        aria-describedby={unavailable ? reasonId : undefined}
        title={disabledReason}
        onClick={onClick}
        {...aria}
        className={`min-h-11 w-full rounded-[10px] border px-2 py-1 text-sm leading-[1.2] text-gold-bright transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright aria-disabled:opacity-40 ${
          variant === "cost"
            ? "border-gold bg-gold/14 hover:bg-gold/25 aria-disabled:hover:bg-gold/14"
            : "border-gold-dim bg-transparent hover:border-gold hover:bg-gold/10 aria-disabled:hover:border-gold-dim aria-disabled:hover:bg-transparent"
        }`}
      >
        {children}
      </button>
      {unavailable ? (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      ) : null}
    </div>
  );
}

/** A full-width box for a card's state: a label and, optionally, its controls. */
export function CardStateBox({
  label,
  children,
}: {
  label: ReactNode;
  /** Controls that correct the state, placed on the right. */
  children?: ReactNode;
}) {
  return (
    <div
      className={`flex min-h-[34px] flex-[1_1_100%] flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-[10px] border border-edge bg-field text-sm leading-[1.2] text-ash ${
        children ? "py-1.5 pl-3 pr-2" : "px-3 py-2"
      }`}
    >
      <span className="min-w-0 flex-[1_1_7rem]">{label}</span>
      {children ? (
        <span className="flex flex-wrap justify-end gap-1">{children}</span>
      ) : null}
    </div>
  );
}

/** A bounded use or counter on a card: its reading and its − and + steppers. */
export function CardStepperState({
  label,
  value,
  min = 0,
  max,
  decreaseLabel,
  increaseLabel,
  onDecrease,
  onIncrease,
}: {
  label: ReactNode;
  value: number;
  min?: number;
  max: number;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <CardStateBox label={label}>
      <StepperButton
        kind="decrease"
        label={decreaseLabel}
        disabled={value <= min}
        onClick={onDecrease}
      />
      <StepperButton
        kind="increase"
        label={increaseLabel}
        disabled={value >= max}
        onClick={onIncrease}
      />
    </CardStateBox>
  );
}
