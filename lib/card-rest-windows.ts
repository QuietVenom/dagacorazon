import type { CardFeatureDefinition } from "@/lib/card-types/features";

/**
 * The moments of play a card's text can tie a use or an effect to. `rest` is
 * either rest; a text that says "long rest" names `longRest` only.
 */
export const REST_WINDOWS = [
  "rest",
  "shortRest",
  "longRest",
  "session",
  "scene",
] as const;
export type RestWindow = (typeof REST_WINDOWS)[number];

/**
 * Phrases of the English official text that name a window for the character
 * who owns the card. "Their next rest" is left out on purpose: it is another
 * character's rest.
 */
const NAMED: Record<RestWindow, RegExp> = {
  rest: /\bper rest\b|\b(?:your|the) next rest\b|\btakes? a rest\b|\bduring a rest\b/i,
  shortRest:
    /\bper short rest\b|\b(?:your|the) next short rest\b|\btakes? a short rest\b|\bduring a short rest\b/i,
  longRest:
    /\bper long rest\b|\b(?:your|the) next long rest\b|\btakes? a long rest\b|\bduring a long rest\b|\b(?:after|each) (?:a )?long rest\b/i,
  session:
    /\bper session\b|\beach session\b|\b(?:start|beginning|end) of (?:each|a|the|every) session\b/i,
  scene:
    /\bend of the scene\b|\bscene ends\b|\brest of the scene\b|\buntil the scene\b/i,
};

/** Windows named by a feature's English official text. */
export function namedRestWindows(rulesText: string): Set<RestWindow> {
  // The SRD text is wrapped; a phrase may span a line break.
  const text = rulesText.replace(/\s+/g, " ");
  return new Set(REST_WINDOWS.filter((window) => NAMED[window].test(text)));
}

const REFRESH_WINDOW: Partial<Record<string, RestWindow>> = {
  rest: "rest",
  shortRest: "shortRest",
  longRest: "longRest",
  session: "session",
};

const EVENT_WINDOW: Partial<Record<string, RestWindow>> = {
  rest: "rest",
  shortRest: "shortRest",
  longRest: "longRest",
  sessionStart: "session",
  sessionEnd: "session",
  sceneEnd: "scene",
};

/**
 * Windows a feature declares through state the Sheet owns: a use that
 * refreshes, a lifecycle transition, or a change window.
 */
export function stateRestWindows(
  feature: CardFeatureDefinition,
): Set<RestWindow> {
  const windows = new Set<RestWindow>();
  for (const state of feature.states) {
    if (state.kind === "usage") {
      const window = REFRESH_WINDOW[state.refresh];
      if (window) windows.add(window);
    }
    if (state.kind === "selectedValue" && state.changeWindow === "longRest") {
      windows.add("longRest");
    }
    for (const transition of state.transitions ?? []) {
      const window = EVENT_WINDOW[transition.event];
      if (window) windows.add(window);
    }
  }
  return windows;
}

/** Windows covered by a feature's declaration that it changes the rest. */
export function downtimeRestWindows(
  feature: CardFeatureDefinition,
): Set<RestWindow> {
  if (!feature.downtime) return new Set();
  if (feature.downtime.rest === "short") return new Set(["shortRest"]);
  if (feature.downtime.rest === "long") return new Set(["longRest"]);
  return new Set(["rest", "shortRest", "longRest"]);
}
