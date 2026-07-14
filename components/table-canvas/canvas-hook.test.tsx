// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useCanvas } from "@/lib/canvas";
import {
  CANVAS_SESSIONS_KEY,
  canvasSessionKey,
} from "@/lib/canvas-storage";

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    CANVAS_SESSIONS_KEY,
    JSON.stringify({
      activeSessionId: "main",
      sessions: [
        {
          id: "main",
          name: "Main",
          createdAt: "2026-07-28T00:00:00.000Z",
          updatedAt: "2026-07-28T00:00:00.000Z",
        },
      ],
    }),
  );
  localStorage.setItem(canvasSessionKey("main"), "[]");
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("useCanvas facade", () => {
  it("reacts across hook consumers while preserving addElement", async () => {
    const first = renderHook(() => useCanvas());
    const second = renderHook(() => useCanvas());

    act(() => {
      first.result.current.addElement({
        kind: "counter",
        name: "Rounds",
        x: 10,
        y: 20,
        count: 0,
      });
    });

    await waitFor(() => {
      expect(second.result.current.elements).toHaveLength(1);
    });
    expect(second.result.current.elements[0]).toMatchObject({
      kind: "counter",
      name: "Rounds",
      x: 10,
      y: 20,
    });
  });

  it("ignores stale session selection and preserves the active session", () => {
    const hook = renderHook(() => useCanvas());
    act(() => hook.result.current.selectSession("missing"));
    expect(hook.result.current.activeSessionId).toBe("main");
  });
});
