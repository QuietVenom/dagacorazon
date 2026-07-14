import { describe, expect, it } from "vitest";
import {
  clearNarrativePromptResponse,
  selectPrimaryClass,
  setDescriptionDetail,
  setInitialExperience,
  setNarrativePromptResponse,
  updateCharacterIdentity,
  updateCharacterNarrative,
} from "@/lib/player-character-builder";
import {
  NARRATIVE_ANSWER_MAX_LENGTH,
  createEmptyPlayerCharacterRecord,
  migratePlayerCharacterRecord,
  parsePlayerCharacterRecord,
  projectPlayerCharacterRecord,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

const rangerBackground = (promptIndex: number) => ({
  kind: "background" as const,
  sourceClassDefinitionId: "class.ranger",
  promptIndex,
});

function ranger(): PlayerCharacterRecord {
  return selectPrimaryClass(
    createEmptyPlayerCharacterRecord({ name: "Narrative" }),
    "class.ranger",
  );
}

describe("narrative prompt responses", () => {
  it("migrates a pre-change record without parsing or losing prose", () => {
    let current = ranger();
    current = updateCharacterIdentity(current, {
      description: "  Tall.\nScarred hands. ",
    });
    current = updateCharacterNarrative(current, {
      background: "1. I left home.\n\nWhat friendly competition do we have?",
      connections: ["Mira owes me.", "Tarin: rival"],
    });
    const creation: Record<string, unknown> = { ...current.creation };
    delete creation.promptResponses;
    const identity: Record<string, unknown> = { ...current.identity };
    delete identity.descriptionDetails;
    const legacy = { ...current, schemaVersion: 8, creation, identity };

    const { record, migrated } = migratePlayerCharacterRecord(legacy);

    expect(migrated).toBe(true);
    expect(record.schemaVersion).toBe(15);
    expect(record.identity.description).toBe("  Tall.\nScarred hands. ");
    expect(record.creation.background).toBe(
      "1. I left home.\n\nWhat friendly competition do we have?",
    );
    expect(record.creation.connections).toEqual([
      "Mira owes me.",
      "Tarin: rival",
    ]);
    expect(record.creation.promptResponses).toEqual([]);
    expect(record.identity.descriptionDetails).toEqual({
      clothes: "",
      eyes: "",
      body: "",
      color: "",
      attitude: "",
    });
  });

  it("bounds guided Description phrases and rejects malformed ones", () => {
    const record = ranger();
    expect(() => setDescriptionDetail(record, "eyes", "x".repeat(121))).toThrow(
      "description-detail-too-long",
    );
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        identity: {
          ...record.identity,
          descriptionDetails: { ...record.identity.descriptionDetails, eyes: 3 },
        },
      }),
    ).toThrow("invalid-character-record");
    expect(
      projectPlayerCharacterRecord(
        setDescriptionDetail(record, "color", "obsidian"),
        "en",
      ).character.narrative?.descriptionDetails,
    ).toEqual([{ key: "color", text: "obsidian" }]);
  });

  it.each([
    ["an unknown Class", { ...rangerBackground(0), sourceClassDefinitionId: "class.nope", customQuestion: null, answer: "x" }],
    ["an out-of-range prompt", { ...rangerBackground(3), customQuestion: null, answer: "x" }],
    ["an empty response", { ...rangerBackground(0), customQuestion: null, answer: "" }],
    ["an oversized answer", { ...rangerBackground(0), customQuestion: null, answer: "x".repeat(NARRATIVE_ANSWER_MAX_LENGTH + 1) }],
    ["an unknown key", { ...rangerBackground(0), customQuestion: null, answer: "x", modifier: 2 }],
  ])("rejects %s through the recovery path", (_label, response) => {
    const record = ranger();
    const malformed = {
      ...record,
      creation: { ...record.creation, promptResponses: [response] },
    };
    expect(() => validatePlayerCharacterRecord(malformed)).toThrow(
      "invalid-character-record",
    );
  });

  it("rejects duplicate responses for the same prompt", () => {
    const record = ranger();
    const response = { ...rangerBackground(1), customQuestion: null, answer: "x" };
    expect(() =>
      validatePlayerCharacterRecord({
        ...record,
        creation: { ...record.creation, promptResponses: [response, response] },
      }),
    ).toThrow("invalid-character-record");
  });

  it("saves one partial answer with provenance and survives reload", () => {
    let record = updateCharacterNarrative(ranger(), {
      background: "A separate note.",
    });
    record = setNarrativePromptResponse(record, rangerBackground(1), {
      answer: "A bear, and my left ear.",
    });

    const reloaded = parsePlayerCharacterRecord(
      serializePlayerCharacterRecord(record),
    );
    expect(reloaded.creation.promptResponses).toEqual([
      {
        kind: "background",
        sourceClassDefinitionId: "class.ranger",
        promptIndex: 1,
        customQuestion: null,
        answer: "A bear, and my left ear.",
      },
    ]);
    expect(reloaded.creation.background).toBe("A separate note.");
  });

  it("stores a custom question and corrects one response without touching others", () => {
    let record = setInitialExperience(ranger(), 0, "Tracker");
    record = setNarrativePromptResponse(record, rangerBackground(0), {
      answer: "First",
    });
    const connection = {
      kind: "connection" as const,
      sourceClassDefinitionId: "class.ranger",
      promptIndex: 2,
    };
    record = setNarrativePromptResponse(record, connection, {
      customQuestion: "Who taught us both to fish?",
      answer: "Old Wren.",
    });
    const experiences = structuredClone(record.experiences);

    record = setNarrativePromptResponse(record, rangerBackground(0), {
      answer: "First, corrected",
    });
    expect(record.creation.promptResponses).toEqual([
      { ...rangerBackground(0), customQuestion: null, answer: "First, corrected" },
      { ...connection, customQuestion: "Who taught us both to fish?", answer: "Old Wren." },
    ]);

    record = clearNarrativePromptResponse(record, rangerBackground(0));
    expect(record.creation.promptResponses).toEqual([
      { ...connection, customQuestion: "Who taught us both to fish?", answer: "Old Wren." },
    ]);
    expect(record.experiences).toEqual(experiences);
    expect(record.experiences[0].modifier).toBe(2);
  });

  it("refuses over-length text instead of truncating it", () => {
    expect(() =>
      setNarrativePromptResponse(ranger(), rangerBackground(0), {
        answer: "x".repeat(NARRATIVE_ANSWER_MAX_LENGTH + 1),
      }),
    ).toThrow("narrative-answer-too-long");
    expect(() =>
      setNarrativePromptResponse(ranger(), rangerBackground(0), {
        customQuestion: "x".repeat(301),
      }),
    ).toThrow("narrative-question-too-long");
  });

  it("identifies a saved answer written for an earlier Class", () => {
    const wizard = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.wizard",
    );
    const record = validatePlayerCharacterRecord({
      ...wizard,
      creation: {
        ...wizard.creation,
        promptResponses: [
          { ...rangerBackground(2), customQuestion: null, answer: "The Sablewood." },
        ],
      },
    });

    expect(record.creation.promptResponses).toEqual([
      { ...rangerBackground(2), customQuestion: null, answer: "The Sablewood." },
    ]);
    const english = projectPlayerCharacterRecord(record, "en").character
      .narrative;
    expect(english?.responses).toEqual([
      {
        kind: "background",
        question:
          "You've traveled many dangerous lands, but what is the one place you refuse to go?",
        customQuestion: false,
        answer: "The Sablewood.",
        sourceClassName: "Ranger",
        currentClass: false,
      },
    ]);
  });

  it("re-resolves official questions per locale and never stores them", () => {
    const record = setNarrativePromptResponse(ranger(), rangerBackground(2), {
      answer: "The Sablewood.",
    });
    expect(JSON.stringify(record)).not.toContain("dangerous lands");

    const spanish = projectPlayerCharacterRecord(record, "es").character
      .narrative?.responses[0];
    const portuguese = projectPlayerCharacterRecord(record, "pt-br").character
      .narrative?.responses[0];
    expect(spanish?.question).toBe(
      "Has recorrido muchas tierras peligrosas, pero ¿cuál es el único lugar al que te niegas a ir?",
    );
    expect(portuguese?.question).toMatch(/^Você percorreu/);
    expect(spanish?.answer).toBe("The Sablewood.");
    expect(spanish?.currentClass).toBe(true);
  });

  it("projects suggestive prose as inert narrative only", () => {
    const plain = setInitialExperience(ranger(), 0, "Tracker");
    const before = projectPlayerCharacterRecord(plain, "en").character;
    const written = setNarrativePromptResponse(
      updateCharacterNarrative(plain, {
        background: "Take Flight",
        connections: ["Take Flight"],
      }),
      rangerBackground(0),
      { answer: "Take Flight" },
    );
    const after = projectPlayerCharacterRecord(written, "en").character;

    expect(after.features).toEqual(before.features);
    expect(after.experiences).toEqual(before.experiences);
    expect(after.modifiers).toEqual(before.modifiers);
    expect(after.narrative).toEqual({
      descriptionDetails: [],
      background: "Take Flight",
      connections: ["Take Flight"],
      responses: [expect.objectContaining({ answer: "Take Flight" })],
    });
  });
});
