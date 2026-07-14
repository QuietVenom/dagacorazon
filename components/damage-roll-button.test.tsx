// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DamageRollButton } from "@/components/damage-roll-button";
import {
  CARD_ROLL_REQUEST_EVENT,
  CARD_ROLL_RESULT_EVENT,
} from "@/lib/card-roll-bridge";
import { DAMAGE_ROLL_EVENT } from "@/lib/dice";

afterEach(cleanup);

describe("DamageRollButton compatibility bridge", () => {
  it("publishes only the normalized legacy damage event", async () => {
    const user = userEvent.setup();
    const damage = vi.fn();
    const cardRequest = vi.fn();
    const cardResult = vi.fn();
    window.addEventListener(DAMAGE_ROLL_EVENT, damage);
    window.addEventListener(CARD_ROLL_REQUEST_EVENT, cardRequest);
    window.addEventListener(CARD_ROLL_RESULT_EVENT, cardResult);
    render(<DamageRollButton value=" 4D8 + 10 " rollable />);

    await user.click(screen.getByRole("button", { name: "4d8+10" }));

    expect(damage).toHaveBeenCalledOnce();
    expect((damage.mock.calls[0][0] as CustomEvent).detail).toBe("4d8+10");
    expect(cardRequest).not.toHaveBeenCalled();
    expect(cardResult).not.toHaveBeenCalled();
    window.removeEventListener(DAMAGE_ROLL_EVENT, damage);
    window.removeEventListener(CARD_ROLL_REQUEST_EVENT, cardRequest);
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, cardResult);
  });
});
