// @vitest-environment jsdom

import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PHONE_LAYOUT_QUERY } from "@/lib/layout-frontier";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel } from "@/components/test/character-sheet-fixtures";
import { CardWorkspaceFeedback } from "@/components/character-cards/workspace-chrome";
import { useState } from "react";
import { PlayerCharacterSheet } from "@/components/player-character-sheet";
import {
  createCharacterCardsPanelProps,
  createPlayerCharacterSheetProps,
  renderPlayerCharacterSheet,
} from "@/components/test/character-sheet-fixtures";
import { resolveSheetTab } from "@/components/player-character-sheet/tabs";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { getCard } from "@/lib/card-catalog";
import { createCharacterCardInstance, enterBeastform } from "@/lib/card-runtime";
import type { PlayerCharacterAssessment } from "@/lib/player-character-record";

afterEach(cleanup);

const panel = (tab: string) => document.getElementById(`sheet-panel-${tab}`)!;
const active = (tab: string) => panel(tab).dataset.active === "true";

describe("Character Sheet shell", () => {
  it("falls back to Cards for unknown, unavailable, or retired tabs", () => {
    const available = ["cards", "inventory", "details"] as const;
    expect(resolveSheetTab(null, available)).toBe("cards");
    expect(resolveSheetTab("nonsense", available)).toBe("cards");
    expect(resolveSheetTab("companion", available)).toBe("cards");
    expect(resolveSheetTab("play", available)).toBe("cards");
    expect(resolveSheetTab("details", available)).toBe("details");
  });

  it("opens on Cards and shows one tab at a time", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    renderPlayerCharacterSheet({ onTabChange });
    const tabs = screen.getByRole("tablist", {
      name: "Character Sheet sections",
    });
    expect(
      within(tabs).getByRole("tab", { name: "Domain & Features" }).getAttribute("aria-selected"),
    ).toBe("true");
    expect(active("cards")).toBe(true);
    expect(active("inventory")).toBe(false);
    // Traits, attacks, and vitals are always on screen: there is no Play tab.
    expect(within(tabs).queryByRole("tab", { name: "Play" })).toBeNull();
    // No Companion tab without a Beastbound Companion.
    expect(within(tabs).queryByRole("tab", { name: "Companion" })).toBeNull();

    await user.click(within(tabs).getByRole("tab", { name: "Inventory" }));
    expect(onTabChange).toHaveBeenLastCalledWith("inventory");
    expect(active("inventory")).toBe(true);
    expect(active("cards")).toBe(false);
    expect(panel("cards").className).toContain("hidden");
  });

  it("opens the tab named by the URL and follows a later link", () => {
    const view = renderPlayerCharacterSheet({ tab: "details" });
    expect(active("details")).toBe(true);
    view.unmount();
    renderPlayerCharacterSheet({ tab: "companion" });
    expect(active("cards")).toBe(true);
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet();
    const cards = screen.getByRole("tab", { name: "Domain & Features" });
    cards.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Inventory" }),
    );
    expect(active("inventory")).toBe(true);
    await user.keyboard("{ArrowLeft}");
    expect(active("cards")).toBe(true);
  });

  it("marks and clears vitals from any tab within their bounds", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet({ tab: "inventory" });
    const state = screen.getByRole("region", { name: "Character state" });
    const stress = within(state).getByRole("group", { name: "Stress" });
    const before = stress.textContent!.match(/(\d+)\/(\d+)/)!;
    await user.click(within(stress).getByRole("button", { name: "Mark Stress" }));
    expect(stress.textContent).toContain(`${Number(before[1]) + 1}/${before[2]}`);
    expect(stress.querySelectorAll('[data-pip="marked"]')).toHaveLength(
      Number(before[1]) + 1,
    );
    await user.click(within(stress).getByRole("button", { name: "Clear Stress" }));
    expect(stress.textContent).toContain(`${before[1]}/${before[2]}`);
    // Still on the Inventory tab.
    expect(active("inventory")).toBe(true);
  });

  it("shows each vital once, in the State module", () => {
    renderPlayerCharacterSheet();
    for (const name of ["Hope", "Hit Points", "Stress", "Armor Slots"]) {
      expect(screen.getAllByRole("group", { name })).toHaveLength(1);
    }
  });

  it("disables the step that would leave the bounds", () => {
    renderPlayerCharacterSheet();
    const hope = screen.getByRole("group", { name: "Hope" });
    const [marked, total] = hope.textContent!.match(/(\d+)\/(\d+)/)!.slice(1).map(Number);
    const gain = within(hope).getByRole("button", { name: "Gain Hope" }) as HTMLButtonElement;
    const spend = within(hope).getByRole("button", { name: "Spend Hope" }) as HTMLButtonElement;
    expect(gain.disabled).toBe(marked >= total);
    expect(spend.disabled).toBe(marked <= 0);
  });

  it("shows resolved thresholds, Proficiency, level, and Experiences", () => {
    renderPlayerCharacterSheet();
    const state = screen.getByRole("region", { name: "Character state" });
    const thresholds = within(state).getByRole("region", {
      name: "Damage thresholds",
    });
    expect(thresholds.textContent).toMatch(/Minor.*Mark 1 HP.*\d+.*Major.*Mark 2 HP.*\d+.*Severe.*Mark 3 HP/);
    const proficiency = within(state).getByRole("region", {
      name: /^Proficiency: \d+ of \d+$/,
    });
    const value = Number(proficiency.getAttribute("aria-label")!.match(/: (\d+)/)![1]);
    expect(proficiency.querySelectorAll('[data-pip="marked"]')).toHaveLength(value);
    expect(state.querySelector('[data-stat-key="level"]')?.textContent).toMatch(/\d+LevelTier \d/);
    expect(
      within(state).getByRole("heading", { name: "Experiences" }),
    ).toBeTruthy();
  });

  it("shows the Traits and the Action module on every tab", () => {
    renderPlayerCharacterSheet({ tab: "details" });
    const traits = screen.getByRole("region", { name: "Character traits" });
    expect(within(traits).getAllByRole("listitem")).toHaveLength(6);
    expect(traits.querySelector('[data-stat-key="agility"]')?.textContent).toMatch(
      /^[+-−]?\d+AgilitySprint · Leap · Maneuver$/,
    );
    const action = screen.getByRole("region", {
      name: "Action module: defenses and active weapons",
    });
    expect(action.querySelector('[data-stat-key="evasion"]')?.textContent).toMatch(
      /^\d+EvasionBase value \d+/,
    );
    expect(action.querySelector('[data-stat-key="armorScore"]')).toBeTruthy();
  });

  it("shows an empty state in the Action module with no weapon equipped", () => {
    const base = createTestPlayerCharacter();
    renderPlayerCharacterSheet({
      character: {
        ...base,
        equipment: base.equipment.map((item) => ({ ...item, equippedSlot: null })),
      },
    });
    const action = screen.getByRole("region", {
      name: "Action module: defenses and active weapons",
    });
    // The Secondary slot stays, empty; the Primary one offers the unarmed
    // attack every character has (SRD: Strength or Finesse, [Proficiency]d4).
    expect(within(action).getAllByText("No item equipped")).toHaveLength(1);
    expect(action.textContent).toContain("Unarmed");
    // Only its damage: the attack is rolled from the Traits, with the Trait
    // the GM allows.
    expect(
      within(action).queryByRole("button", { name: /^Attack Roll: Unarmed/ }),
    ).toBeNull();
    expect(
      within(action).getByRole("button", { name: /^Damage Roll: Unarmed Strike/ }),
    ).toBeTruthy();
    expect(action.textContent).toContain("Primary");
    expect(action.textContent).toContain("Secondary");
  });

  it("shows each equipped weapon with its attack and damage in the Action module", () => {
    const base = createTestPlayerCharacter();
    renderPlayerCharacterSheet({
      character: {
        ...base,
        equipment: [
          {
            id: "sword",
            name: "Sword",
            category: "Physical Weapon" as const,
            equippedSlot: "primary" as const,
            trait: "strength" as const,
            range: "Melee" as const,
            damage: "d10",
            damageType: "Physical" as const,
            features: ["**Reliable:** +1 to attack rolls"],
            effects: [],
          },
        ],
      },
    });
    const action = screen.getByRole("region", {
      name: "Action module: defenses and active weapons",
    });
    const cell = within(action).getByRole("article");
    expect(within(cell).getByRole("heading", { name: "Sword" })).toBeTruthy();
    expect(cell.textContent).toContain("Primary");
    expect(cell.textContent).toMatch(/[+-]\d+Strength/);
    expect(cell.textContent).toMatch(/\dd10[^ ]*Physical/);
    expect(cell.textContent).toContain("Melee");
    expect(cell.textContent).toContain("Reliable: +1 to attack rolls");
    // The Secondary slot keeps its place, empty.
    expect(action.querySelectorAll("[data-attack-slot]")).toHaveLength(2);
    expect(within(action).getByText("No item equipped")).toBeTruthy();
  });

  it("gives Beastform the Primary slot and closes the Secondary one", () => {
    const base = createTestPlayerCharacter();
    const entered = enterBeastform({
      character: {
        ...base,
        baseStats: { ...base.baseStats, level: 2, maxStress: 10 },
        marked: { ...base.marked, stress: 0, hope: 6 },
      },
      cards: [
        createCharacterCardInstance({
          id: "druid",
          definitionId: "class.druid",
          location: { kind: "always" },
        }),
      ],
      selection: {
        definitionId: "beastform.agile-scout",
        sourceDefinitionIds: [],
        advantageIds: [],
        featureIds: [],
      },
    });
    renderPlayerCharacterSheet({
      character: entered.character,
      cards: entered.cards,
    });
    const action = screen.getByRole("region", {
      name: "Action module: defenses and active weapons",
    });
    const slots = action.querySelectorAll<HTMLElement>("[data-attack-slot]");
    expect(slots).toHaveLength(2);
    // The form's attack is in the Primary slot; no weapon is listed.
    expect(slots[0].textContent).toContain("Primary");
    expect(slots[0].textContent).toContain("Beastform attack");
    expect(within(action).getAllByRole("article")).toHaveLength(1);
    expect(slots[1].dataset.disabled).toBe("true");
    expect(slots[1].textContent).toContain(
      "Weapon attacks are unavailable while Beastform is active.",
    );
  });

  it("draws Evasion as a triangle and Armor as a shield", () => {
    renderPlayerCharacterSheet();
    const action = screen.getByRole("region", {
      name: "Action module: defenses and active weapons",
    });
    expect(
      action.querySelector('[data-stat-key="evasion"]')?.getAttribute("data-shape"),
    ).toBe("evasion");
    expect(
      action.querySelector('[data-stat-key="armorScore"]')?.getAttribute("data-shape"),
    ).toBe("armor");
  });

  it("offers one Edit character link, in the State module", () => {
    renderPlayerCharacterSheet({ editHref: "/personaje/abc/crear" });
    const links = screen.getAllByRole("link", { name: "Edit character" });
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("/personaje/abc/crear");
    expect(
      screen.getByRole("region", { name: "Character state" }).contains(links[0]),
    ).toBe(true);
  });

  it("links the build notice to the Builder from the State module", () => {
    const summary = { pending: 2, invalid: 0 } as PlayerCharacterAssessment["summary"];
    renderPlayerCharacterSheet({
      editHref: "/personaje/abc/crear",
      assessment: { nodes: [], byScope: {}, summary },
    });
    const state = screen.getByRole("region", { name: "Character state" });
    const notice = within(state).getByRole("link", {
      name: "Character choices pending",
    });
    expect(notice.getAttribute("href")).toBe("/personaje/abc/crear");
    expect(notice.textContent).toContain("2");
  });

  it("frames the tabs in the Cards area and shows the Vault in its own tab", () => {
    const vaulted = createCharacterCardInstance({
      id: "whirlwind",
      definitionId: "domain.blade.whirlwind",
      location: { kind: "domain", zone: "vault" },
    });
    renderPlayerCharacterSheet({
      tab: "vault",
      cardsContent: (
        <CharacterCardsPanel
          {...createCharacterCardsPanelProps({
            cards: [vaulted],
            resolvedCards: [getCard("domain.blade.whirlwind", "en")!],
          })}
        />
      ),
    });
    const area = screen.getByRole("region", { name: "Character cards" });
    const tabs = within(area).getByRole("tablist");
    expect(
      within(tabs).getAllByRole("tab").map((tab) => tab.textContent),
    ).toEqual(["Domain & Features", "Inventory", "Vault", "Details"]);
    expect(active("vault")).toBe(true);
    const card = within(panel("vault")).getByRole("article", { name: "Whirlwind" });
    expect(card.textContent).toMatch(/^.*Vault · Level \d+ · Recall \d+ · 1\/1$/);
    expect(within(card).queryAllByRole("button")).toHaveLength(0);
    // The manager opens with the Vault tab, beside the tabs, so the Vault's
    // filters keep their row; it is not offered from the Domain view.
    const manager = within(area).getByRole("button", {
      name: "Manage Loadout & Vault",
    });
    expect(manager.closest("#sheet-tab-actions-slot")?.className).not.toContain(
      "hidden",
    );
    expect(tabs.contains(manager)).toBe(false);
    expect(
      within(panel("cards")).queryByRole("button", { name: "Manage Loadout & Vault" }),
    ).toBeNull();
  });

  it("shows the result of an action as a toast, from any tab", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet({
      tab: "inventory",
      cardsContent: (
        <CharacterCardsPanel
          {...createCharacterCardsPanelProps({
            notice: "Card action applied.",
          })}
        />
      ),
    });
    const region = document.querySelector<HTMLElement>("[data-toast-region]")!;
    const notice = within(region).getByRole("status");
    expect(notice.textContent).toBe("Card action applied.");
    // Out of the layout: not in the State module nor in the hidden Cards tab.
    expect(
      screen.getByRole("region", { name: "Character state" }).contains(notice),
    ).toBe(false);
    expect(panel("cards").contains(notice)).toBe(false);

    await user.click(
      within(region).getByRole("button", { name: "Dismiss message" }),
    );
    expect(within(region).queryByRole("status")).toBeNull();
  });

  it("shows a refused action as a red toast that leaves by itself", () => {
    vi.useFakeTimers();
    try {
      render(
        <CardWorkspaceFeedback
          language="en"
          notice="Choose your channeling first."
          noticeKey={1}
          noticeTone="error"
          externalInstructions={[]}
        />,
      );
      const alert = screen.getByRole("alert");
      expect(alert.textContent).toBe("Choose your channeling first.");
      expect(alert.closest("[data-toast]")?.getAttribute("data-toast")).toBe(
        "error",
      );
      act(() => {
        vi.advanceTimersByTime(8000);
      });
      expect(screen.queryByRole("alert")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows a repeated message again after it was dismissed", async () => {
    const user = userEvent.setup();
    const feedback = (noticeKey: number) => (
      <CardWorkspaceFeedback
        language="en"
        notice="That use is already spent."
        noticeKey={noticeKey}
        externalInstructions={[]}
      />
    );
    const view = render(feedback(1));
    await user.click(screen.getByRole("button", { name: "Dismiss message" }));
    expect(screen.queryByRole("status")).toBeNull();
    view.rerender(feedback(2));
    expect(screen.getByRole("status").textContent).toBe(
      "That use is already spent.",
    );
  });
});

describe("Character Sheet phone layout", () => {
  const original = window.matchMedia;
  const useNarrow = () => {
    window.matchMedia = ((query: string) => ({
      matches: query === PHONE_LAYOUT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  };
  afterEach(() => {
    window.matchMedia = original;
  });

  it("opens on Action with the State block on top and a bar of five views", () => {
    useNarrow();
    renderPlayerCharacterSheet({ editHref: "/personaje/abc/crear" });
    expect(document.getElementById("sheet")!.dataset.layout).toBe("phone");
    const bar = screen.getByRole("tablist", { name: "Character Sheet sections" });
    expect(
      within(bar).getAllByRole("tab").map((tab) => tab.textContent),
    ).toEqual(["Action", "Cards", "Inventory", "Vault", "More"]);
    expect(
      within(bar).getByRole("tab", { name: "Action" }).getAttribute("aria-selected"),
    ).toBe("true");
    expect(active("action")).toBe(true);

    // Traits, defenses, Proficiency, and Experiences live in the Action view.
    const action = panel("action");
    expect(within(action).getByRole("list", { name: "Character traits" })).not.toBeNull();
    expect(action.querySelector('[data-stat-key="evasion"]')).not.toBeNull();
    expect(action.querySelector('[data-stat-key="proficiency"]')).not.toBeNull();
    expect(within(action).getByRole("heading", { name: "Experiences" })).not.toBeNull();

    // The State block keeps each vital once, with its steppers, and the links.
    const state = screen.getByRole("region", { name: "Character state" });
    for (const name of ["Hope", "HP", "Stress", "Armor"]) {
      expect(within(state).getAllByRole("group", { name })).toHaveLength(1);
    }
    expect(within(state).getByRole("button", { name: "Mark Hit Point" })).not.toBeNull();
    expect(
      within(state).getByRole("link", { name: "Edit character" }).getAttribute("href"),
    ).toBe("/personaje/abc/crear");
    expect(within(state).getByRole("region", { name: "Damage thresholds" })).not.toBeNull();
  });

  it("reaches Cards from any view when the host writes Cards as no tab in the URL", async () => {
    useNarrow();
    const user = userEvent.setup();
    // The host's behaviour: the URL names every tab but Cards.
    const Host = () => {
      const [tab, setTab] = useState<string | null>(null);
      return (
        <PlayerCharacterSheet
          {...createPlayerCharacterSheetProps({
            tab,
            onTabChange: (next) => setTab(next === "cards" ? null : next),
          })}
        />
      );
    };
    render(<Host />);
    for (const from of ["Inventory", "Vault", "More"]) {
      await user.click(screen.getByRole("tab", { name: from }));
      await user.click(screen.getByRole("tab", { name: "Cards" }));
      expect(active("cards")).toBe(true);
      expect(active("action")).toBe(false);
    }
    await user.click(screen.getByRole("tab", { name: "Action" }));
    expect(active("action")).toBe(true);
  });

  it("marks a vital from any view and switches views with the bar", async () => {
    useNarrow();
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    renderPlayerCharacterSheet({ onTabChange });
    await user.click(screen.getByRole("tab", { name: "Inventory" }));
    expect(onTabChange).toHaveBeenLastCalledWith("inventory");
    expect(active("inventory")).toBe(true);
    expect(active("action")).toBe(false);

    const stress = screen.getByRole("group", { name: "Stress" });
    const before = Number(stress.textContent!.match(/(\d+)\//)![1]);
    await user.click(within(stress).getByRole("button", { name: "Mark Stress" }));
    expect(stress.textContent).toContain(`${before + 1}/`);
    expect(active("inventory")).toBe(true);
    // Gold is a strip of three counters in this layout.
    expect(
      within(screen.getByRole("complementary", { name: "Gold" })).getAllByRole("button"),
    ).toHaveLength(6);
  });

  it("keeps Details under More and falls back to Action for an unknown tab", async () => {
    useNarrow();
    const user = userEvent.setup();
    const view = renderPlayerCharacterSheet({ tab: "details" });
    expect(active("details")).toBe(true);
    expect(
      screen.getByRole("tab", { name: "More" }).getAttribute("aria-selected"),
    ).toBe("true");
    await user.click(screen.getByRole("tab", { name: "Cards" }));
    expect(active("cards")).toBe(true);
    view.unmount();
    renderPlayerCharacterSheet({ tab: "nonsense" });
    expect(active("action")).toBe(true);
  });

  it("opens the whole identity, with the Multiclass, from the info control", async () => {
    useNarrow();
    const user = userEvent.setup();
    renderPlayerCharacterSheet({
      character: createTestPlayerCharacter({
        multiclass: [{ className: "Druid", subclass: "Warden of the Elements" }],
      }),
    });
    const state = screen.getByRole("region", { name: "Character state" });
    // No summary line under the name: the identity is behind the control.
    expect(state.textContent).not.toContain("Primal Origin");
    const info = within(state).getByRole("button", { name: "Character identity" });
    expect(info.getAttribute("aria-expanded")).toBe("false");
    expect(within(state).queryByRole("group", { name: "Character identity" })).toBeNull();

    await user.click(info);
    const bubble = within(state).getByRole("group", { name: "Character identity" });
    expect(within(bubble).getByText("Multiclass").nextElementSibling!.textContent).toBe(
      "Druid · Warden of the Elements",
    );
    expect(within(bubble).getByText("Heritage").nextElementSibling!.textContent).toBe(
      "Human · Loreborne",
    );

    await user.keyboard("{Escape}");
    expect(within(state).queryByRole("group", { name: "Character identity" })).toBeNull();
    expect(document.activeElement).toBe(info);

    // Details lists the same rows.
    const details = panel("details");
    expect(within(details).getByText("Multiclass").nextElementSibling!.textContent).toBe(
      "Druid · Warden of the Elements",
    );
  });

  it("uses the desktop layout when the window is wide", () => {
    renderPlayerCharacterSheet();
    expect(document.getElementById("sheet")!.dataset.layout).toBe("desktop");
    expect(screen.queryByRole("tab", { name: "Action" })).toBeNull();
    expect(resolveSheetTab("action", ["cards", "inventory"])).toBe("cards");
  });
});
