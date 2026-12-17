// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { DiceRoller } from "@/components/dice-roller";
import type { VisualThrowProps } from "@/lib/dice-roller/contracts";
import { LanguageProvider } from "@/lib/i18n";
import {
  CARD_ROLL_RESULT_EVENT,
  requestCardRoll,
} from "@/lib/card-roll-bridge";
import { requestDamageRoll } from "@/lib/dice";
import { RULER_ACTIVE_EVENT } from "@/lib/canvas-range";
import type { CardRollRequest } from "@/lib/card-runtime";

const loaderMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/components/dice-roller/load-visual-throw", () => ({
  loadVisualThrow: loaderMock,
}));

const visualAttempts = new Map<string, VisualThrowProps>();

function TestVisualThrow(props: VisualThrowProps) {
  visualAttempts.set(props.attemptId, props);
  return (
    <div data-testid="visual-throw">
      <button
        type="button"
        onClick={() =>
          props.onResult(
            props.attemptId,
            props.dice.map((die, index) =>
              Math.min(die.sides, index === 0 ? 6 : 5),
            ),
          )
        }
      >
        Settle visual throw
      </button>
      <button
        type="button"
        onClick={() => props.onFinished(props.attemptId)}
      >
        Finish visual throw
      </button>
      <button
        type="button"
        onClick={() => props.onError(props.attemptId)}
      >
        Fail visual throw
      </button>
    </div>
  );
}

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
}

function renderRoller() {
  return render(
    <LanguageProvider initialLanguage="en">
      <DiceRoller />
    </LanguageProvider>,
  );
}

function cardRequest(id: string, featureId = id): CardRollRequest {
  return {
    id,
    characterId: "character-1",
    rollType: "spellcast",
    trait: "spellcast",
    difficulty: 10,
    dice: [
      { sides: 12, tone: "hope" },
      { sides: 12, tone: "fear" },
    ],
    modifier: 1,
    source: {
      instanceId: "card-1",
      definitionId: "domain.test",
      featureId,
      actionId: featureId,
      mechanicId: "spellcast-roll",
    },
  };
}

function spellcastRequest(
  id: string,
  values: readonly [number, number],
): CardRollRequest {
  const sources = [
    {
      instanceId: "foundation-instinct",
      definitionId: "subclass.druid.warden.foundation",
      trait: "instinct" as const,
      value: values[0],
    },
    {
      instanceId: "foundation-strength",
      definitionId: "subclass.seraph.divine.foundation",
      trait: "strength" as const,
      value: values[1],
    },
  ];
  const highest = Math.max(...values);
  const uniqueHighest = values.filter((value) => value === highest).length === 1;
  return {
    ...cardRequest(id),
    trait: "spellcast",
    modifier: 1,
    spellcastSources: sources.map((source) => ({
      ...source,
      recommended: uniqueHighest && source.value === highest,
    })),
  };
}

beforeEach(() => {
  setReducedMotion(false);
  visualAttempts.clear();
  loaderMock.mockReset();
  loaderMock.mockResolvedValue(TestVisualThrow);
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

/** The radios of a roll's own choice, without the advantage control's. */
const choiceRadios = () =>
  (screen.getAllByRole("radio") as HTMLInputElement[]).filter(
    (radio) => radio.name !== "dice-roll-edge",
  );

describe("DiceRoller global client boundary", () => {
  it("keeps opening and reduced-motion manual, modifier, clear, and Duality paths lightweight", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();

    await user.click(screen.getByRole("button", { name: "Roll dice" }));
    expect(loaderMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "d4" }));
    await user.click(screen.getByRole("button", { name: "d6" }));
    fireEvent.change(screen.getByLabelText("Mod"), {
      target: { value: "120" },
    });
    expect((screen.getByLabelText("Mod") as HTMLInputElement).value).toBe("99");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Tap the dice to make your roll")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: /Duality 2d12/ }));
    expect(await screen.findByText("Hope")).not.toBeNull();
    expect(screen.getByText("Fear")).not.toBeNull();
    expect(loaderMock).not.toHaveBeenCalled();
  });

  it("shows a sourced Duality Roll's total with its modifier, equal to the published total", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    // A Companion command: Spellcast trait +5 and a Companion Experience +3.
    requestCardRoll({ ...cardRequest("companion-command"), modifier: 8 });
    await screen.findByText(/companion-command/);
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() => expect(published).toHaveBeenCalledOnce());

    const detail = (published.mock.calls[0][0] as CustomEvent).detail;
    const [hope, fear] = detail.dice.map((die: { value: number }) => die.value);
    expect(detail.total).toBe(hope + fear + 8);
    const shown = document.querySelector<HTMLElement>("[data-duality-total]")!;
    expect(Number(shown.dataset.dualityTotal)).toBe(detail.total);
    expect(shown.textContent).toContain(String(detail.total));
    expect(shown.nextElementSibling?.textContent).toBe(`${hope} + ${fear} + 8`);
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("applies the panel's Mod to the quick Duality roll", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    await user.click(screen.getByRole("button", { name: "Roll dice" }));
    fireEvent.change(screen.getByLabelText("Mod"), { target: { value: "3" } });
    await user.click(screen.getByRole("button", { name: /Duality 2d12/ }));
    const shown = await waitFor(() => {
      const found = document.querySelector<HTMLElement>("[data-duality-total]");
      if (!found) throw new Error("No Duality result yet");
      return found;
    });
    const [hope, fear] = shown
      .nextElementSibling!.textContent!.split(" + ")
      .map(Number);
    expect(Number(shown.dataset.dualityTotal)).toBe(hope + fear + 3);
  });

  it("keeps legacy damage events source-free and nonvisual with reduced motion", async () => {
    setReducedMotion(true);
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestDamageRoll("2D8 + 3");

    expect(await screen.findByText(/Damage 2d8\+3/)).not.toBeNull();
    expect(loaderMock).not.toHaveBeenCalled();
    expect(published).not.toHaveBeenCalled();
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("publishes an unchanged sourced request once and ignores duplicate results", async () => {
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll(cardRequest("source-1", "teleport"));
    expect(await screen.findByText(/domain\.test · teleport/)).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await screen.findByTestId("visual-throw");
    expect([...visualAttempts.values()][0].dice.map((die) => die.tone)).toEqual([
      "hope",
      "fear",
    ]);

    await user.click(screen.getByRole("button", { name: "Settle visual throw" }));
    await user.click(screen.getByRole("button", { name: "Settle visual throw" }));
    expect(published).toHaveBeenCalledOnce();
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      characterId: "character-1",
      total: 12,
      source: { featureId: "teleport" },
    });
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("opens on the unique highest Foundation already chosen and preserves provenance", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll(spellcastRequest("spellcast-choice", [1, 3]));

    expect(await screen.findByText("Choose a Foundation for this roll")).not.toBeNull();
    expect(screen.getByText("Recommended")).not.toBeNull();
    // The recommended source is chosen on open: the roll needs no extra press.
    expect(
      (screen.getByRole("radio", { name: /subclass\.seraph\.divine\.foundation/ }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement).disabled,
    ).toBe(false);
    await user.click(screen.getByRole("button", { name: "Roll" }));

    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      trait: "strength",
      modifier: 4,
      selectedSpellcastSource: {
        instanceId: "foundation-strength",
        trait: "strength",
        value: 3,
      },
    });
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("offers advantage and disadvantage on a Duality Roll, set by hand or by the roll's sources", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);
    const edge = (name: string) => screen.getByRole("radio", { name }) as HTMLInputElement;

    // A prepared roll arrives on the sum of its sources, each named.
    requestCardRoll({
      ...cardRequest("with-disadvantage"),
      rollType: "trait",
      trait: "agility",
      edges: [{ id: "feed", label: "Feed", edge: "disadvantage" }],
    });
    await screen.findByText("Feed");
    expect(edge("Disadvantage").checked).toBe(true);
    // The player may always change what arrived; the source stays named.
    await user.click(edge("Advantage"));
    expect(edge("Advantage").checked).toBe(true);
    expect(screen.getByText("Feed")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Roll" }));

    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    const result = (published.mock.calls[0][0] as CustomEvent).detail;
    expect(result.edge.kind).toBe("advantage");
    expect(result.dice).toHaveLength(2);
    expect(result.total).toBe(
      result.dice[0].value + result.dice[1].value + result.modifier + result.edge.value,
    );
    // The d6 belonged to that roll: the control is back on none.
    expect(edge("None").checked).toBe(true);
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("shows a critical success when the d6 of disadvantage makes the total negative", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);
    // Both Duality Dice land on 1 and the d6 on 5.
    const random = vi.spyOn(Math, "random");
    random.mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0.7);

    requestCardRoll({
      ...cardRequest("negative-critical"),
      rollType: "trait",
      trait: "agility",
      modifier: 0,
      difficulty: undefined,
    });
    await user.click(await screen.findByRole("radio", { name: "Disadvantage" }));
    await user.click(screen.getByRole("button", { name: "Roll" }));

    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    random.mockRestore();
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      outcome: "critical",
      total: -3,
      edge: { kind: "disadvantage", value: 5 },
    });
    // The player reads the negative total and the critical together.
    const total = document.querySelector("[data-duality-total]")!;
    expect(total.getAttribute("data-duality-total")).toBe("-3");
    expect(total.textContent).toMatch(/^-3 · Critical/);
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("keeps the advantage control working after a prepared roll is made", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const edge = (name: string) => screen.getByRole("radio", { name }) as HTMLInputElement;
    const total = () => document.querySelector("[data-duality-total]");

    requestCardRoll({ ...cardRequest("first"), rollType: "trait", trait: "strength", modifier: -1 });
    await user.click(await screen.findByRole("radio", { name: "Advantage" }));
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() => expect(document.querySelector("[data-duality-edge]")).not.toBeNull());

    // The two d12 left on screen are still a Duality Roll: the control applies.
    await user.click(edge("Disadvantage"));
    expect(document.querySelector("[data-roll-edge-die]")?.textContent).toMatch(/−\s*1d6/);
    const random = vi.spyOn(Math, "random");
    random.mockReturnValueOnce(0.5).mockReturnValueOnce(0.25).mockReturnValueOnce(0.5);
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() =>
      expect(document.querySelector("[data-duality-edge]")?.getAttribute("data-duality-edge")).toBe("disadvantage"),
    );
    random.mockRestore();
    // 7 with Hope, 4 with Fear, the Mod of −1, and the d6 of 4 subtracted.
    expect(total()?.getAttribute("data-duality-total")).toBe("6");

    // Cleared and built again by hand, two d12 take the control too.
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "d12" }));
    await user.click(screen.getByRole("button", { name: /^d12/ }));
    await user.click(edge("Advantage"));
    expect(document.querySelector("[data-roll-edge-die]")?.textContent).toMatch(/\+\s*1d6/);
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() =>
      expect(document.querySelector("[data-duality-edge]")?.getAttribute("data-duality-edge")).toBe("advantage"),
    );

    // Any other dice are not a Duality Roll: the control is not offered.
    await user.click(screen.getByRole("button", { name: "d8" }));
    expect(screen.queryByRole("radio", { name: "Advantage" })).toBeNull();
  });

  it("offers no advantage on a damage roll", async () => {
    setReducedMotion(true);
    renderRoller();
    requestCardRoll({
      ...cardRequest("damage"),
      rollType: "damage",
      dice: [{ sides: 8, tone: "damage" }],
    });
    await screen.findByRole("button", { name: "Roll" });
    await waitFor(() => expect(screen.queryByRole("radio", { name: "Advantage" })).toBeNull());
  });

  it("offers the traits of an attack whose trait the player picks, with the recommended one chosen", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll({
      ...cardRequest("free-trait"),
      rollType: "attack",
      trait: undefined,
      modifier: 1,
      traitChoices: [
        { trait: "strength", value: 2, recommended: true },
        { trait: "finesse", value: 0 },
        { trait: "instinct", value: 3 },
      ],
    });

    const strength = (await screen.findByRole("radio", { name: /Strength/ })) as HTMLInputElement;
    expect(strength.checked).toBe(true);
    // The player can take another trait the GM allows; the total follows.
    await user.click(screen.getByRole("radio", { name: /Instinct/ }));
    expect((screen.getByLabelText("Mod") as HTMLInputElement).value).toBe("4");
    await user.click(screen.getByRole("button", { name: "Roll" }));

    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      trait: "instinct",
      modifier: 4,
    });
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("waits for a trait when the highest is tied", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();

    requestCardRoll({
      ...cardRequest("tied-trait"),
      rollType: "attack",
      trait: undefined,
      modifier: 0,
      traitChoices: [
        { trait: "strength", value: 2 },
        { trait: "finesse", value: 2 },
      ],
    });

    const roll = () => screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement;
    await screen.findByRole("radio", { name: /Strength/ });
    expect(choiceRadios().some((radio) => radio.checked)).toBe(false);
    expect(roll().disabled).toBe(true);
    await user.click(screen.getByRole("radio", { name: /Finesse/ }));
    expect(roll().disabled).toBe(false);
  });

  it("names a Spellcast Roll (Attack) by its kind", async () => {
    setReducedMotion(true);
    renderRoller();
    requestCardRoll({ ...spellcastRequest("attack-kind", [1, 3]), attack: true });
    const kind = await waitFor(() => {
      const element = document.querySelector("[data-roll-kind]");
      expect(element).not.toBeNull();
      return element!;
    });
    expect(kind.textContent).toBe("Spellcast Roll (Attack)");
  });

  it("uses the only available Foundation directly without rendering a selector", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);
    const source = {
      instanceId: "foundation-instinct",
      definitionId: "subclass.druid.warden.foundation",
      label: "Warden of Renewal",
      trait: "instinct" as const,
      value: 2,
    };

    requestCardRoll({
      ...cardRequest("single-spellcast-source"),
      trait: "instinct",
      modifier: 3,
      spellcastSources: [source],
      selectedSpellcastSource: source,
    });

    expect(
      await screen.findByText(/single-spellcast-source/),
    ).not.toBeNull();
    expect(
      screen.queryByText("Choose a Foundation for this roll"),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      trait: "instinct",
      modifier: 3,
      selectedSpellcastSource: source,
    });
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("allows an override, requires an explicit tied-highest choice, and resets on the next roll", async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll(spellcastRequest("override", [1, 3]));
    await user.click(
      await screen.findByRole("radio", {
        name: /subclass\.druid\.warden\.foundation/,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() => expect(published).toHaveBeenCalledOnce());
    expect((published.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      trait: "instinct",
      modifier: 2,
    });

    requestCardRoll(spellcastRequest("tie", [2, 2]));
    expect(await screen.findByText("Choose a Foundation for this roll")).not.toBeNull();
    expect(screen.queryByText("Recommended")).toBeNull();
    expect(choiceRadios().every((radio) => !radio.checked)).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement).disabled,
    ).toBe(true);

    const tiedSource = screen.getByRole("radio", {
      name: /subclass\.druid\.warden\.foundation/,
    }) as HTMLInputElement;
    tiedSource.focus();
    await user.keyboard(" ");
    expect(tiedSource.checked).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement).disabled,
    ).toBe(false);

    await user.click(screen.getByRole("button", { name: "Cancel roll" }));
    expect(screen.queryByText("Choose a Foundation for this roll")).toBeNull();
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("detaches provenance after manual editing and never publishes under the old source", async () => {
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll(cardRequest("source-2", "counterspell"));
    expect(await screen.findByText(/counterspell/)).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "d6" }));

    expect(screen.queryByText(/domain\.test · counterspell/)).toBeNull();
    expect(screen.getByText("The edited roll is now manual.")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await user.click(await screen.findByRole("button", {
      name: "Settle visual throw",
    }));
    expect(published).not.toHaveBeenCalled();
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("preserves an active attempt when a newer request updates the next draft and ignores stale callbacks", async () => {
    const user = userEvent.setup();
    renderRoller();
    const published = vi.fn();
    window.addEventListener(CARD_ROLL_RESULT_EVENT, published);

    requestCardRoll(cardRequest("first", "first-feature"));
    await screen.findByText(/first-feature/);
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await screen.findByTestId("visual-throw");
    const first = [...visualAttempts.values()][0];

    requestCardRoll(cardRequest("second", "second-feature"));
    expect(await screen.findByText(/second-feature/)).not.toBeNull();
    first.onResult(first.attemptId, [6, 5]);
    first.onFinished(first.attemptId);
    expect(published).toHaveBeenCalledOnce();

    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement)
          .disabled,
      ).toBe(false),
    );
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await waitFor(() => expect(visualAttempts.size).toBe(2));
    const second = [...visualAttempts.values()][1];

    first.onResult(first.attemptId, [12, 12]);
    expect(published).toHaveBeenCalledOnce();
    second.onResult(second.attemptId, [4, 3]);
    expect(published).toHaveBeenCalledTimes(2);
    expect(
      (published.mock.calls[1][0] as CustomEvent).detail.source.featureId,
    ).toBe("second-feature");
    expect(loaderMock).toHaveBeenCalledOnce();
    window.removeEventListener(CARD_ROLL_RESULT_EVENT, published);
  });

  it("falls back once after visual loading failure and remains recoverable", async () => {
    loaderMock.mockRejectedValueOnce(new Error("physics unavailable"));
    const user = userEvent.setup();
    renderRoller();

    await user.click(screen.getByRole("button", { name: "Roll dice" }));
    await user.click(screen.getByRole("button", { name: "d8" }));
    await user.click(screen.getByRole("button", { name: "Roll" }));

    expect(
      await screen.findByText(
        "Visual dice were unavailable. The roll completed without animation.",
      ),
    ).not.toBeNull();
    expect(screen.getAllByText("1d8")).toHaveLength(2);
    expect(
      (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
  });

  it("announces the first visual load and disables duplicate submission", async () => {
    let resolveDriver!: (driver: typeof TestVisualThrow) => void;
    loaderMock.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveDriver = resolve;
      }),
    );
    const user = userEvent.setup();
    renderRoller();

    await user.click(screen.getByRole("button", { name: "Roll dice" }));
    await user.click(screen.getByRole("button", { name: "d10" }));
    await user.click(screen.getByRole("button", { name: "Roll" }));

    expect(await screen.findByText("Preparing visual dice…")).not.toBeNull();
    expect(
      (screen.getByRole("button", { name: "Roll" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    resolveDriver(TestVisualThrow);
    expect(await screen.findByTestId("visual-throw")).not.toBeNull();
  });

  it("completes once through fallback when the visual driver reports WebGL failure", async () => {
    const user = userEvent.setup();
    renderRoller();
    await user.click(screen.getByRole("button", { name: "Roll dice" }));
    await user.click(screen.getByRole("button", { name: "d20" }));
    await user.click(screen.getByRole("button", { name: "Roll" }));
    await user.click(await screen.findByRole("button", {
      name: "Fail visual throw",
    }));

    expect(
      await screen.findByText(
        "Visual dice were unavailable. The roll completed without animation.",
      ),
    ).not.toBeNull();
    expect(screen.getAllByText("1d20")).toHaveLength(2);
  });

  it("lifts above the Table ruler without loading physics", async () => {
    renderRoller();
    const toggle = screen.getByRole("button", { name: "Roll dice" });
    const shell = toggle.parentElement;
    expect(shell?.className).toContain(
      "bottom-[calc(1.25rem+env(safe-area-inset-bottom))]",
    );

    window.dispatchEvent(
      new CustomEvent(RULER_ACTIVE_EVENT, { detail: true }),
    );
    await waitFor(() =>
      expect(shell?.className).toContain(
        "bottom-[calc(7rem+env(safe-area-inset-bottom))]",
      ),
    );
    expect(loaderMock).not.toHaveBeenCalled();
  });
});
