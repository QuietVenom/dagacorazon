// @vitest-environment jsdom

import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  renderCharacterCardsPanel,
  inCards,
} from "@/components/test/character-sheet-fixtures";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";

afterEach(cleanup);

describe("Character card interactions", () => {
  it("submits a bounded state correction through the public card-panel facade", async () => {
    const guardian = createCharacterCardInstance({
      id: "guardian",
      definitionId: "class.guardian",
      location: { kind: "always" },
    });
    guardian.states["unstoppable.unstoppable-use"] = {
      kind: "usage",
      used: 1,
    };
    const resolved = getCard(guardian.definitionId, "en");
    if (!resolved) throw new Error("Missing Guardian card");
    const onStateChange = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards: [guardian],
      resolvedCards: [resolved],
      onStateChange,
    });

    // The spent use is a ticked box; unticking it frees the use.
    const use = screen.getByRole("checkbox", {
      name: "Unstoppable: use 1 of 1",
    });
    expect(use.getAttribute("aria-checked")).toBe("true");
    use.focus();
    await user.keyboard("{Enter}");
    expect(onStateChange).toHaveBeenCalledWith(
      guardian.id,
      "unstoppable",
      "unstoppable-use",
      "set",
      0,
    );
  });

  it("routes shared numeric state corrections through canonical operations", async () => {
    const guardian = createCharacterCardInstance({
      id: "guardian-numeric",
      definitionId: "class.guardian",
      location: { kind: "always" },
    });
    guardian.states["unstoppable.unstoppable-die"] = {
      kind: "stepDie",
      face: 2,
    };
    const slayer = createCharacterCardInstance({
      id: "slayer-numeric",
      definitionId: "subclass.warrior.call-of-the-slayer.foundation",
      location: { kind: "always" },
    });
    slayer.states["slayer.slayer-dice"] = {
      kind: "dicePool",
      remaining: 0,
    };
    const wildSurge = createCharacterCardInstance({
      id: "surge-numeric",
      definitionId: "domain.sage.wild-surge",
      location: { kind: "domain", zone: "loadout" },
    });
    wildSurge.states["main.wild-surge-die"] = { kind: "stepDie", face: 2 };
    const thornSkin = createCharacterCardInstance({
      id: "thorn-numeric",
      definitionId: "domain.sage.thorn-skin",
      location: { kind: "domain", zone: "loadout" },
    });
    thornSkin.states["main.current-tokens"] = { kind: "tokens", value: 1 };
    const cards = [guardian, slayer, wildSurge, thornSkin];
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) {
      throw new Error("Missing numeric state fixture");
    }
    const onStateChange = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards,
      resolvedCards: resolvedCards as NonNullable<
        (typeof resolvedCards)[number]
      >[],
      onStateChange,
    });

    for (const [name, index = 0] of [
      ["Increase Unstoppable Die"],
      ["Increase Slayer Dice"],
      ["Increase Wild Surge Die", 0],
      ["Decrease Current Tokens"],
    ] as const) {
      const control = inCards(() => screen.getAllByRole("button", { name }))[index];
      if (!control) throw new Error(`Missing correction control: ${name}`);
      control.focus();
      await user.keyboard("{Enter}");
    }

    expect(onStateChange).toHaveBeenCalledWith(
      guardian.id,
      "unstoppable",
      "unstoppable-die",
      "advance",
      undefined,
    );
    expect(onStateChange).toHaveBeenCalledWith(
      slayer.id,
      "slayer",
      "slayer-dice",
      "increment",
      undefined,
    );
    expect(onStateChange).toHaveBeenCalledWith(
      wildSurge.id,
      "main",
      "wild-surge-die",
      "advance",
      undefined,
    );
    expect(onStateChange).toHaveBeenCalledWith(
      thornSkin.id,
      "main",
      "current-tokens",
      "decrement",
      undefined,
    );
  });

  it("keeps toggle, mode, selected value, and note controls semantic", async () => {
    const galapa = createCharacterCardInstance({
      id: "galapa-semantic",
      definitionId: "ancestry.galapa",
      location: { kind: "always" },
    });
    // Already retracted: turning the switch off is a plain change of its state.
    galapa.states["retract.retracted"] = { kind: "toggle", value: true };
    const elementalist = createCharacterCardInstance({
      id: "elementalist-semantic",
      definitionId: "subclass.sorcerer.elemental-origin.foundation",
      location: { kind: "always" },
    });
    const wizard = createCharacterCardInstance({
      id: "wizard-semantic",
      definitionId: "class.wizard",
      location: { kind: "always" },
    });
    const copycat = createCharacterCardInstance({
      id: "copycat-semantic",
      definitionId: "domain.grace.copycat",
      location: { kind: "domain", zone: "loadout" },
    });
    const cards = [galapa, elementalist, wizard, copycat];
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) {
      throw new Error("Missing semantic state fixture");
    }
    const onStateChange = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards,
      resolvedCards: resolvedCards as NonNullable<
        (typeof resolvedCards)[number]
      >[],
      longRestPlanning: true,
      onStateChange,
    });


    const toggle = inCards(() => screen.getByRole("switch", { name: /Retracted/ }));
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    toggle.focus();
    await user.keyboard(" ");
    expect(onStateChange).toHaveBeenCalledWith(
      galapa.id,
      "retract",
      "retracted",
      "set",
      false,
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Element" }),
      "fire",
    );
    expect(onStateChange).toHaveBeenCalledWith(
      elementalist.id,
      "elementalist",
      "element",
      "set",
      "fire",
    );

    const pattern = screen.getByRole("spinbutton", {
      name: "Strange Patterns Number",
    });
    fireEvent.change(pattern, { target: { value: "8" } });
    expect(onStateChange).toHaveBeenCalledWith(
      wizard.id,
      "strange-patterns",
      "pattern-number",
      "set",
      8,
    );

    const note = inCards(() =>
      screen.getByRole("textbox", { name: /Copied Card or Feature/ }),
    );
    note.focus();
    await user.keyboard("R");
    expect(onStateChange).toHaveBeenCalledWith(
      copycat.id,
      "main",
      "copied-feature",
      "set",
      "R",
    );
  });

  it("adds and removes stored results with keyboard-operable controls", async () => {
    const seraph = createCharacterCardInstance({
      id: "seraph-stored",
      definitionId: "class.seraph",
      location: { kind: "always" },
    });
    seraph.states["prayer-dice.prayer-dice"] = {
      kind: "storedResults",
      values: [2],
    };
    const resolved = getCard(seraph.definitionId, "en");
    if (!resolved) throw new Error("Missing stored result fixture");
    const onStateChange = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards: [seraph],
      resolvedCards: [resolved],
      onStateChange,
    });

    const remove = screen.getByRole("button", {
      name: "Remove stored Prayer Dice 2",
    });
    remove.focus();
    await user.keyboard("{Enter}");
    expect(onStateChange).toHaveBeenCalledWith(
      seraph.id,
      "prayer-dice",
      "prayer-dice",
      "spend",
      2,
    );

    const value = screen.getByRole("spinbutton", {
      name: "Add Prayer Dice",
    });
    await user.clear(value);
    await user.type(value, "4");
    const add = screen.getByRole("button", { name: "Add" });
    add.focus();
    await user.keyboard("{Enter}");
    expect(onStateChange).toHaveBeenCalledWith(
      seraph.id,
      "prayer-dice",
      "prayer-dice",
      "store",
      4,
    );
  });

  it("resets a transient token-spend amount after confirmation", async () => {
    const thornSkin = createCharacterCardInstance({
      id: "thorn-skin",
      definitionId: "domain.sage.thorn-skin",
      location: { kind: "domain", zone: "loadout" },
    });
    thornSkin.states["main.current-tokens"] = { kind: "tokens", value: 3 };
    const resolved = getCard(thornSkin.definitionId, "en");
    if (!resolved) throw new Error("Missing Thorn Skin card");
    const onExecute = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards: [thornSkin],
      resolvedCards: [resolved],
      onExecute,
    });

    await user.click(screen.getByRole("button", { name: /^Spend Tokens And Roll/ }));
    const action = screen.getByRole("group", {
      name: "Spend Tokens And Roll",
    });
    const amount = within(action).getByRole("spinbutton", {
      name: /Tokens Spent/,
    }) as HTMLInputElement;
    const initial = amount.value;
    fireEvent.change(amount, { target: { value: "2" } });
    expect(amount.value).toBe("2");
    const execute = within(action).getByRole("button", { name: "Execute" });
    execute.focus();
    await user.keyboard("{Enter}");

    expect(onExecute).toHaveBeenCalledOnce();
    // The module closes; opened again, it starts from its default amount.
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: /^Spend Tokens And Roll/ }));
    const reopened = screen.getByRole("spinbutton", {
      name: /Tokens Spent/,
    }) as HTMLInputElement;
    expect(reopened.value).toBe(initial);
    expect(initial).not.toBe("2");
  });

  it("keeps an unavailable action disabled with a visible explanation", () => {
    const thornSkin = createCharacterCardInstance({
      id: "thorn-skin-empty",
      definitionId: "domain.sage.thorn-skin",
      location: { kind: "domain", zone: "loadout" },
    });
    const resolved = getCard(thornSkin.definitionId, "en");
    if (!resolved) throw new Error("Missing Thorn Skin card");

    renderCharacterCardsPanel({
      cards: [thornSkin],
      resolvedCards: [resolved],
    });

    fireEvent.click(screen.getByRole("button", { name: /^Spend Tokens And Roll/ }));
    const action = screen.getByRole("group", {
      name: "Spend Tokens And Roll",
    });
    const execute = within(action).getByRole("button", {
      name: "Execute",
    }) as HTMLButtonElement;
    expect(execute.disabled).toBe(true);
    expect(within(action).getByRole("status").textContent).toBeTruthy();
  });

  it("selects an action alternative and submits it from the keyboard", async () => {
    const card = createCharacterCardInstance({
      id: "rousing-strike",
      definitionId: "domain.valor.rousing-strike",
      location: { kind: "domain", zone: "loadout" },
    });
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Rousing Strike card");
    const onExecute = vi.fn();
    const user = userEvent.setup();
    renderCharacterCardsPanel({
      cards: [card],
      resolvedCards: [resolved],
      onExecute,
    });

    await user.click(screen.getByRole("button", { name: "Rousing Strike" }));
    const action = within(screen.getByRole("dialog")).getByRole("group", {
      name: "Rousing Strike",
    });
    const rollAlternative = within(action).getByRole("radio", {
      name: "Roll 1d4",
    });
    rollAlternative.focus();
    await user.keyboard(" ");
    const execute = within(action).getByRole("button", { name: "Execute" });
    execute.focus();
    await user.keyboard("{Enter}");

    expect(onExecute).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceInstanceId: card.id,
        featureId: "main",
        actionId: "rousing-strike",
        alternativeId: "feature-roll",
      }),
    );
  });

  it("cancels and confirms a permanent Vault choice without making the card recallable", async () => {
    const card = createCharacterCardInstance({
      id: "vitality",
      definitionId: "domain.blade.vitality",
      location: { kind: "domain", zone: "vault" },
    });
    card.states["main.benefits"] = {
      kind: "multiSelect",
      values: ["stress-slot", "hit-point-slot"],
    };
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Vitality card");
    const onStateChange = vi.fn();
    const user = userEvent.setup();
    renderCharacterCardsPanel({
      cards: [card],
      resolvedCards: [resolved],
      onStateChange,
      restPlanning: true,
    });

    // The card states the choice; "Change" opens it for correction.
    await user.click(screen.getByRole("button", { name: /^Change/ }));
    const stress = screen.getByRole("checkbox", { name: "Stress Slot" });
    stress.focus();
    await user.keyboard(" ");
    const cancel = screen.getByRole("button", { name: "Cancel changes" });
    cancel.focus();
    await user.keyboard("{Enter}");
    expect((stress as HTMLInputElement).checked).toBe(true);

    await user.click(stress);
    await user.click(
      screen.getByRole("checkbox", { name: "Damage Thresholds" }),
    );
    const confirm = screen.getByRole("button", {
      name: "Confirm selection",
    });
    confirm.focus();
    await user.keyboard("{Enter}");
    expect(onStateChange).toHaveBeenCalledWith(
      card.id,
      "main",
      "benefits",
      "set",
      ["hit-point-slot", "damage-thresholds"],
    );
    expect(screen.queryByRole("button", { name: "Recall" })).toBeNull();
  });

  it("keeps ordinary Vault state read-only while permanent choices remain editable", () => {
    const card = createCharacterCardInstance({
      id: "thorn-skin-vault",
      definitionId: "domain.sage.thorn-skin",
      location: { kind: "domain", zone: "vault" },
    });
    card.states["main.current-tokens"] = { kind: "tokens", value: 2 };
    const resolved = getCard(card.definitionId, "en");
    if (!resolved) throw new Error("Missing Thorn Skin card");
    renderCharacterCardsPanel({
      cards: [card],
      resolvedCards: [resolved],
    });

    expect(screen.getByText("Current Tokens: 2")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Decrease Current Tokens" }),
    ).toBeNull();
  });

  it("offers the session rules of Slayer and Luckbringer as card actions", async () => {
    const slayer = createCharacterCardInstance({
      id: "slayer-session",
      definitionId: "subclass.warrior.call-of-the-slayer.foundation",
      location: { kind: "always" },
    });
    slayer.states["slayer.slayer-dice"] = { kind: "dicePool", remaining: 2 };
    const halfling = createCharacterCardInstance({
      id: "halfling-session",
      definitionId: "ancestry.halfling",
      location: { kind: "always" },
    });
    halfling.states["luckbringer.luckbringer-use"] = { kind: "usage", used: 1 };
    const cards = [slayer, halfling];
    const resolvedCards = cards.map((card) => getCard(card.definitionId, "en"));
    if (resolvedCards.some((card) => !card)) throw new Error("Missing session fixture");
    const onExecute = vi.fn();
    const user = userEvent.setup();

    renderCharacterCardsPanel({
      cards,
      resolvedCards: resolvedCards as NonNullable<(typeof resolvedCards)[number]>[],
      onExecute,
    });

    // With nothing to fill in, the action runs from its button.
    await user.click(screen.getByRole("button", { name: "Convert Slayer Dice To Hope" }));
    expect(onExecute).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceInstanceId: slayer.id,
        featureId: "slayer",
        actionId: "convert-slayer-dice-to-hope",
      }),
    );

    // The use is marked: the Hope was already taken this session.
    const luck = screen.getByRole("button", { name: "Gain Session Hope" });
    // Dimmed, with the reason: the use is spent until the player corrects it.
    expect(luck.getAttribute("aria-disabled")).toBe("true");
    expect(luck.getAttribute("title")).toBeTruthy();
    expect(
      (screen.getByRole("checkbox", { name: "Luckbringer: use 1 of 1" }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it("offers Channeling as check boxes: choosing runs its action, the chosen one clears", async () => {
    const user = userEvent.setup();
    const warden = createCharacterCardInstance({
      id: "warden",
      definitionId: "subclass.druid.warden-of-the-elements.foundation",
      location: { kind: "always" },
    });
    const channeling = {
      ...warden,
      states: {
        ...warden.states,
        "elemental-incarnation.channeling": { kind: "mode" as const, value: "fire" },
      },
    };
    const onExecute = vi.fn();
    const onStateChange = vi.fn();
    renderCharacterCardsPanel({
      cards: [channeling],
      resolvedCards: [getCard(warden.definitionId, "en")!],
      onExecute,
      onStateChange,
    });
    const group = screen.getByRole("group", { name: "Channeling" });
    // The four buttons and the drop-down are gone: one control, cost stated once.
    expect(screen.queryByRole("button", { name: /Channel Fire/ })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Channeling" })).toBeNull();
    expect(group.textContent).toContain("1 Stress");
    expect(
      within(group).getByRole("checkbox", { name: "Fire" }).getAttribute("aria-checked"),
    ).toBe("true");
    // Another element runs its own action, with its Stress.
    await user.click(within(group).getByRole("checkbox", { name: "Air" }));
    expect(onExecute).toHaveBeenCalledWith(
      expect.objectContaining({ featureId: "elemental-incarnation", actionId: "channel-air" }),
    );
    expect(onStateChange).not.toHaveBeenCalled();
    // The chosen one clears the choice: a plain change, nothing refunded.
    await user.click(within(group).getByRole("checkbox", { name: "Fire" }));
    expect(onStateChange).toHaveBeenCalledWith(
      warden.id, "elemental-incarnation", "channeling", "set", "none",
    );
    expect(onExecute).toHaveBeenCalledTimes(1);
  });
});
