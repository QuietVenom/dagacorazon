// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import {
  LevelUpSection,
  traitsMarkedInTierElsewhere,
} from "@/components/player-character-builder/level-up-section";
import { RangerCompanionPanel } from "@/components/character-cards/ranger-companion-panel";
import {
  assessPlayerCharacter,
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  selectPrimaryClass,
  selectTransformation,
  selectFoundation,
  selectInitialDomainCard,
  selectProgressionDomainCard,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  setCharacterLevel,
  setProgressionAdvancement,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import { createRangerCompanion } from "@/lib/ranger-companion";
import {
  advancementCopy,
  levelUpCopy,
  unavailableCopy,
} from "@/components/player-character-builder/level-up-copy";
import { t, type Language } from "@/lib/i18n-core";
import { builderCopy } from "@/components/player-character-builder/copy";

afterEach(cleanup);
function recordAt(level: number, beastbound = false) {
  let record = createEmptyPlayerCharacterRecord({});
  if (beastbound) {
    record = selectPrimaryClass(record, "class.ranger");
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    record = { ...record, companion: createRangerCompanion() };
  }
  return setCharacterLevel(record, level);
}
function Editor({
  initial,
  language = "en",
  sheet = false,
}: {
  initial: PlayerCharacterRecord;
  language?: Language;
  sheet?: boolean;
}) {
  const [record, commit] = useState(initial);
  const projected = projectPlayerCharacterRecord(record, "en");
  return (
    <>
      <LevelUpSection
        record={record}
        language={language}
        assessment={assessPlayerCharacter(record)}
        selectedLevel={record.level}
        commit={commit}
        report={vi.fn()}
      />
      {sheet ? (
        <RangerCompanionPanel
          language={language}
          character={projected.character}
          companion={projected.companion}
          hasMastery={false}
          onChange={(companion) => commit({ ...record, companion })}
          onAction={vi.fn()}
        />
      ) : null}
    </>
  );
}

describe("Companion gained through Multiclass", () => {
  function seraphAt(level: number) {
    let record = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.seraph",
    );
    record = selectFoundation(
      record,
      "subclass.seraph.winged-sentinel.foundation",
    );
    record = setCharacterLevel(record, 5);
    const input = { level: 5, slot: 0 as const, sourceTier: 3 as const };
    record = startMulticlassAdvancement(record, input);
    record = selectMulticlassClass(record, {
      ...input,
      definitionId: "class.ranger",
    });
    record = selectMulticlassDomain(record, { ...input, domain: "Sage" });
    record = selectMulticlassFoundation(record, {
      ...input,
      definitionId: "subclass.ranger.beastbound.foundation",
    });
    return setCharacterLevel(
      { ...record, companion: createRangerCompanion() },
      level,
    );
  }

  it("shows no Companion step at the Level where it joins", () => {
    render(<Editor initial={seraphAt(5)} language="es" />);
    expect(
      screen.getByText(/empieza a entrenar en el nivel 6/),
    ).toBeTruthy();
    expect(
      screen.queryByText(new RegExp(t(levelUpCopy.training, "es"))),
    ).toBeNull();
    expect(
      screen.queryByText(new RegExp(t(levelUpCopy.companionExperience, "es"))),
    ).toBeNull();
  });

  it("offers one training from the next Level and lists only gained Experiences", () => {
    render(<Editor initial={seraphAt(6)} sheet />);
    expect(
      screen.getByText(new RegExp(`${t(levelUpCopy.training, "en")} · 0/1`)),
    ).toBeTruthy();
    expect(screen.queryByText(/starts training at Level/)).toBeNull();
    const sheet = document.getElementById("ranger-companion")!;
    expect(
      within(
        within(sheet).getByRole("region", { name: "Companion Experiences" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(2);
    expect(within(sheet).queryAllByRole("textbox")).toHaveLength(0);
    expect(within(sheet).getByRole("region", { name: "Training 0/1" })).toBeTruthy();
  });
});

describe("verified Level Up behavior", () => {
  function seraphAtCapacity() {
    let record = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.seraph",
    );
    record = selectFoundation(
      record,
      "subclass.seraph.winged-sentinel.foundation",
    );
    record = setCharacterLevel(record, 9);
    for (const [level, sourceTier] of [
      [2, 2],
      [3, 2],
      [5, 3],
      [6, 3],
      [8, 4],
    ] as const) {
      record = setProgressionAdvancement(record, level, 0, {
        kind: "hitPoints",
        sourceTier,
      });
    }
    return record;
  }

  it("refuses a Hit Point slot at the maximum of 12 and says why in Portuguese", () => {
    render(<Editor initial={seraphAtCapacity()} language="pt" />);
    expect(screen.getByText(/Já está no máximo de 12\./)).toBeTruthy();
    const choice = screen.getByRole("button", {
      name: `${t(levelUpCopy.add, "pt")} ${t(advancementCopy.hitPoints.name, "pt")} · Tier 4`,
    }) as HTMLButtonElement;
    expect(choice.disabled).toBe(true);
  });

  it.each(["es", "pt"] as const)("renders every step in %s", (language) => {
    render(<Editor initial={seraphAtCapacity()} language={language} />);
    for (const heading of [
      levelUpCopy.advancements,
      levelUpCopy.automatic,
      levelUpCopy.domain,
    ]) {
      expect(
        screen.getByRole("heading", {
          name: new RegExp(t(heading, language).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
        }),
      ).toBeTruthy();
    }
    expect(screen.queryByText(/Advancement slot|Choose an Advancement/)).toBeNull();
  });
});

describe("guided Level Up", () => {
  it("collapses, reopens, immediately selects and deselects numeric Advancements", () => {
    render(<Editor initial={recordAt(2)} />);
    const level = screen.getByRole("link", { name: /Level 2.*0\/4/ });
    fireEvent.click(level);
    expect(
      screen.queryByRole("heading", { name: /1 · New Experience/ }),
    ).toBeNull();
    fireEvent.click(level);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Gain a Hit Point slot · Tier 2",
      }),
    );
    // Confirming slot 1 moves the editor on to slot 2.
    expect(
      screen
        .getByRole("button", { name: /Advancement slot 2/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Advancement slot 1/ }));
    expect(
      screen.getByRole("button", {
        name: "Deselect Gain a Hit Point slot · Tier 2",
      }).textContent,
    ).toContain("Tier 2 · 1/2");
    // The option is listed once, with its description once.
    expect(
      within(
        screen.getByRole("group", { name: "Gain a Hit Point slot" }),
      ).getAllByRole("heading"),
    ).toHaveLength(1);
    expect(
      screen.getByRole("button", {
        name: /Advancement slot 1.*Gain a Hit Point slot.*complete/,
      }),
    ).not.toBeNull();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Deselect Gain a Hit Point slot · Tier 2",
      }),
    );
    expect(
      screen.getByRole("button", {
        name: "Select Gain a Hit Point slot · Tier 2",
      }).textContent,
    ).toContain("Tier 2 · 0/2");
  });

  it("saves new Experiences with a Transformation and offers them for improvement", () => {
    render(
      <Editor
        initial={selectTransformation(
          recordAt(2),
          "transformation.shapeshifter",
        )}
      />,
    );
    const input = screen.getByLabelText("New Experience (+2)");
    fireEvent.change(input, { target: { value: "Happy " } });
    expect((input as HTMLInputElement).value).toBe("Happy ");
    fireEvent.change(input, { target: { value: "Happy traveler" } });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Increase Experiences · Tier 2",
      }),
    );
    expect(
      within(screen.getByLabelText("Experience 1")).getByRole("option", {
        name: "Happy traveler",
      }),
    ).not.toBeNull();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Deselect Increase Experiences · Tier 2",
      }),
    );
    expect(screen.queryByLabelText("Experience 1")).toBeNull();
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByRole("heading", { name: "1 · New Experience · 0/1" })).not.toBeNull();
  });

  it("shows Companion subchoices only inside their selected card", () => {
    render(<Editor initial={recordAt(2, true)} />);
    expect(screen.queryByLabelText("Intelligent · Experience")).toBeNull();
    expect(screen.queryByLabelText("Vicious · Improvement")).toBeNull();
    const card = screen
      .getByRole("heading", { name: "Intelligent · 0/3" })
      .closest<HTMLElement>("div.flex")!;
    fireEvent.click(within(card).getByRole("button", { name: "Select" }));
    expect(
      within(card).getByLabelText("Intelligent · Experience"),
    ).not.toBeNull();
    expect(screen.queryByLabelText("Vicious · Improvement")).toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: "Deselect" }));
    expect(screen.queryByLabelText("Intelligent · Experience")).toBeNull();
  });

  it("highlights training and deselects on its own card even with a full budget", () => {
    render(<Editor initial={recordAt(2, true)} />);
    const card = screen.getByRole("heading", { name: "Light in the Dark · 0/1" }).closest<HTMLElement>("div.flex")!;
    fireEvent.click(within(card).getByRole("button", { name: "Select" }));
    expect(card.className).toContain("border-gold");
    const deselect = within(card).getByRole("button", { name: "Deselect" }) as HTMLButtonElement;
    expect(deselect.disabled).toBe(false);
    expect(deselect.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    fireEvent.click(deselect);
    expect(card.className).not.toContain("border-gold");
    expect(within(card).getByRole("button", { name: "Select" })).not.toBeNull();
    expect(screen.getByRole("heading", { name: /Companion · Training · 0\/1/ })).not.toBeNull();
  });

  it("keeps repeatable training selectable and correctable within its card", () => {
    render(<Editor initial={recordAt(3, true)} />);
    const card = screen.getByRole("heading", { name: "Resilient · 0/3" }).closest<HTMLElement>("div.flex")!;
    fireEvent.click(within(card).getByRole("button", { name: "Select" }));
    fireEvent.click(within(card).getByRole("button", { name: "Add another" }));
    expect(within(card).getByRole("heading", { name: "Resilient · 2/3" })).not.toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: "Deselect" }));
    expect(within(card).getByRole("heading", { name: "Resilient · 1/3" })).not.toBeNull();
  });

  it.each(["en", "es", "pt"] as const)(
    "renders ordered steps and non-mutating guidance in %s",
    (language) => {
      const record = recordAt(2);
      const commit = vi.fn();
      render(
        <LevelUpSection
          record={record}
          language={language}
          assessment={assessPlayerCharacter(record)}
          selectedLevel={2}
          commit={commit}
          report={vi.fn()}
        />,
      );
      const headings = screen
        .getAllByRole("heading")
        .map((node) => node.textContent);
      const ordered = [
        levelUpCopy.achievement,
        levelUpCopy.advancements,
        levelUpCopy.automatic,
        levelUpCopy.domain,
      ].map((copy) =>
        headings.findIndex((heading) => heading?.startsWith(t(copy, language))),
      );
      expect(ordered).toEqual([...ordered].sort((a, b) => a - b));
      expect(ordered.every((index) => index >= 0)).toBe(true);
      expect(screen.getByRole("link", { name: /0\/4/ })).not.toBeNull();
      expect(
        screen.getByText(t(levelUpCopy.proficiency, language)),
      ).not.toBeNull();
      fireEvent.click(
        screen.getByRole("button", {
          name: t(builderCopy.rulesGuide, language),
        }),
      );
      expect(screen.getByRole("dialog")).not.toBeNull();
      expect(commit).not.toHaveBeenCalled();
      fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
      expect(screen.queryByRole("dialog")).toBeNull();
    },
  );

  it("shows reached limits, prior Tier options, and two-slot reasons", () => {
    const record = recordAt(5);
    record.progression.levels[0].advancements[0] = {
      kind: "evasion",
      sourceTier: 2,
    };
    record.progression.levels[3].advancements[1] = {
      kind: "hitPoints",
      sourceTier: 3,
    };
    render(<Editor initial={record} />);
    const evasion = within(
      screen.getByRole("group", { name: "Increase Evasion" }),
    );
    expect(
      evasion.getByRole("button", { name: "Select Increase Evasion · Tier 2" })
        .textContent,
    ).toContain("Tier 2 · 1/1");
    expect(
      evasion.getByRole("button", { name: "Select Increase Evasion · Tier 3" }),
    ).toBeTruthy();
    expect(
      evasion.getByText(`Tier 2: ${unavailableCopy.limit.en}`),
    ).toBeTruthy();
    expect(
      screen.getAllByText(unavailableCopy.slots.en).length,
    ).toBeGreaterThan(0);
    expect(
      (
        screen.getAllByRole("button", {
          name: "Select Gain a Hit Point slot · Tier 2",
        })[0] as HTMLButtonElement
      ).disabled,
    ).toBe(false);
    expect(
      (
        screen.getAllByRole("button", {
          name: "Select Increase Proficiency · Tier 3",
        })[0] as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("shares Companion Experiences and training with the Sheet", () => {
    render(<Editor initial={recordAt(2, true)} sheet />);
    expect(screen.getByRole("link", { name: /Level 2.*0\/6/ })).not.toBeNull();
    const input = screen.getAllByLabelText("Experience 3 (+2)")[0];
    fireEvent.change(input, { target: { value: "Vigilant" } });
    fireEvent.blur(input);
    // The Builder owns the field; the Sheet shows the same value as text.
    expect(screen.getAllByDisplayValue("Vigilant")).toHaveLength(1);
    const sheet = document.getElementById("ranger-companion")!;
    expect(
      within(sheet).getByRole("region", { name: "Companion Experiences" })
        .textContent,
    ).toContain("Vigilant +2");
    const training = screen
      .getByRole("heading", { name: /Companion · Training · 0\/1/ })
      .closest("section")!;
    const resilient = within(training).getByRole("heading", {
      name: "Resilient · 0/3",
    }).parentElement!.parentElement!;
    fireEvent.click(within(resilient).getByRole("button", { name: "Select" }));
    expect(
      screen.getByRole("heading", { name: /Companion · Training · 1\/1/ }),
    ).not.toBeNull();
    expect(within(sheet).getByRole("region", { name: "Training 1/1" })).not.toBeNull();
    expect(within(sheet).getByText("Resilient")).not.toBeNull();
    // Training is corrected only in the Builder: the Sheet has no control.
    expect(
      within(sheet).queryByRole("button", { name: /^(Add|Remove)\b/ }),
    ).toBeNull();
  });

  it("shows no Tier Achievement at Level 3 and clears Traits automatically at Level 8", () => {
    const view = render(<Editor initial={recordAt(3)} />);
    expect(
      screen.queryByRole("heading", { name: /Tier Achievements/ }),
    ).toBeNull();
    expect(screen.getByRole("link", { name: /Level 3.*0\/3/ })).not.toBeNull();
    view.unmount();
    render(<Editor initial={recordAt(8)} />);
    expect(screen.getByText("Clear marked Traits")).not.toBeNull();
    expect(
      screen
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page"),
    ).toHaveLength(1);
  });
});

describe("Level Up totals and Level control", () => {
  it("shows marks used across Tiers, growing with each Tier", () => {
    let record = recordAt(8);
    record = setProgressionAdvancement(record, 2, 0, {
      kind: "traits",
      sourceTier: 2,
      traits: ["agility", "strength"],
    });
    const total = (level: number) => {
      cleanup();
      render(
        <LevelUpSection
          record={record}
          language="en"
          assessment={assessPlayerCharacter(record)}
          selectedLevel={level}
          commit={vi.fn()}
          report={vi.fn()}
        />,
      );
      const totals = screen.getByRole("region", {
        name: "Marks used across Tiers",
      });
      return within(totals)
        .getByText(t(advancementCopy.traits.name, "en"))
        .closest("div")!.textContent;
    };

    expect(total(2)).toContain("1/3");
    expect(total(5)).toContain("1/6");
    expect(total(8)).toContain("1/9");
  });

  it("knows which Traits another Advancement already marked in the same Tier", () => {
    const record = setProgressionAdvancement(recordAt(8), 2, 0, {
      kind: "traits",
      sourceTier: 2,
      traits: ["agility", "instinct"],
    });
    const marked = (level: number, slot: number) =>
      [...traitsMarkedInTierElsewhere(record, assessPlayerCharacter(record), level, slot)].sort();

    expect(marked(2, 1)).toEqual(["agility", "instinct"]);
    expect(marked(4, 0)).toEqual(["agility", "instinct"]);
    // The slot that holds the choice can still edit it.
    expect(marked(2, 0)).toEqual([]);
    // Marks clear at the Level 5 Tier achievement.
    expect(marked(5, 0)).toEqual([]);
  });

  it("disables already marked Traits and the Trait picked in the other field", async () => {
    const record = setProgressionAdvancement(
      setProgressionAdvancement(recordAt(8), 2, 0, {
        kind: "traits",
        sourceTier: 2,
        traits: ["agility", "instinct"],
      }),
      2,
      1,
      { kind: "traits", sourceTier: 2, traits: ["strength", "finesse"] },
    );
    render(
      <LevelUpSection
        record={record}
        language="es"
        assessment={assessPlayerCharacter(record)}
        selectedLevel={2}
        commit={vi.fn()}
        report={vi.fn()}
      />,
    );
    const second = screen.getAllByLabelText("Atributo 2").at(-1) as HTMLSelectElement;
    const disabled = [...second.options]
      .filter((option) => option.disabled)
      .map((option) => option.textContent);
    // The open editor is slot 1 (Agility + Instinct): its second field blocks
    // the Trait in its first field and the two that slot 2 already marked.
    expect(second.value).toBe("instinct");
    expect(disabled).toEqual([
      "Agilidad",
      "Fuerza · ya marcado en este Tier",
      "Fineza · ya marcado en este Tier",
    ]);
  });

  it("disables Domain Cards the character already acquired, keeping its own choice", () => {
    let record = recordAt(3, true);
    record = selectInitialDomainCard(record, 0, "domain.bone.untouchable");
    record = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.bone.ferocity",
    });
    const options = (level: number) => {
      cleanup();
      render(
        <LevelUpSection
          record={record}
          language="es"
          assessment={assessPlayerCharacter(record)}
          selectedLevel={level}
          commit={vi.fn()}
          report={vi.fn()}
        />,
      );
      const select = screen.getAllByLabelText("Carta de Dominio").at(-1) as HTMLSelectElement;
      return Object.fromEntries(
        [...select.options].map((option) => [option.value, option]),
      );
    };

    const levelThree = options(3);
    expect(levelThree["domain.bone.untouchable"].disabled).toBe(true);
    expect(levelThree["domain.bone.untouchable"].textContent).toContain("ya adquirida");
    expect(levelThree["domain.bone.ferocity"].disabled).toBe(true);
    expect(levelThree["domain.bone.deft-maneuvers"].disabled).toBe(false);

    // Level 2 holds Ferocity itself, so it stays selectable there.
    const levelTwo = options(2);
    expect(levelTwo["domain.bone.ferocity"].disabled).toBe(false);
    expect(levelTwo["domain.bone.untouchable"].disabled).toBe(true);
  });

  it("shows what the picked Domain Card does before it is confirmed", async () => {
    const record = recordAt(2, true);
    const commit = vi.fn();
    render(
      <LevelUpSection
        record={record}
        language="en"
        assessment={assessPlayerCharacter(record)}
        selectedLevel={2}
        commit={commit}
        report={vi.fn()}
      />,
    );
    const select = screen.getAllByLabelText("Domain Card").at(-1) as HTMLSelectElement;
    expect(screen.queryByRole("heading", { name: "Deft Maneuvers" })).toBeNull();

    fireEvent.change(select, { target: { value: "domain.bone.deft-maneuvers" } });

    const details = screen.getByRole("heading", { name: "Deft Maneuvers" }).closest("div")!.parentElement!;
    expect(details.textContent).toContain("Recall Cost");
    expect(details.textContent).toMatch(/mark a Stress to sprint/);
    expect(commit).not.toHaveBeenCalled();
  });

  it("acquires into the Loadout without asking and rearranges from the manager", () => {
    function Harness() {
      const [record, commit] = useState(() => recordAt(2, true));
      return (
        <LevelUpSection
          record={record}
          language="en"
          assessment={assessPlayerCharacter(record)}
          selectedLevel={2}
          commit={commit}
          report={vi.fn()}
        />
      );
    }
    render(<Harness />);
    expect(screen.queryByLabelText("Initial placement")).toBeNull();
    expect(screen.queryByLabelText("Move from Loadout if needed")).toBeNull();

    fireEvent.change(screen.getAllByLabelText("Domain Card").at(-1)!, {
      target: { value: "domain.bone.ferocity" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Confirm selection" }).at(-1)!);
    fireEvent.click(screen.getByRole("button", { name: "Manage Loadout & Vault" }));

    const dialog = within(screen.getByRole("dialog", { name: "Loadout & Vault" }));
    const loadout = () => within(dialog.getByRole("region", { name: "Loadout" }));
    const vault = () => within(dialog.getByRole("region", { name: "Vault" }));
    expect(loadout().getByText("1/5")).not.toBeNull();
    expect(vault().getByText("No cards here.")).not.toBeNull();

    // Selecting a card shows what it does and offers the move.
    fireEvent.click(loadout().getByRole("button", { name: /Ferocity/ }));
    expect(dialog.getByRole("heading", { name: "Ferocity" })).not.toBeNull();
    fireEvent.click(dialog.getByRole("button", { name: "Move to Vault" }));
    expect(vault().getByRole("button", { name: /Ferocity/ })).not.toBeNull();
    expect(dialog.getByRole("status").textContent).toBe("Ferocity moved to Vault.");
  });

  it("collapses and expands each Level module without losing its draft", () => {
    const record = recordAt(2, true);
    render(
      <LevelUpSection
        record={record}
        language="en"
        assessment={assessPlayerCharacter(record)}
        selectedLevel={2}
        commit={vi.fn()}
        report={vi.fn()}
      />,
    );
    const toggles = screen
      .getAllByRole("button", { expanded: true })
      .filter((button) => button.closest("h3"));
    expect(toggles.map((button) => button.textContent)).toEqual([
      "1 · New Experience · 0/1",
      "2 · Advancements · 0/2",
      "3 · Automatic gains",
      "4 · Domain Cards · 0/1",
      "5 · Companion · New Experience · 0/1",
      "6 · Companion · Training · 0/1",
    ]);

    const select = screen.getAllByLabelText("Domain Card").at(-1) as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "domain.bone.ferocity" } });
    const toggle = toggles.find((button) => /Domain Cards/.test(button.textContent ?? ""))!;
    const body = document.getElementById(toggle.getAttribute("aria-controls")!)!;

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(body.hidden).toBe(true);

    fireEvent.click(toggle);
    expect(body.hidden).toBe(false);
    expect(select.value).toBe("domain.bone.ferocity");
  });

  it("closes a module by itself once it is complete, and typed answers only on leaving", () => {
    function Harness() {
      const [record, commit] = useState(() => recordAt(2, true));
      return (
        <LevelUpSection
          record={record}
          language="en"
          assessment={assessPlayerCharacter(record)}
          selectedLevel={2}
          commit={commit}
          report={vi.fn()}
        />
      );
    }
    render(<Harness />);
    const expanded = (name: RegExp) =>
      screen.getByRole("button", { name }).getAttribute("aria-expanded");

    // A typed answer is complete after one letter but stays open while typing.
    const experience = screen.getByLabelText("New Experience (+2)");
    fireEvent.focus(experience);
    fireEvent.change(experience, { target: { value: "Scout" } });
    expect(expanded(/1 · New Experience · 1\/1/)).toBe("true");
    fireEvent.blur(experience);
    expect(expanded(/1 · New Experience · 1\/1/)).toBe("false");

    // A confirmed choice closes its module at once; the manager stays in reach.
    fireEvent.change(screen.getAllByLabelText("Domain Card").at(-1)!, {
      target: { value: "domain.bone.ferocity" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Confirm selection" }).at(-1)!);
    expect(expanded(/4 · Domain Cards · 1\/1/)).toBe("false");
    expect(screen.getByRole("button", { name: "Manage Loadout & Vault" })).not.toBeNull();

    // The player can reopen it.
    fireEvent.click(screen.getByRole("button", { name: /4 · Domain Cards/ }));
    expect(expanded(/4 · Domain Cards/)).toBe("true");
  });

  it("changes the Level from Level Up and reports hidden Levels", () => {
    const report = vi.fn();
    function Harness() {
      const [record, commit] = useState(recordAt(5));
      return (
        <LevelUpSection
          record={record}
          language="en"
          assessment={assessPlayerCharacter(record)}
          selectedLevel={Math.max(2, record.level)}
          commit={commit}
          report={report}
        />
      );
    }
    render(<Harness />);
    const level = screen.getByLabelText("Character's current Level") as HTMLSelectElement;
    expect(level.value).toBe("5");

    fireEvent.change(level, { target: { value: "3" } });
    expect(level.value).toBe("3");
    expect(report).toHaveBeenCalledWith("Levels 4–5 hidden and saved");
    expect(screen.getByText(/Levels 4–5 saved and hidden/)).not.toBeNull();
    expect(screen.queryByRole("link", { name: /Level 5/ })).toBeNull();

    fireEvent.change(level, { target: { value: "1" } });
    // Level 1 has nothing to level up, but the control stays to raise it again.
    expect(screen.getByLabelText("Character's current Level")).not.toBeNull();
    fireEvent.change(screen.getByLabelText("Character's current Level"), { target: { value: "5" } });
    expect(screen.queryByText(/saved and hidden/)).toBeNull();
    expect(screen.getByRole("link", { name: /Level 5/ })).not.toBeNull();
  });
});


describe("Level Up layout", () => {
  it("lists each Tier 4 option once with one choice per source Tier", () => {
    render(<Editor initial={recordAt(8)} />);
    const slot = within(
      screen.getByRole("region", { name: "Advancement slot 1" }),
    );
    expect(slot.getAllByRole("group")).toHaveLength(9);
    const traits = within(slot.getByRole("group", { name: "Increase Traits" }));
    expect(traits.getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Tier 2 · 0/3",
      "Tier 3 · 0/3",
      "Tier 4 · 0/3",
    ]);
    expect(
      screen.getAllByText(t(advancementCopy.traits.description, "en")),
    ).toHaveLength(1);
    expect(
      screen.queryByRole("heading", { name: "Advancement slot 1" }),
    ).toBeNull();
  });

  it("labels the current Level apart from the Level being edited", () => {
    const record = recordAt(10);
    render(
      <LevelUpSection
        record={record}
        language="es"
        assessment={assessPlayerCharacter(record)}
        selectedLevel={8}
        commit={vi.fn()}
        report={vi.fn()}
      />,
    );
    expect(
      (screen.getByLabelText("Nivel actual del personaje") as HTMLSelectElement)
        .value,
    ).toBe("10");
    const summary = screen
      .getByRole("heading", { name: "Nivel 8 · Tier 4" })
      .closest("section")!;
    expect(within(summary).getByText("Editando")).toBeTruthy();
    const navigation = within(
      screen.getByRole("navigation", { name: t(builderCopy.levelChoice, "es") }),
    );
    expect(navigation.getAllByRole("link")).toHaveLength(9);
    expect(
      navigation
        .getByRole("link", { name: /Nivel 8 · Tier 4/ })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("numbers the Companion steps and groups Domain Cards by Domain", () => {
    render(<Editor initial={recordAt(2, true)} />);
    expect(
      screen.getByRole("heading", { name: /^5 · Companion · New Experience/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: /^6 · Companion · Training/ }),
    ).toBeTruthy();
    const select = screen.getByLabelText(t(builderCopy.domainCard, "en"));
    expect(
      [...select.querySelectorAll("optgroup")].map((group) => group.label),
    ).toEqual(["Bone", "Sage"]);
  });
});
