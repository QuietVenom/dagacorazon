/**
 * Installing the app on a device: the state, and what each thing the browser
 * reports does to it. No browser call lives here; the provider in
 * `components/app-install/` is the one place that listens to the browser.
 */

/**
 * - `installed`: the browser reported the app installed, or this window is
 *   the installed app.
 * - `promptReady`: the browser has offered its install prompt.
 * - `prompting`: that prompt is open.
 * - `manual`: the player installs with the browser's own menu; `last` says
 *   how the latest prompt ended, when one did not end in an install.
 */
export type InstallState =
  | { kind: "installed" }
  | { kind: "promptReady" }
  | { kind: "prompting" }
  | { kind: "manual"; last?: "dismissed" | "failed" };

export type InstallEvent =
  | { kind: "standaloneChanged"; standalone: boolean }
  | { kind: "promptOffered" }
  | { kind: "promptOpened" }
  | { kind: "promptAnswered"; outcome: "accepted" | "dismissed" }
  | { kind: "promptFailed" }
  | { kind: "appInstalled" };

export const INITIAL_INSTALL_STATE: InstallState = { kind: "manual" };

export function nextInstallState(
  state: InstallState,
  event: InstallEvent,
): InstallState {
  switch (event.kind) {
    case "appInstalled":
      return { kind: "installed" };
    case "standaloneChanged":
      if (event.standalone) return { kind: "installed" };
      return state.kind === "installed" ? { kind: "manual" } : state;
    case "promptOffered":
      return state.kind === "installed" ? state : { kind: "promptReady" };
    case "promptOpened":
      return state.kind === "promptReady" ? { kind: "prompting" } : state;
    case "promptAnswered":
      if (state.kind !== "prompting") return state;
      // Accepting is not installing: only the browser's own report is.
      return event.outcome === "accepted"
        ? { kind: "manual" }
        : { kind: "manual", last: "dismissed" };
    case "promptFailed":
      return state.kind === "prompting"
        ? { kind: "manual", last: "failed" }
        : state;
    default: {
      const unhandled: never = event;
      return unhandled;
    }
  }
}

export const INSTALL_PLATFORMS = ["ios", "android"] as const;
export type InstallPlatform = (typeof INSTALL_PLATFORMS)[number];

/** What a browser says about its device. */
export type DeviceReport = {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
};

/**
 * The guide shown first. An iPad reports itself as a Mac with a touch screen.
 * Any other device gets the Android guide, the one a Chromium browser follows.
 */
export function installPlatform(device: DeviceReport): InstallPlatform {
  const apple =
    /iPad|iPhone|iPod/.test(device.userAgent) ||
    (device.platform === "MacIntel" && device.maxTouchPoints > 1);
  return apple ? "ios" : "android";
}
