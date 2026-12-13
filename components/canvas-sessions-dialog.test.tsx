// @vitest-environment jsdom

import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CanvasSessionsDialog } from "@/components/canvas-sessions-dialog";
import type { CanvasSessionDownload } from "@/lib/canvas";

const sessions = [
  {
    id: "one",
    name: "Main",
    createdAt: "2026-07-28T00:00:00.000Z",
    updatedAt: "2026-07-28T00:00:00.000Z",
  },
];
const twoSessions = [
  ...sessions,
  {
    id: "two",
    name: "Second",
    createdAt: "2026-07-28T01:00:00.000Z",
    updatedAt: "2026-07-28T01:00:00.000Z",
  },
];

function renderDialog(
  overrides: Partial<
    React.ComponentProps<typeof CanvasSessionsDialog>
  > = {},
) {
  const onClose = vi.fn();
  const props = {
    open: true,
    sessions,
    activeSessionId: "one",
    onClose,
    onSelect: vi.fn(),
    onCreate: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(async () => undefined),
    onExport: vi.fn(async () => ({
      filename: "main.json",
      contents: "{}",
    })),
    onImport: vi.fn(async () => "imported"),
    ...overrides,
  };
  return { ...render(<CanvasSessionsDialog {...props} />), props };
}

afterEach(() => {
  cleanup();
});

describe("CanvasSessionsDialog", () => {
  it("moves focus inside, traps Tab, closes with Escape, and restores focus", async () => {
    const user = userEvent.setup();
    const opener = document.createElement("button");
    opener.textContent = "Open sessions";
    document.body.appendChild(opener);
    opener.focus();
    const onClose = vi.fn();
    const rendered = renderDialog({ onClose });

    const close = screen.getByRole("button", { name: "Close" });
    // The shared dialog takes focus itself, like every other window.
    expect(document.activeElement).toBe(screen.getByRole("dialog").querySelector("[tabindex='-1']"));
    // The page is never locked: the dialog keeps its own gestures instead.
    expect(document.body.style.overflow).toBe("");

    close.focus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Export active session" }),
    );
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
    rendered.rerender(
      <CanvasSessionsDialog {...rendered.props} open={false} />,
    );
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("protects the final session and supports rename cancellation", async () => {
    const user = userEvent.setup();
    renderDialog();
    const remove = screen.getByRole("button", {
      name: "Delete session: Main",
    }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);

    await user.click(
      screen.getByRole("button", { name: "Edit name: Main" }),
    );
    expect(
      screen.getByRole("textbox", { name: "Session name" }),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.queryByRole("textbox", { name: "Session name" }),
    ).toBeNull();
  });

  it("reports create and transfer failures as localized status", async () => {
    const user = userEvent.setup();
    renderDialog({
      onCreate: () => {
        throw new Error("quota");
      },
      onExport: vi.fn(async () => {
        throw new Error("missing image");
      }),
    });
    await user.click(screen.getByRole("button", { name: "New session" }));
    expect(screen.getByRole("status").textContent).toContain(
      "could not be created",
    );
    await user.click(
      screen.getByRole("button", { name: "Export active session" }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Could not export",
    );
  });

  it("selects, creates, renames, and confirms destructive deletion", async () => {
    const user = userEvent.setup();
    const { props } = renderDialog({ sessions: twoSessions });

    await user.click(
      screen.getByRole("button", { name: "Second" }),
    );
    expect(props.onSelect).toHaveBeenCalledWith("two");

    await user.type(
      screen.getByRole("textbox", { name: "Name of the new session" }),
      "Final Battle",
    );
    await user.click(screen.getByRole("button", { name: "New session" }));
    expect(props.onCreate).toHaveBeenCalledWith("Final Battle");

    await user.click(screen.getByRole("button", { name: "Edit name: Main" }));
    const rename = screen.getByRole("textbox", { name: "Session name" });
    await user.clear(rename);
    await user.type(rename, "Main Updated");
    await user.click(screen.getByRole("button", { name: "Save name" }));
    expect(props.onRename).toHaveBeenCalledWith("one", "Main Updated");

    await user.click(
      screen.getByRole("button", { name: "Delete session: Second" }),
    );
    const confirmation = screen.getByRole("group", {
      name: "Delete session: Second",
    });
    await user.click(
      within(confirmation).getByRole("button", { name: "Delete" }),
    );
    expect(props.onDelete).toHaveBeenCalledWith("two");
    expect(screen.getByRole("status").textContent).toContain("was deleted");
  });

  it("imports a session file and resets transfer feedback", async () => {
    const user = userEvent.setup();
    const rendered = renderDialog();
    // The shared dialog renders in document.body, outside the test container.
    const input = screen
      .getByRole("dialog")
      .querySelector('input[type="file"]') as HTMLInputElement;
    const source = '{"type":"dagacorazon-canvas-session"}';
    await user.upload(
      input,
      new File([source], "session.json", { type: "application/json" }),
    );

    expect(rendered.props.onImport).toHaveBeenCalledWith(source);
    expect(screen.getByRole("status").textContent).toContain(
      "was imported",
    );
    expect(input.value).toBe("");
  });

  it("disables competing transfer actions while an export is busy", async () => {
    const user = userEvent.setup();
    let rejectExport: ((error: Error) => void) | undefined;
    renderDialog({
      onExport: vi.fn(
        () =>
          new Promise<CanvasSessionDownload>((_, reject) => {
            rejectExport = reject;
          }),
      ),
    });

    await user.click(
      screen.getByRole("button", { name: "Export active session" }),
    );
    expect(
      (screen.getByRole("button", { name: "Import" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Exporting…" }),
    ).toBeTruthy();
    rejectExport?.(new Error("transfer failed"));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain(
        "Could not export",
      ),
    );
  });
});
