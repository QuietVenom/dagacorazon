// @vitest-environment jsdom

import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderCharacterCardsPanel } from "@/components/test/character-sheet-fixtures";
import { getCard } from "@/lib/card-catalog";
import {
  CardActionError,
  createCharacterCardInstance,
  enterBeastform,
  executeBeastformFeatureAction,
  executeCardAction,
} from "@/lib/card-runtime";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";

afterEach(cleanup);

const always = (id: string, definitionId: string) =>
  createCharacterCardInstance({ id, definitionId, location: { kind: "always" } });

const renderSheet = (
  hope: number,
  cards = [
    always("seraph", "class.seraph"),
    always("galapa", "ancestry.galapa"),
    always("guardian", "class.guardian"),
  ],
) => {
  const base = createTestPlayerCharacter();
  const onExecute = vi.fn();
  const onStateChange = vi.fn();
  renderCharacterCardsPanel({
    character: { ...base, marked: { ...base.marked, hope } },
    cards,
    resolvedCards: cards.map((card) => getCard(card.definitionId, "en")!),
    onExecute,
    onStateChange,
  });
  return { onExecute, onStateChange };
};

const card = (name: string) => screen.getByRole("article", { name });
const track = (name: string) => screen.getByRole("group", { name });
const showFeatures = () =>
  fireEvent.click(
    within(screen.getByRole("group", { name: "Card type" })).getByRole("button", {
      name: /^Features/,
    }),
  );

describe("cards on the Sheet", () => {
  it("offers Domain and Features with their counts and shows one carousel at a time", () => {
    const domain = createCharacterCardInstance({
      id: "whirlwind",
      definitionId: "domain.blade.whirlwind",
      location: { kind: "domain", zone: "loadout" },
    });
    renderSheet(6, [always("seraph", "class.seraph"), always("galapa", "ancestry.galapa"), domain]);
    const kinds = screen.getByRole("group", { name: "Card type" });
    const domainPill = within(kinds).getByRole("button", { name: /^Domain\s*1$/ });
    const featuresPill = within(kinds).getByRole("button", { name: /^Features\s*2$/ });
    expect(domainPill.getAttribute("aria-pressed")).toBe("true");
    expect(within(track("Active Domain Cards")).getAllByRole("article")).toHaveLength(1);
    expect(card("Whirlwind").textContent).toContain("Level");
    expect(card("Whirlwind").textContent).toMatch(/Recall \d+ · 1\/1$/);

    fireEvent.click(featuresPill);
    expect(featuresPill.getAttribute("aria-pressed")).toBe("true");
    const features = within(track("Always-active features")).getAllByRole("article");
    expect(features).toHaveLength(2);
    // Ancestry reads before Class, whatever order the record holds them in.
    expect(card("Galapa").textContent).toMatch(/Always active · 1\/2$/);
    expect(card("Seraph").textContent).toMatch(/Always active · 2\/2$/);
    expect(screen.queryByRole("article", { name: "Whirlwind" })).toBeNull();
  });

  it("renders the rules text: a list, emphasised option names, and a note, with no Markdown source", () => {
    renderSheet(6, [
      always("guardian", "class.guardian"),
      always("troubadour", "subclass.bard.troubadour.foundation"),
    ]);
    showFeatures();
    const note = card("Guardian").querySelector(".rules-text blockquote");
    expect(note?.querySelector("strong")?.textContent).toBe("Tip:");
    const songs = [...card("Troubadour — Foundation").querySelectorAll(".rules-text li em")].map((name) => name.textContent);
    expect(songs).toEqual(["Relaxing Song:", "Epic Song:", "Heartbreaking Song:"]);
    for (const name of ["Guardian", "Troubadour — Foundation"]) {
      for (const text of card(name).querySelectorAll(".rules-text")) {
        expect(text.textContent).not.toMatch(/\*|^\s*[->] |\n\s*[->] /);
      }
    }
  });

  it("shows the complete official text on the card, with nothing to open", () => {
    renderSheet(6);
    showFeatures();
    const definition = getCard("ancestry.galapa", "en")!;
    for (const feature of definition.content.features) {
      expect(card("Galapa").textContent).toContain(feature.rulesText);
      expect(within(card("Galapa")).getByRole("heading", { name: feature.name, level: 4 })).not.toBeNull();
    }
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("switch", { name: "Review mode" })).toBeNull();
  });

  it("runs a fixed-cost action with one press and names its cost", () => {
    const { onExecute } = renderSheet(6);
    showFeatures();
    fireEvent.click(
      within(card("Seraph")).getByRole("button", { name: "Life Support · 3 Hope" }),
    );
    expect(onExecute).toHaveBeenCalledTimes(1);
    expect(onExecute.mock.calls[0][0]).toMatchObject({
      sourceInstanceId: "seraph",
      featureId: "hope-life-support",
      actionId: "life-support",
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("dims a fixed cost the character cannot pay and leaves the refusal to the runtime", () => {
    const { onExecute } = renderSheet(2);
    showFeatures();
    const action = within(card("Seraph")).getByRole("button", {
      name: "Life Support · 3 Hope",
    }) as HTMLButtonElement;
    // Pressable, so the press can report the reason as a toast.
    expect(action.disabled).toBe(false);
    expect(action.getAttribute("aria-disabled")).toBe("true");
    const reason = document.getElementById(action.getAttribute("aria-describedby")!)!;
    expect(reason.textContent).not.toBe("");
    expect(action.title).toBe(reason.textContent);
    fireEvent.click(action);
    expect(onExecute).toHaveBeenCalledTimes(1);
    // The runtime refuses the same input: nothing is spent.
    expect(() => executeCardAction(onExecute.mock.calls[0][0])).toThrow(
      CardActionError,
    );
  });

  it("opens a floating module for an action that needs input and applies it only there", () => {
    const { onExecute } = renderSheet(6, [always("bard", "class.bard")]);
    showFeatures();
    const opener = within(card("Bard")).getByRole("button", { name: /Rally Die/ });
    opener.focus();
    fireEvent.click(opener);
    expect(onExecute).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.click(within(dialog).getByRole("button", { name: "Execute" }));
    expect(onExecute).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("returns focus to the action on Escape or close", () => {
    renderSheet(6, [always("bard", "class.bard")]);
    showFeatures();
    const opener = within(card("Bard")).getByRole("button", { name: /Rally Die/ });
    opener.focus();
    fireEvent.click(opener);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);

    fireEvent.click(opener);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("gives every action that answers a roll or damage its own control, never gated", () => {
    // Strange Patterns follows a Duality Roll the Sheet may never have seen.
    renderSheet(6, [always("wizard", "class.wizard")]);
    showFeatures();
    const resolve = within(card("Wizard")).getByRole("button", {
      name: /Resolve Strange Pattern/,
    }) as HTMLButtonElement;
    expect(resolve.disabled).toBe(false);
    fireEvent.click(resolve);
    expect(screen.getByRole("dialog").textContent).toContain("Resolve Strange Pattern");
  });

  it("turns a switch on through its action and corrects a bounded use on the card", () => {
    const { onStateChange, onExecute } = renderSheet(6);
    showFeatures();
    // Retract marks a Stress: the switch names the cost and runs that action,
    // and the card offers no second "Retract" button.
    const retracted = within(card("Galapa")).getByRole("switch", { name: /Retracted/ });
    expect(retracted.getAttribute("aria-checked")).toBe("false");
    expect(retracted.textContent).toContain("1 Stress");
    expect(within(card("Galapa")).queryByRole("button", { name: /Retract/ })).toBeNull();
    fireEvent.click(retracted);
    expect(onExecute).toHaveBeenCalledWith(
      expect.objectContaining({ sourceInstanceId: "galapa", featureId: "retract", actionId: "retract" }),
    );
    expect(onStateChange).not.toHaveBeenCalledWith("galapa", "retract", "retracted", "set", true);
    // The use is a box at the top right of the card, outside its controls.
    const use = within(card("Guardian")).getByRole("checkbox", {
      name: "Unstoppable: use 1 of 1",
    });
    expect(use.closest("[data-card-uses]")).not.toBeNull();
    expect(use.closest("[data-card-controls]")).toBeNull();
    fireEvent.click(use);
    expect(onStateChange).toHaveBeenCalledWith(
      "guardian",
      "unstoppable",
      "unstoppable-use",
      "set",
      1,
    );
  });

  describe("Loadout and Vault", () => {
    const domain = (id: string, zone: "loadout" | "vault") =>
      createCharacterCardInstance({
        id,
        definitionId: `domain.blade.${id}`,
        location: { kind: "domain", zone },
      });
    const renderLoadout = () =>
      renderSheet(6, [
        always("seraph", "class.seraph"),
        domain("get-back-up", "loadout"),
        domain("not-good-enough", "loadout"),
        domain("whirlwind", "loadout"),
        domain("vitality", "vault"),
      ]);

    it("numbers the Loadout cards and moves one card per press", () => {
      renderLoadout();
      const loadout = track("Active Domain Cards");
      const cards = within(loadout).getAllByRole("article");
      expect(cards).toHaveLength(3);
      cards.forEach((article, index) =>
        expect(article.textContent).toMatch(new RegExp(`· ${index + 1}/3$`)),
      );
      const scrollBy = vi.fn();
      loadout.scrollBy = scrollBy;
      Object.defineProperty(cards[0], "offsetWidth", { value: 300 });
      const controls = loadout.parentElement!.parentElement!;
      fireEvent.click(within(controls).getByRole("button", { name: "Next card" }));
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 300 });
      fireEvent.click(within(controls).getByRole("button", { name: "Previous card" }));
      expect(scrollBy).toHaveBeenLastCalledWith({ left: -300 });
    });

    it("opens the Loadout and Vault manager from the Vault's control row", () => {
      renderLoadout();
      const vaultRow = track("Domain Cards in the Vault").parentElement!.parentElement!;
      const manage = screen.getAllByRole("button", { name: "Manage Loadout & Vault" });
      expect(manage).toHaveLength(1);
      expect(vaultRow.contains(manage[0])).toBe(true);
      fireEvent.click(manage[0]);
      expect(screen.getByRole("dialog", { name: "Loadout & Vault" })).not.toBeNull();
    });

    it("offers the manager and an empty state when the Vault is empty", () => {
      renderSheet(6, [always("seraph", "class.seraph"), domain("whirlwind", "loadout")]);
      const vault = track("Domain Cards in the Vault");
      expect(within(vault).queryAllByRole("article")).toHaveLength(0);
      expect(within(vault).getByText("No cards")).not.toBeNull();
      expect(screen.queryByRole("group", { name: "Filter by domain" })).toBeNull();
      expect(screen.getByRole("button", { name: "Manage Loadout & Vault" })).not.toBeNull();
    });

    describe("Vault filters", () => {
      const vaulted = (definitionId: string) =>
        createCharacterCardInstance({
          id: definitionId,
          definitionId,
          location: { kind: "domain", zone: "vault" },
        });
      const renderVault = () =>
        renderSheet(6, [
          always("seraph", "class.seraph"),
          vaulted("domain.blade.a-soldiers-bond"),
          vaulted("domain.bone.untouchable"),
          vaulted("domain.blade.scramble"),
          vaulted("domain.bone.ferocity"),
        ]);
      const names = () =>
        within(track("Domain Cards in the Vault"))
          .queryAllByRole("article")
          .map((article) => within(article).getByRole("heading", { level: 3 }).textContent);
      const pick = (group: string, name: RegExp | string) =>
        fireEvent.click(
          within(screen.getByRole("group", { name: group })).getByRole("button", { name }),
        );
      const options = (group: string) =>
        within(screen.getByRole("group", { name: group }))
          .getAllByRole("button")
          .map((button) => button.textContent!.trim());

      it("builds the options from the Vault's own cards", () => {
        renderVault();
        // Domains in order of first appearance; levels ascending.
        expect(options("Filter by domain")).toEqual(["All", "Blade", "Bone"]);
        expect(options("Filter by level")).toEqual(["All", "1", "2", "3"]);
        expect(names()).toHaveLength(4);
      });

      it("names each Domain in the interface language and filters by it", () => {
        const base = createTestPlayerCharacter();
        const cards = [
          always("seraph", "class.seraph"),
          vaulted("domain.blade.a-soldiers-bond"),
          vaulted("domain.bone.untouchable"),
        ];
        renderCharacterCardsPanel({
          character: base,
          cards,
          resolvedCards: cards.map((card) => getCard(card.definitionId, "es")!),
          language: "es",
          onExecute: vi.fn(),
          onStateChange: vi.fn(),
        });
        const group = screen.getByRole("group", { name: "Filtrar por dominio" });
        const labels = within(group).getAllByRole("button").map((button) => button.textContent!.trim());
        expect(labels.slice(1)).toEqual(["Filo", "Hueso"]);
        fireEvent.click(within(group).getByRole("button", { name: "Hueso" }));
        const vault = track("Cartas de dominio en la Bóveda");
        expect(within(vault).getAllByRole("article")).toHaveLength(1);
        expect(within(vault).getByRole("heading", { level: 3 }).textContent).toContain(getCard("domain.bone.untouchable", "es")!.content.name);
      });

      it("combines both filters and recounts the position", () => {
        renderVault();
        pick("Filter by domain", "Bone");
        expect(names()).toEqual(["Untouchable", "Ferocity"]);
        const cards = within(track("Domain Cards in the Vault")).getAllByRole("article");
        expect(cards[0].textContent).toMatch(/· 1\/2$/);
        expect(cards[1].textContent).toMatch(/· 2\/2$/);

        pick("Filter by level", "2");
        expect(names()).toEqual(["Ferocity"]);
        expect(card("Ferocity").textContent).toMatch(/· 1\/1$/);

        pick("Filter by domain", "All");
        expect(names()).toEqual(["A Soldier’s Bond", "Ferocity"]);
      });

      it("says when no card matches and keeps the choice while the carousel changes", () => {
        renderVault();
        pick("Filter by domain", "Bone");
        pick("Filter by level", "3");
        expect(names()).toEqual([]);
        expect(
          within(track("Domain Cards in the Vault")).getByText(
            "No Vault card matches these filters.",
          ),
        ).not.toBeNull();
        // Moving to Features and back keeps both choices.
        showFeatures();
        expect(
          within(screen.getByRole("group", { name: "Filter by domain" }))
            .getByRole("button", { name: "Bone" })
            .getAttribute("aria-pressed"),
        ).toBe("true");
        expect(
          within(screen.getByRole("group", { name: "Filter by level" }))
            .getByRole("button", { name: "3" })
            .getAttribute("aria-pressed"),
        ).toBe("true");
      });
    });

    it("shows Vault cards in their own carousel, inactive", () => {
      renderLoadout();
      const vault = within(track("Domain Cards in the Vault"));
      const vitality = vault.getByRole("article", { name: "Vitality" });
      expect(vitality.textContent).toMatch(/Permanent Vault · Level \d+ · Recall \d+ · 1\/1$/);
      expect(vault.getAllByRole("article")).toHaveLength(1);
    });

    it("changes a permanent choice in a floating module from its own card", () => {
      renderLoadout();
      expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
      const vitality = card("Vitality");
      const change = within(vitality).getByRole("button", { name: /Change/ });
      // No other control on a Vault card.
      expect(within(vitality).getAllByRole("button")).toEqual([change]);
      fireEvent.click(change);
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getAllByRole("checkbox").length).toBeGreaterThan(0);
    });

    it("keeps the previous and next controls with a single card", () => {
      renderSheet(6, [always("seraph", "class.seraph"), domain("whirlwind", "loadout")]);
      expect(screen.getAllByRole("button", { name: "Next card" }).length).toBeGreaterThan(0);
    });
  });

  describe("Beastform", () => {
    const renderDruid = (inForm: boolean) => {
      const base = createTestPlayerCharacter();
      const character = {
        ...base,
        baseStats: { ...base.baseStats, level: 1, maxStress: 10 },
        marked: { ...base.marked, stress: 0, hope: 6 },
      };
      const druid = always("druid", "class.druid");
      const state = inForm
        ? enterBeastform({
            character,
            cards: [druid],
            selection: {
              definitionId: "beastform.agile-scout",
              sourceDefinitionIds: [],
              advantageIds: [],
              featureIds: [],
            },
          })
        : { character, cards: [druid] };
      const onEnterBeastform = vi.fn();
      const onLeaveBeastform = vi.fn();
      renderCharacterCardsPanel({
        character: state.character,
        cards: state.cards,
        resolvedCards: [getCard("class.druid", "en")!],
        onEnterBeastform,
        onLeaveBeastform,
        onExecuteBeastformAction: vi.fn(),
      });
      return { onEnterBeastform, onLeaveBeastform };
    };

    it("shows the form on the Druid card and takes one in a floating module", () => {
      const { onEnterBeastform } = renderDruid(false);
      showFeatures();
      const druid = card("Druid");
      expect(druid.textContent).toContain("Beastform: No form");
      // The form picker is not on the page until the module is opened.
      expect(screen.queryByText("Evolution (3 Hope)", { exact: false })).toBeNull();

      const opener = within(druid).getByRole("button", { name: /Enter form/ });
      opener.focus();
      fireEvent.click(opener);
      const dialog = screen.getByRole("dialog", { name: "Beastform" });
      expect(within(dialog).getByText("Evolution (3 Hope)", { exact: false })).not.toBeNull();
      fireEvent.click(within(dialog).getByRole("button", { name: "Enter form" }));
      expect(onEnterBeastform).toHaveBeenCalledTimes(1);
      // Confirming closes the module and returns to the card.
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(opener);
    });

    it("closes the module without changing anything when it is cancelled", () => {
      const { onEnterBeastform } = renderDruid(false);
      showFeatures();
      fireEvent.click(within(card("Druid")).getByRole("button", { name: /Enter form/ }));
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(onEnterBeastform).not.toHaveBeenCalled();
    });

    it("names the current form and leaves it with one press", () => {
      const { onLeaveBeastform } = renderDruid(true);
      showFeatures();
      const druid = card("Druid");
      expect(druid.textContent).toContain("Beastform: Agile Scout");
      fireEvent.click(within(druid).getByRole("button", { name: "Leave Beastform" }));
      expect(onLeaveBeastform).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("operates the form's actions on the card and corrects a spent use there", () => {
      const base = createTestPlayerCharacter();
      const character = {
        ...base,
        baseStats: { ...base.baseStats, level: 2, maxStress: 10 },
        marked: { ...base.marked, stress: 0, hope: 6 },
      };
      const entered = enterBeastform({
        character,
        cards: [always("druid", "class.druid")],
        selection: {
          definitionId: "beastform.winged-beast",
          sourceDefinitionIds: [],
          advantageIds: [],
          featureIds: [],
        },
      });
      const onExecuteBeastformAction = vi.fn();
      const onRestoreBeastformAction = vi.fn();
      const props = (cards: typeof entered.cards) => ({
        character: entered.character,
        cards,
        resolvedCards: [getCard("class.druid", "en")!],
        onEnterBeastform: vi.fn(),
        onLeaveBeastform: vi.fn(),
        onExecuteBeastformAction,
        onRestoreBeastformAction,
      });
      const view = renderCharacterCardsPanel(props(entered.cards));
      showFeatures();
      const use = () =>
        within(card("Druid")).getByRole("button", {
          name: "Mark Bird's-Eye View used",
        }) as HTMLButtonElement;
      expect(use().disabled).toBe(false);
      expect(within(card("Druid")).queryByRole("button", { name: /Restore use/ })).toBeNull();
      fireEvent.click(use());
      expect(onExecuteBeastformAction).toHaveBeenCalledWith("birds-eye-view", "birds-eye-view");

      // The runtime marks the use; the card then offers to restore it.
      const spent = executeBeastformFeatureAction({
        character: entered.character,
        cards: entered.cards,
        featureId: "birds-eye-view",
        actionId: "birds-eye-view",
      });
      view.unmount();
      renderCharacterCardsPanel(props(spent.cards));
      showFeatures();
      expect(use().getAttribute("aria-disabled")).toBe("true");
      expect(
        document.getElementById(use().getAttribute("aria-describedby")!)!.textContent,
      ).toBe("Use spent until the next rest");
      fireEvent.click(
        within(card("Druid")).getByRole("button", {
          name: "Restore use: Mark Bird's-Eye View used",
        }),
      );
      expect(onRestoreBeastformAction).toHaveBeenCalledWith("birds-eye-view", "birds-eye-view");
    });

    it("names the Beastform restriction on a spell's action instead of hiding it", () => {
      const base = createTestPlayerCharacter();
      const character = {
        ...base,
        baseStats: { ...base.baseStats, level: 1, maxStress: 10 },
        marked: { ...base.marked, stress: 0, hope: 6 },
      };
      const spell = createCharacterCardInstance({
        id: "cloaking-blast",
        definitionId: "domain.arcana.cloaking-blast",
        location: { kind: "domain", zone: "loadout" },
      });
      const entered = enterBeastform({
        character,
        cards: [always("druid", "class.druid"), spell],
        selection: {
          definitionId: "beastform.agile-scout",
          sourceDefinitionIds: [],
          advantageIds: [],
          featureIds: [],
        },
      });
      renderCharacterCardsPanel({
        character: entered.character,
        cards: entered.cards,
        resolvedCards: [
          getCard("class.druid", "en")!,
          getCard("domain.arcana.cloaking-blast", "en")!,
        ],
        onEnterBeastform: vi.fn(),
        onLeaveBeastform: vi.fn(),
        onExecuteBeastformAction: vi.fn(),
      });
      // The spell's switch runs its action, so the restriction is named on it.
      const cloak = within(card("Cloaking Blast")).getByRole("switch", {
        name: /Cloaked/,
      });
      expect(cloak.getAttribute("aria-disabled")).toBe("true");
      expect(
        document.getElementById(cloak.getAttribute("aria-describedby")!)!.textContent,
      ).toMatch(/Beastform/);
    });
  });
});
