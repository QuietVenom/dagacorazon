// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlayerCharacterBuilderContainer } from "@/components/player-character-builder/container";
import { PlayerCharacterSheet } from "@/components/player-character-sheet";
import {
  readCharacterRecords,
  writeCharacterRecords,
} from "@/lib/character-storage";
import {
  selectPrimaryClass,
  setInitialExperience,
  setNarrativePromptResponse,
  updateCharacterIdentity,
} from "@/lib/player-character-builder";
import {
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import type { Language } from "@/lib/i18n-core";

const navigationState = vi.hoisted(() => ({ query: "section=start" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(navigationState.query),
}));

const saved = () => readCharacterRecords(localStorage)[0];

function open(
  record: PlayerCharacterRecord,
  section: string,
  language: Language = "en",
) {
  navigationState.query = `section=${section}`;
  writeCharacterRecords(localStorage, [record]);
  return render(
    <PlayerCharacterBuilderContainer
      language={language}
      characterId={record.id}
    />,
  );
}

function write(control: HTMLElement, value: string) {
  fireEvent.change(control, { target: { value } });
  fireEvent.blur(control);
}

/** A record saved before Class changes cleared narrative: Wizard with Ranger answers. */
function withEarlierRangerAnswers(
  responses: PlayerCharacterRecord["creation"]["promptResponses"],
  patch: Partial<PlayerCharacterRecord["creation"]> = {},
) {
  const wizard = selectPrimaryClass(
    createEmptyPlayerCharacterRecord({ name: "Narrative" }),
    "class.wizard",
  );
  return validatePlayerCharacterRecord({
    ...wizard,
    creation: { ...wizard.creation, ...patch, promptResponses: responses },
  });
}

const ranger = () =>
  selectPrimaryClass(
    createEmptyPlayerCharacterRecord({ name: "Narrative" }),
    "class.ranger",
  );

describe("Builder narrative writing", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it("saves a Description before any Class and shows its save state", async () => {
    open(createEmptyPlayerCharacterRecord({}), "start");
    const description = await screen.findByLabelText("Anything else (optional)");
    const status = () =>
      document.getElementById(
        description.getAttribute("aria-describedby")!.split(" ")[0],
      )?.textContent;

    expect(status()).toBe("Optional");
    fireEvent.change(description, { target: { value: "Weathered.\nQuiet." } });
    expect(status()).toMatch(/^Unsaved/);
    fireEvent.blur(description);

    await waitFor(() =>
      expect(saved().identity.description).toBe("Weathered.\nQuiet."),
    );
    expect(status()).toBe("Saved");
    expect(saved().creation.classCardInstanceId).toBeNull();
  });

  it("answers one Ranger Background prompt independently of the others", async () => {
    open(ranger(), "background");
    write(await screen.findByLabelText("Answer to question 2"), "A bear.");

    await waitFor(() =>
      expect(saved().creation.promptResponses).toEqual([
        {
          kind: "background",
          sourceClassDefinitionId: "class.ranger",
          promptIndex: 1,
          customQuestion: null,
          answer: "A bear.",
        },
      ]),
    );
    expect(
      (screen.getByLabelText("Answer to question 1") as HTMLTextAreaElement)
        .value,
    ).toBe("");
    expect(saved().creation.background).toBe("");
  });

  it("replaces a Connection prompt with a custom question and restores the suggestion", async () => {
    open(ranger(), "connections");
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Write my own question" }))[0],
    );
    write(screen.getByLabelText("Your own question 1"), "Who taught us to fish?");
    write(screen.getByLabelText("Answer to question 1"), "Old Wren.");

    await waitFor(() =>
      expect(saved().creation.promptResponses).toEqual([
        {
          kind: "connection",
          sourceClassDefinitionId: "class.ranger",
          promptIndex: 0,
          customQuestion: "Who taught us to fish?",
          answer: "Old Wren.",
        },
      ]),
    );
    expect(screen.getByText(/What friendly competition do we have\?/)).not.toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Use the suggested question" }),
    );
    await waitFor(() =>
      expect(saved().creation.promptResponses[0].customQuestion).toBeNull(),
    );
    expect(saved().creation.promptResponses[0].answer).toBe("Old Wren.");
  });

  it("keeps earlier-Class answers correctable after a Class change", async () => {
    const record = withEarlierRangerAnswers([
      {
        kind: "background",
        sourceClassDefinitionId: "class.ranger",
        promptIndex: 2,
        customQuestion: null,
        answer: "The Sablewood.",
      },
    ]);
    open(record, "background");

    expect(
      await screen.findByText(
        "What responsibilities did your community once count on you for? How did you let them down?",
      ),
    ).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Earlier prompts" })).not.toBeNull();
    const earlier = screen.getByLabelText(
      "Answer to the earlier Ranger question",
    ) as HTMLTextAreaElement;
    expect(earlier.value).toBe("The Sablewood.");
    expect(
      (screen.getByLabelText("Answer to question 3") as HTMLTextAreaElement)
        .value,
    ).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Remove this answer" }));
    await waitFor(() => expect(saved().creation.promptResponses).toEqual([]));
    expect(screen.queryByRole("heading", { name: "Earlier prompts" })).toBeNull();
  });

  it("re-resolves prompts on locale change while keeping authored text", async () => {
    const record = setNarrativePromptResponse(
      ranger(),
      { kind: "background", sourceClassDefinitionId: "class.ranger", promptIndex: 2 },
      { answer: "The Sablewood." },
    );
    open(record, "background", "pt");

    expect(await screen.findByText(/^Você percorreu muitas terras/)).not.toBeNull();
    expect(
      (screen.getByLabelText("Resposta à pergunta 3") as HTMLTextAreaElement)
        .value,
    ).toBe("The Sablewood.");
    expect(saved()).toEqual(record);
  });

  it("shows +2 Experience slots and a guide that never mutates the record", async () => {
    let record = setInitialExperience(ranger(), 0, "Tracker");
    record = setInitialExperience(record, 1, "Lucky");
    open(record, "experiences");

    expect((await screen.findAllByLabelText("+2 modifier")).length).toBe(2);
    expect(
      (screen.getByLabelText("Second Experience") as HTMLInputElement).value,
    ).toBe("Lucky");
    expect(screen.getByText(/Assassin · Blacksmith/)).not.toBeNull();

    const trigger = screen.getByRole("button", { name: /Rules & guidance/ });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    for (const category of ["Backgrounds", "Characteristics", "Specialties", "Skills", "Phrases"]) {
      expect(within(dialog).getByText(`${category}:`)).not.toBeNull();
    }
    expect(within(dialog).getByText(/Fallen Monarch/)).not.toBeNull();
    expect(within(dialog).getByText(/spend a Hope/)).not.toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(saved()).toEqual(record);
    expect(saved().experiences.map((entry) => entry.modifier)).toEqual([2, 2]);
  });

  it("keeps unsaved writing while the Connections guide opens and closes", async () => {
    open(ranger(), "connections");
    const freeform = await screen.findByLabelText("Your connections (optional)");
    fireEvent.change(freeform, { target: { value: "Draft line" } });

    fireEvent.click(screen.getByRole("button", { name: /Rules & guidance/ }));
    expect(
      within(screen.getByRole("dialog")).getByText(/reject a suggested Connection for any reason/),
    ).not.toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Close guide" })[0]);

    expect((freeform as HTMLTextAreaElement).value).toBe("Draft line");
    expect(saved().creation.connections).toEqual([]);
  });
});

describe("guided Description", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it("saves each guided phrase independently and shows it on the Sheet", async () => {
    const record = updateCharacterIdentity(createEmptyPlayerCharacterRecord({}), {
      description: "Legacy prose.",
    });
    open(record, "start");

    expect(
      await screen.findByRole("group", { name: "Choose your description" }),
    ).not.toBeNull();
    expect(screen.getByText(/flowing, muted, natural/)).not.toBeNull();
    write(screen.getByLabelText("Eyes like"), "  winter  ");
    await waitFor(() =>
      expect(saved().identity.descriptionDetails).toEqual({
        clothes: "",
        eyes: "winter",
        body: "",
        color: "",
        attitude: "",
      }),
    );
    write(screen.getByLabelText("Attitude like"), "a watchdog");
    await waitFor(() =>
      expect(saved().identity.descriptionDetails.attitude).toBe("a watchdog"),
    );
    expect(saved().identity.description).toBe("Legacy prose.");
    expect(saved().identity.descriptionDetails.eyes).toBe("winter");

    cleanup();
    const projected = projectPlayerCharacterRecord(saved(), "es");
    render(
      <PlayerCharacterSheet
        language="es"
        character={projected.character}
        cards={[]}
        assessment={projected.assessment}
      />,
    );
    // The Sheet shows each written phrase as a short label and its value.
    expect(screen.getByText("Ojos").nextElementSibling?.textContent).toBe("Winter");
    expect(screen.getByText("Actitud").nextElementSibling?.textContent).toBe("A watchdog");
    expect(screen.queryByText("Ropa")).toBeNull();
    expect(screen.getAllByText("Legacy prose.")).toHaveLength(1);
  });

  it("localizes the guided prompts and their ideas", async () => {
    open(createEmptyPlayerCharacterRecord({}), "start", "pt");
    expect(await screen.findByLabelText("Roupas que são")).not.toBeNull();
    expect(screen.getByText(/esvoaçantes, sóbrias/)).not.toBeNull();
  });
});

describe("Sheet narrative details", () => {
  afterEach(() => cleanup());

  it("shows each authored entry once as inert text", () => {
    const base = withEarlierRangerAnswers(
      [
        {
          kind: "background",
          sourceClassDefinitionId: "class.ranger",
          promptIndex: 1,
          customQuestion: null,
          answer: "Take Flight",
        },
        {
          kind: "connection",
          sourceClassDefinitionId: "class.ranger",
          promptIndex: 0,
          customQuestion: null,
          answer: "Archery, with Mira.",
        },
      ],
      { background: "A freeform note." },
    );
    const record = updateCharacterIdentity(base, { description: "Weathered." });
    const projected = projectPlayerCharacterRecord(record, "en");

    render(
      <PlayerCharacterSheet
        language="en"
        character={projected.character}
        cards={[]}
        assessment={projected.assessment}
      />,
    );

    for (const text of ["Weathered.", "A freeform note.", "Take Flight", "Archery, with Mira."]) {
      expect(screen.getAllByText(text)).toHaveLength(1);
    }
    expect(screen.getByText("What friendly competition do we have?")).not.toBeNull();
    expect(screen.getAllByText("Earlier Ranger prompt")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /Take Flight/ })).toBeNull();
  });
});
