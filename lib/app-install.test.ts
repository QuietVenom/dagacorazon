import { describe, expect, it } from "vitest";
import {
  INITIAL_INSTALL_STATE,
  installPlatform,
  nextInstallState,
  type InstallEvent,
  type InstallState,
} from "@/lib/app-install";

const after = (events: InstallEvent[], from: InstallState = INITIAL_INSTALL_STATE) =>
  events.reduce(nextInstallState, from);

describe("install state", () => {
  it("starts on the manual guide", () => {
    expect(INITIAL_INSTALL_STATE).toEqual({ kind: "manual" });
  });

  it("is ready once the browser offers its prompt, and open once it is asked for", () => {
    expect(after([{ kind: "promptOffered" }])).toEqual({ kind: "promptReady" });
    expect(after([{ kind: "promptOffered" }, { kind: "promptOpened" }])).toEqual({
      kind: "prompting",
    });
  });

  it("does not count an accepted prompt as installed", () => {
    expect(
      after([
        { kind: "promptOffered" },
        { kind: "promptOpened" },
        { kind: "promptAnswered", outcome: "accepted" },
      ]),
    ).toEqual({ kind: "manual" });
  });

  it("is installed only when the browser reports it", () => {
    expect(after([{ kind: "appInstalled" }])).toEqual({ kind: "installed" });
    expect(after([{ kind: "standaloneChanged", standalone: true }])).toEqual({
      kind: "installed",
    });
  });

  it("returns to manual and says so when the prompt is dismissed or fails", () => {
    const open: InstallEvent[] = [{ kind: "promptOffered" }, { kind: "promptOpened" }];
    expect(
      after([...open, { kind: "promptAnswered", outcome: "dismissed" }]),
    ).toEqual({ kind: "manual", last: "dismissed" });
    expect(after([...open, { kind: "promptFailed" }])).toEqual({
      kind: "manual",
      last: "failed",
    });
  });

  it("ignores a prompt offered, opened, or answered out of turn", () => {
    const installed: InstallState = { kind: "installed" };
    expect(after([{ kind: "promptOffered" }], installed)).toBe(installed);
    expect(after([{ kind: "promptOpened" }])).toEqual({ kind: "manual" });
    expect(after([{ kind: "promptAnswered", outcome: "dismissed" }])).toEqual({
      kind: "manual",
    });
    expect(after([{ kind: "promptFailed" }])).toEqual({ kind: "manual" });
  });

  it("keeps its state in a browser window and leaves installed when the window stops being standalone", () => {
    expect(
      after([{ kind: "promptOffered" }, { kind: "standaloneChanged", standalone: false }]),
    ).toEqual({ kind: "promptReady" });
    expect(
      after([{ kind: "standaloneChanged", standalone: false }], { kind: "installed" }),
    ).toEqual({ kind: "manual" });
  });
});

describe("install platform", () => {
  const device = (userAgent: string, platform = "", maxTouchPoints = 0) => ({
    userAgent,
    platform,
    maxTouchPoints,
  });

  it("shows the iOS guide on an iPhone and on an iPad that calls itself a Mac", () => {
    expect(installPlatform(device("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"))).toBe("ios");
    expect(installPlatform(device("Mozilla/5.0 (Macintosh)", "MacIntel", 5))).toBe("ios");
  });

  it("shows the Android guide on Android and on a computer", () => {
    expect(installPlatform(device("Mozilla/5.0 (Linux; Android 15)"))).toBe("android");
    expect(installPlatform(device("Mozilla/5.0 (Macintosh)", "MacIntel", 0))).toBe("android");
  });
});
