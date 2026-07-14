// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Pips,
  StatblockTrackers,
} from "@/components/statblock/statblock-trackers";
import { emptyTrackerState } from "@/lib/types";

afterEach(cleanup);

describe("Statblock trackers", () => {
  it("keeps pip correction keyboard-accessible in normal and reverse mode", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const rendered = render(
      <Pips
        count={3}
        marked={0}
        color="red"
        reverse={false}
        label="Hit Point"
        onChange={onChange}
      />,
    );
    const third = screen.getByRole("button", {
      name: "Hit Point 3",
    });
    third.focus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(3);

    rendered.rerender(
      <Pips
        count={3}
        marked={0}
        color="red"
        reverse
        label="Hit Point"
        onChange={onChange}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Hit Point 1" }),
    );
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it("submits one complete controlled tracker state per correction", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <StatblockTrackers
        name="Dire Wolf"
        trackers={{ health: true, countdown: true, token: true }}
        state={emptyTrackerState()}
        hp={3}
        stress={2}
        hpLabel="Hit Points"
        stressLabel="Stress"
        onChange={onChange}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Countdown: +" }),
    );
    expect(onChange).toHaveBeenCalledWith({
      ...emptyTrackerState(),
      countdown: 1,
    });
    await user.click(screen.getByRole("button", { name: "Stress 2" }));
    expect(onChange).toHaveBeenLastCalledWith({
      ...emptyTrackerState(),
      markedStress: 2,
    });
  });

  it("does not render tracker controls when no tracker is configured", () => {
    const { container } = render(
      <StatblockTrackers
        name="Reference"
        trackers={{ health: false, countdown: false, token: false }}
        state={emptyTrackerState()}
        hp={0}
        stress={0}
        hpLabel="Hit Points"
        stressLabel="Stress"
        onChange={vi.fn()}
      />,
    );
    expect(container.firstChild).toBeNull();
  });
});
