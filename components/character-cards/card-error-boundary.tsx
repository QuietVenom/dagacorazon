"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { copy } from "@/components/character-cards/copy";
import { t, type Language } from "@/lib/i18n-core";

/**
 * Keeps one card that fails to render from removing the rest of the Sheet.
 * It is a safety net: a known unresolved value is handled by the control
 * itself. The boundary clears when the card's data changes.
 */
export class CardErrorBoundary extends Component<
  { language: Language; cardName: string; resetKey: unknown; children: ReactNode },
  { failedKey: unknown; failed: boolean }
> {
  state = { failedKey: undefined as unknown, failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    props: { resetKey: unknown },
    state: { failedKey: unknown; failed: boolean },
  ) {
    if (!state.failed) return { failedKey: props.resetKey };
    return state.failedKey === props.resetKey
      ? null
      : { failed: false, failedKey: props.resetKey };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Card "${this.props.cardName}" failed to render`, error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <article
        role="alert"
        className="rounded-card border border-blood/60 bg-field p-4"
      >
        <h4 className="font-display text-base text-bone">
          {this.props.cardName}
        </h4>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          {t(copy.cardFailed, this.props.language)}
        </p>
      </article>
    );
  }
}
