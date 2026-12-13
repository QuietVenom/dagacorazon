// @vitest-environment jsdom

import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderPlayerCharacterSheet } from "@/components/test/character-sheet-fixtures";
import { PLAYER_CHARACTER_REFERENCE_RECORD, createEmptyPlayerCharacterRecord, projectPlayerCharacterRecord } from "@/lib/player-character-record";
import { applyClassEquipmentPreset, selectPrimaryClass, selectStartingEquipment } from "@/lib/player-character-builder";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";

afterEach(cleanup);

/** Shows the carried items of the Inventory tab. */
const showCarried = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(
    within(screen.getByRole("group", { name: "Item location" })).getByRole(
      "button",
      { name: /^Inventory/ },
    ),
  );
const track = (name: string) => screen.getByRole("group", { name });

describe("Player Character Sheet interactions", () => {
  it("supports controlled and uncontrolled equipment updates", async () => {
    const user = userEvent.setup();
    const onCharacterChange = vi.fn();
    const controlled = renderPlayerCharacterSheet({ onCharacterChange });
    const controlledButton = screen.getAllByRole("button", {
      name: "Unequip",
    })[0];
    controlledButton.focus();
    await user.keyboard("{Enter}");
    expect(onCharacterChange).toHaveBeenCalledOnce();
    controlled.unmount();

    renderPlayerCharacterSheet();
    const uncontrolledButton = screen.getAllByRole("button", {
      name: "Unequip",
    })[0];
    await user.click(uncontrolledButton);
    await showCarried(user);
    expect(
      screen.getAllByRole("button", { name: "Equip" }).length,
    ).toBeGreaterThan(0);
  });

  it("lists equipped items only under Equipped and marks an empty slot", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet();
    const kinds = screen.getByRole("group", { name: "Item location" });
    const count = (name: RegExp) =>
      Number(within(kinds).getByRole("button", { name }).textContent!.match(/\d+/)![0]);
    const equipped = track("Equipped items");
    const cards = within(equipped).getAllByRole("article");
    expect(cards).toHaveLength(count(/^Equipped/));
    cards.forEach((card, index) =>
      expect(card.textContent).toMatch(new RegExp(`· ${index + 1}/${cards.length}$`)),
    );
    const empty = () => equipped.querySelectorAll("[data-empty-slot]").length;
    expect(cards.length + empty()).toBe(3);
    const before = { equipped: count(/^Equipped/), carried: count(/^Inventory/), empty: empty() };
    const moved = within(cards[0]).getByRole("heading").textContent!;

    await user.click(within(cards[0]).getByRole("button", { name: "Unequip" }));
    expect(count(/^Equipped/)).toBe(before.equipped - 1);
    expect(count(/^Inventory/)).toBe(before.carried + 1);
    expect(empty()).toBe(before.empty + 1);
    expect(within(equipped).queryByRole("article", { name: moved })).toBeNull();

    await showCarried(user);
    const carried = within(track("Inventory items")).getByRole("article", { name: moved });
    expect(within(carried).getByRole("button", { name: "Equip" })).not.toBeNull();
    expect(screen.queryByRole("group", { name: "Equipped items" })).toBeNull();
  });

  it("opens an item's complete text in a floating module and returns focus on close", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet();
    await showCarried(user);
    const opener = within(track("Inventory items")).getAllByRole("button", {
      name: /^Details: /,
    })[0];
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(opener);
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("heading").textContent,
    ).toBe(opener.getAttribute("aria-label")!.replace("Details: ", ""));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("shows starting supplies, a potion, a relic, and gold without item actions", async () => {
    const user = userEvent.setup();
    const record = createEmptyPlayerCharacterRecord({ name: "Inventory" });
    record.creation.equipment.potionDefinitionId = "equipment.consumables.minor-health-potion";
    record.equipment.push({ id: "relic", definitionId: "equipment.loot.bolster-relic", equippedSlot: null });
    const projected = projectPlayerCharacterRecord(record, "en", { equipment: equipmentDefinitions });
    const onGoldChange = vi.fn();
    const onStartingSupplyRemove = vi.fn();
    renderPlayerCharacterSheet({
      character: projected.character,
      cards: [],
      onGoldChange,
      onStartingSupplyRemove,
    });
    await showCarried(user);
    const carried = within(track("Inventory items"));
    for (const name of ["Torch", "50 feet of rope", "Basic supplies", "Minor Health Potion", "Bolster Relic"]) {
      expect(carried.getByRole("article", { name: new RegExp(name) })).not.toBeNull();
    }
    expect(carried.getByRole("article", { name: "Minor Health Potion" }).textContent).toContain("1d4");
    expect(carried.getByRole("article", { name: "Bolster Relic" }).textContent).toContain(
      "+1 bonus to your Strength",
    );
    expect(screen.queryByRole("button", { name: /Use potion/ })).toBeNull();

    await user.click(carried.getByRole("button", { name: /^Remove supply: Torch/ }));
    expect(onStartingSupplyRemove).toHaveBeenCalledWith("starting-supply.torch");
    // A removed supply is not offered back on the Sheet.
    expect(screen.queryByRole("button", { name: /Restore supply/ })).toBeNull();
    expect(screen.queryByText("Starting supplies")).toBeNull();

    // Without a host that can add items, the manager is not offered.
    expect(screen.queryByRole("button", { name: "Inventory Management" })).toBeNull();

    const gold = screen.getByRole("complementary", { name: "Gold" });
    const handfuls = Number(projected.character.gold?.handfuls ?? 0);
    await user.click(within(gold).getByRole("button", { name: "Increase Handfuls" }));
    expect(onGoldChange).toHaveBeenCalledWith("handfuls", handfuls + 1);
    // A counter at 0 cannot go lower.
    expect(
      (within(gold).getByRole("button", { name: "Decrease Chests" }) as HTMLButtonElement).disabled,
    ).toBe((projected.character.gold?.chests ?? 0) === 0);
  });

  it("shows Details read-only with one link to the Builder", () => {
    const { props } = renderPlayerCharacterSheet();
    const details = document.querySelector<HTMLElement>(
      '[data-sheet-section="details"]',
    )!;
    expect(within(details).queryAllByRole("textbox")).toHaveLength(0);
    expect(
      within(details)
        .getByRole("link", { name: "Edit details in the Builder" })
        .getAttribute("href"),
    ).toBe(`/personaje/${props.character.id}/crear?section=background`);
  });

  it("keeps a carried secondary when two hands are occupied and reports the equip conflict", async () => {
    const user = userEvent.setup();
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    record = applyClassEquipmentPreset(record, "class.ranger");
    record = selectStartingEquipment(record, "secondaryWeaponId", "equipment.secondary-weapons.grappler");
    const projected = projectPlayerCharacterRecord(record, "en", { equipment: equipmentDefinitions });
    const onCharacterChange = vi.fn();
    const view = renderPlayerCharacterSheet({ character: projected.character, cards: projected.cards, onCharacterChange });

    await showCarried(user);
    const grappler = screen.getByRole("article", { name: "Grappler" });
    await user.click(within(grappler).getByRole("button", { name: "Equip" }));
    expect(screen.getByRole("alert").textContent).toMatch(/more than two hands/);
    expect(onCharacterChange).not.toHaveBeenCalled();
    view.unmount();

    const reversed = {
      ...projected.character,
      equipment: projected.character.equipment.map((item) => ({
        ...item,
        equippedSlot: item.category === "Physical Weapon" ? null : item.category === "Secondary Weapon" ? "secondary" as const : item.equippedSlot,
      })),
    };
    renderPlayerCharacterSheet({ character: reversed, cards: projected.cards, onCharacterChange });
    await showCarried(user);
    const shortbow = within(track("Inventory items")).getByRole("article", { name: "Shortbow" });
    await user.click(within(shortbow).getByRole("button", { name: "Equip" }));
    expect(screen.getByRole("alert").textContent).toMatch(/more than two hands/);
    expect(onCharacterChange).not.toHaveBeenCalled();
  });

  it("shows marked resource tracks and applies a player-confirmed resource action", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet();

    const count = (name: string) =>
      screen.getByRole("group", { name }).textContent;
    expect(count("Hit Points")).toContain("2/6");
    expect(count("Stress")).toContain("1/7");
    expect(count("Hope")).toContain("2/6");

    const markStress = screen.getByRole("button", {
      name: "Mark Stress 1",
    });
    markStress.focus();
    await user.keyboard(" ");
    expect(count("Stress")).toContain("2/7");
  });

  it("shows Details as read-only columns of labels, questions, and answers", () => {
    const base = createTestPlayerCharacter();
    renderPlayerCharacterSheet({
      tab: "details",
      character: {
        ...base,
        narrative: {
          descriptionDetails: [{ key: "eyes", text: "onyx" }],
          background: "",
          connections: [],
          responses: [
            {
              kind: "background",
              question: "Which god did you devote yourself to?",
              answer: "All of them.",
              customQuestion: false,
              currentClass: true,
              sourceClassName: "Seraph",
            },
            {
              kind: "connection",
              question: "Why do you ask me so many questions?",
              answer: "",
              customQuestion: false,
              currentClass: true,
              sourceClassName: "Seraph",
            },
          ],
        },
      },
    });
    const details = document.querySelector<HTMLElement>('[data-sheet-section="details"]')!;
    expect(within(details).queryAllByRole("textbox")).toHaveLength(0);
    const identity = within(details).getByRole("region", { name: "Identity" });
    for (const label of ["Heritage", "Class & subclass", "Pronouns", "Domains", "Eyes"]) {
      expect(within(identity).getByText(label)).not.toBeNull();
    }
    expect(within(identity).getByText("Eyes").nextElementSibling?.textContent).toBe("Onyx");

    const background = within(details).getByRole("region", { name: "Background" });
    expect(background.textContent).toContain("Which god did you devote yourself to?");
    expect(background.textContent).toContain("All of them.");
    // An unanswered question and empty free writing show a dash.
    const connections = within(details).getByRole("region", { name: "Connections" });
    const items = within(connections).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toBe("Why do you ask me so many questions?-");
    expect(items[1].textContent).toBe("Freeform writing-");
  });



  it("opens Inventory Management, filters the catalogue, and asks the host to add", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    const projected = projectPlayerCharacterRecord(
      {
        ...PLAYER_CHARACTER_REFERENCE_RECORD,
        equipment: [
          ...PLAYER_CHARACTER_REFERENCE_RECORD.equipment,
          {
            id: "added-shortsword",
            definitionId: "equipment.secondary-weapons.shortsword",
            equippedSlot: null,
          },
        ],
      },
      "en",
      { equipment: equipmentDefinitions },
    );
    renderPlayerCharacterSheet({
      character: projected.character,
      cards: [],
      inventoryManagement: {
        ownedCounts: new Map([["equipment.secondary-weapons.shortsword", 1]]),
        onAdd,
        onRemove,
      },
    });
    await showCarried(user);

    // An item the player added can be removed from its card.
    await user.click(screen.getByRole("button", { name: "Remove from inventory: Shortsword" }));
    expect(onRemove).toHaveBeenCalledWith("added-shortsword");

    const management = screen.getByRole("button", { name: "Inventory Management" });
    expect(
      screen.getByRole("group", { name: "Item location" }).parentElement!.contains(management),
    ).toBe(true);
    await user.click(management);
    const dialog = within(screen.getByRole("dialog", { name: /Inventory Management/ }));

    // The whole catalogue is long: one page at a time, and a search starts
    // again at the first page.
    const firstPage = dialog.getAllByRole("button", { pressed: false });
    expect(dialog.getByText(/^Page 1 of \d+$/)).not.toBeNull();
    expect(
      (dialog.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    await user.click(dialog.getByRole("button", { name: "Next page" }));
    expect(dialog.getByText(/^Page 2 of \d+$/)).not.toBeNull();
    expect(firstPage.length).toBeGreaterThan(0);
    await user.type(dialog.getByRole("searchbox"), "stride");
    expect(dialog.queryByText(/^Page 2 of/)).toBeNull();
    await user.click(dialog.getByRole("button", { name: /^Stride Potion/ }));
    expect(dialog.getByText("You gain a +1 bonus to your next Agility Roll.")).not.toBeNull();
    await user.click(dialog.getByRole("button", { name: "Add to inventory" }));
    expect(onAdd).toHaveBeenCalledWith("equipment.consumables.stride-potion");
    // It stays open, so several items can be added in a row.
    expect(screen.queryByRole("dialog", { name: /Inventory Management/ })).not.toBeNull();

    await user.clear(dialog.getByRole("searchbox"));
    await user.click(dialog.getByRole("button", { name: "Secondary weapon" }));
    expect(dialog.getByRole("button", { name: /^Shortsword/ }).textContent).toContain("×1");
  });

  it("adds and removes a custom object, and lists weapons before armor", async () => {
    const user = userEvent.setup();
    const onAddCustom = vi.fn();
    const onRemoveCustom = vi.fn();
    const projected = projectPlayerCharacterRecord(
      {
        ...PLAYER_CHARACTER_REFERENCE_RECORD,
        equipment: [
          // Stored armor first: the list still reads weapon, secondary, armor.
          { id: "spare-armor", definitionId: "equipment.armor.gambeson-armor", equippedSlot: null },
          { id: "spare-secondary", definitionId: "equipment.secondary-weapons.shortsword", equippedSlot: null },
          ...PLAYER_CHARACTER_REFERENCE_RECORD.equipment.map((item) => ({ ...item, equippedSlot: null })),
        ],
        customObjects: [
          { id: "donuts", kind: "custom_object" as const, name: "Bag of donuts", description: "Six, still warm." },
        ],
      },
      "en",
      { equipment: equipmentDefinitions },
    );
    renderPlayerCharacterSheet({
      character: projected.character,
      cards: [],
      inventoryManagement: {
        ownedCounts: new Map(),
        onAdd: vi.fn(),
        onRemove: vi.fn(),
        onAddCustom,
        onRemoveCustom,
      },
    });
    await showCarried(user);

    const ranks = [...document.querySelectorAll("[data-card-eyebrow]")].map((node) =>
      node.textContent?.split(" · ")[0],
    );
    const firstOf = (label: string) => ranks.indexOf(label);
    expect(firstOf("Secondary weapon")).toBeGreaterThan(-1);
    expect(firstOf("Armor")).toBeGreaterThan(firstOf("Secondary weapon"));
    expect(firstOf("Custom object")).toBeGreaterThan(firstOf("Armor"));
    expect(ranks.findIndex((label) => /weapon$/.test(label ?? "") && label !== "Secondary weapon")).toBeLessThan(
      firstOf("Secondary weapon"),
    );

    await user.click(screen.getByRole("button", { name: "Remove from inventory: Bag of donuts" }));
    expect(onRemoveCustom).toHaveBeenCalledWith("donuts");

    await user.click(screen.getByRole("button", { name: "Inventory Management" }));
    const dialog = within(screen.getByRole("dialog", { name: /Inventory Management/ }));
    await user.click(dialog.getByRole("button", { name: "New custom object" }));
    // A name is required, and the reason is said.
    await user.click(dialog.getByRole("button", { name: "Add to inventory" }));
    expect(onAddCustom).not.toHaveBeenCalled();
    expect(dialog.getByRole("alert").textContent).toBe("Write a name to add it.");
    await user.type(dialog.getByRole("textbox", { name: "Name" }), "Rusty key");
    await user.type(dialog.getByRole("textbox", { name: "Description" }), "Opens something.");
    await user.click(dialog.getByRole("button", { name: "Add to inventory" }));
    expect(onAddCustom).toHaveBeenCalledWith({ name: "Rusty key", description: "Opens something." });
    // Ready for the next one.
    expect((dialog.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("");
  });
});
