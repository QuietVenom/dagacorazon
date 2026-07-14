// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DAMAGE_ROLL_EVENT,
  normalizeDamage,
  requestDamageRoll,
} from "@/lib/dice";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("legacy damage roll bridge", () => {
  it("keeps the public event name and publishes a normalized expression", () => {
    const listener = vi.fn();
    window.addEventListener(DAMAGE_ROLL_EVENT, listener);

    requestDamageRoll(" 2D8 + 3 ");

    expect(DAMAGE_ROLL_EVENT).toBe("dagacorazon:roll-damage");
    expect(normalizeDamage(" 2D8 + 3 ")).toBe("2d8+3");
    expect(listener).toHaveBeenCalledOnce();
    expect((listener.mock.calls[0][0] as CustomEvent<string>).detail).toBe(
      "2d8+3",
    );
    window.removeEventListener(DAMAGE_ROLL_EVENT, listener);
  });
});
