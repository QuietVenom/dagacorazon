// @vitest-environment jsdom

import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createPlayerCharacterSheetProps,
  renderPlayerCharacterSheet,
} from "@/components/test/character-sheet-fixtures";
import type { PlayerCharacterSheetProps } from "@/components/player-character-sheet";
import { downloadCharacterPdf } from "@/lib/pdf-sheet/download";

vi.mock("@/lib/pdf-sheet/download", () => ({ downloadCharacterPdf: vi.fn() }));
const download = vi.mocked(downloadCharacterPdf);

beforeEach(() => {
  download.mockReset();
  download.mockResolvedValue([]);
});
afterEach(cleanup);

/** Mounts the Sheet and opens the identity bubble of its first layout. */
async function openIdentity(overrides: Partial<PlayerCharacterSheetProps> = {}) {
  const user = userEvent.setup();
  const { props } = renderPlayerCharacterSheet(overrides);
  await user.click(screen.getAllByRole("button", { name: /identity|identidad|identidade/i })[0]);
  const bubble = screen.getAllByRole("group", { name: /identity|identidad|identidade/i })[0];
  return { user, props, bubble };
}

describe("Download PDF", () => {
  it("is offered at the foot of the identity bubble and nowhere else", async () => {
    const { bubble } = await openIdentity();
    const button = within(bubble).getByRole("button", { name: "Download PDF" });
    expect(bubble.lastElementChild?.contains(button)).toBe(true);
    expect(screen.getAllByRole("button", { name: "Download PDF" })).toHaveLength(1);
  });

  it("builds the PDF from the character, the cards, and the language shown", async () => {
    const { user, props, bubble } = await openIdentity({ language: "es" });
    await user.click(within(bubble).getByRole("button", { name: "Descargar PDF" }));
    expect(download).toHaveBeenCalledOnce();
    expect(download.mock.calls[0][0]).toMatchObject({
      character: { id: props.character.id, name: props.character.name },
      cards: props.cards,
      companion: null,
      language: "es",
    });
    expect((await within(bubble).findByRole("status")).textContent).toBe("PDF descargado.");
  });

  it("shows progress while it works, ignores a second press, and keeps the focus", async () => {
    let finish: (value: []) => void = () => {};
    download.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const { user, bubble } = await openIdentity();
    const button = within(bubble).getByRole("button", { name: "Download PDF" });
    await user.click(button);
    expect((await within(bubble).findByRole("status")).textContent).toBe("Preparing the PDF…");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    await user.click(button);
    expect(download).toHaveBeenCalledOnce();
    finish([]);
    await within(bubble).findByText("PDF downloaded.");
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-disabled")).toBe("false");
  });

  it("names the failure and lets the player try again", async () => {
    download.mockRejectedValueOnce(new Error("offline"));
    const { user, bubble } = await openIdentity();
    const button = within(bubble).getByRole("button", { name: "Download PDF" });
    await user.click(button);
    expect((await within(bubble).findByRole("alert")).textContent).toBe("The PDF could not be made. Check your connection and try again.");
    await user.click(button);
    await within(bubble).findByText("PDF downloaded.");
    expect(within(bubble).queryByRole("alert")).toBeNull();
  });

  it("names what had no room in the PDF", async () => {
    download.mockResolvedValue(["Rune Ward"]);
    const { user, bubble } = await openIdentity();
    await user.click(within(bubble).getByRole("button", { name: "Download PDF" }));
    expect((await within(bubble).findByRole("status")).textContent).toBe("PDF downloaded. No room in the PDF for: Rune Ward.");
  });

  it("says what is on when the numbers include it", async () => {
    const { character } = createPlayerCharacterSheetProps();
    const { bubble } = await openIdentity({
      character: { ...character, conditions: ["vulnerable"] },
    });
    expect(bubble.textContent).toContain("The numbers include what is on now: Vulnerable.");
  });

  it("says nothing about modes when none is on", async () => {
    const { bubble } = await openIdentity();
    expect(bubble.textContent).not.toContain("The numbers include");
  });
});
