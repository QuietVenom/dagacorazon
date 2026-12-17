// @vitest-environment jsdom

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppInstallProvider } from "@/components/app-install/app-install-provider";
import { INSTALL_GUIDES } from "@/components/app-install/copy";
import { InstallPage } from "@/components/app-install/install-page";
import { INSTALL_PLATFORMS } from "@/lib/app-install";

let standalone = false;

beforeEach(() => {
  standalone = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: standalone,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const mount = () =>
  render(
    <AppInstallProvider>
      <InstallPage />
    </AppInstallProvider>,
  );

/** The browser offering its install prompt, answered as the test says. */
function offerPrompt(outcome: "accepted" | "dismissed" | "fails") {
  const prompt = vi.fn(() =>
    outcome === "fails" ? Promise.reject(new Error("no prompt")) : Promise.resolve(),
  );
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome: outcome === "fails" ? "dismissed" : outcome }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return { prompt, event };
}

const pressInstall = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Install Dagacorazón" }));
  });
};

describe("install page", () => {
  it("shows the manual steps and no install button when the browser offers nothing", () => {
    mount();

    expect(screen.queryByRole("button", { name: "Install Dagacorazón" })).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("An internet connection is required.")).toBeTruthy();
  });

  it("shows the install button once the browser offers its prompt, and opens nothing until it is pressed", async () => {
    mount();
    const { prompt, event } = offerPrompt("accepted");

    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();

    await pressInstall();
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("does not say the app is installed because the prompt was accepted", async () => {
    mount();
    offerPrompt("accepted");
    await pressInstall();

    expect(screen.queryByText("Dagacorazón is installed on this device.")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("says the installation was not completed when the prompt is dismissed, and keeps the steps", async () => {
    mount();
    offerPrompt("dismissed");
    await pressInstall();

    expect(screen.getByRole("status").textContent).toContain("was not completed");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("says so when the browser cannot open the prompt", async () => {
    mount();
    offerPrompt("fails");
    await pressInstall();

    expect(screen.getByRole("status").textContent).toContain("could not open");
  });

  it("says the app is installed when the browser reports it", () => {
    mount();
    offerPrompt("accepted");
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(screen.getByRole("status").textContent).toBe(
      "Dagacorazón is installed on this device.",
    );
    expect(screen.queryByRole("button", { name: "Install Dagacorazón" })).toBeNull();
  });

  it("says the app is installed inside the installed app", () => {
    standalone = true;
    mount();

    expect(screen.getByRole("status").textContent).toBe(
      "Dagacorazón is installed on this device.",
    );
  });

  it("shows the other device's steps when it is selected", () => {
    mount();
    expect(screen.getByText("Open Dagacorazón in Chrome.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "iOS" }));

    expect(screen.getByText("Open Dagacorazón in Safari.")).toBeTruthy();
    expect(screen.getByText("Choose “Add to Home Screen”.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "iOS" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("says where characters are kept before the steps, with a link to them", () => {
    mount();

    const note = screen.getByText(/kept on this device, in the browser where you made them/);
    const firstStep = screen.getAllByRole("listitem")[0];
    expect(
      note.compareDocumentPosition(firstStep) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Go to my characters" }).getAttribute("href"),
    ).toBe("/personaje");
  });

  it("has a guide for every platform, written in the three languages", () => {
    for (const platform of INSTALL_PLATFORMS) {
      for (const step of INSTALL_GUIDES[platform]) {
        expect(Object.keys(step.text).sort()).toEqual(["en", "es", "pt"]);
      }
    }
  });
});

describe("the browser's install events", () => {
  const sourceFiles = (folder: string): string[] =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [path] : [];
    });

  it("are named by the provider and by no other file", () => {
    const listeners = ["app", "components", "lib"]
      .flatMap(sourceFiles)
      .filter((path) =>
        /beforeinstallprompt|appinstalled|display-mode: standalone/.test(
          readFileSync(path, "utf8"),
        ),
      );
    expect(listeners).toEqual([
      join("components", "app-install", "app-install-provider.tsx"),
    ]);
  });
});
