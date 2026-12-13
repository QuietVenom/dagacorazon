import { describe, expect, it } from "vitest";
import { NO_CREATOR, isCreator, readCreator, withCreator } from "@/lib/creator";
import {
  renameCanvasSessionState,
  touchCanvasSessionState,
} from "@/lib/canvas-session-operations";
import { serializeCanvasSession } from "@/lib/canvas-session-transfer";
import {
  parsePlayerCharacterRecord,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import { PLAYER_CHARACTER_RECORD_VERSION } from "@/lib/player-character-record-types";
import {
  planCharacterImport,
  serializeCharacterFile,
} from "@/lib/player-character-transfer";
import { buildBackup } from "@/lib/resource-transfer/backups";
import { serializeBrew } from "@/lib/resource-transfer/codecs";
import { sanitizeBrew } from "@/lib/resource-transfer/contracts";
import { detectResource } from "@/lib/resource-transfer/detection";
import { adversaryFixture } from "@/lib/resource-transfer/__fixtures__/portable-resources";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const USER = "550e8400-e29b-41d4-a716-446655440000";

describe("creator: who made a document", () => {
  it("is a user ID or nothing, and anything else reads as nothing", () => {
    expect(isCreator(null)).toBe(true);
    expect(isCreator(USER)).toBe(true);
    expect(isCreator("someone")).toBe(false);
    expect(readCreator(USER)).toBe(USER);
    for (const value of [undefined, "", "someone", 7, {}]) {
      expect(readCreator(value)).toBe(NO_CREATOR);
    }
    expect(withCreator({ name: "x" })).toEqual({ name: "x", creator: null });
    expect(withCreator({ name: "x", creator: USER }).creator).toBe(USER);
  });

  describe("player character", () => {
    const record = createTestPlayerCharacterRecord();

    it("is created with no creator and keeps one through a round trip", () => {
      expect(record.creator).toBeNull();
      const owned = { ...record, creator: USER };
      expect(parsePlayerCharacterRecord(serializePlayerCharacterRecord(owned)).creator).toBe(USER);
    });

    it("renames `createdBy` when a version 18 record is read", () => {
      const { creator: _creator, ...rest } = record;
      void _creator;
      const legacy = { ...rest, schemaVersion: 18, createdBy: USER };
      const upgraded = upgradePlayerCharacterRecord(legacy) as Record<string, unknown>;
      expect(upgraded.schemaVersion).toBe(PLAYER_CHARACTER_RECORD_VERSION);
      expect(upgraded.creator).toBe(USER);
      expect(upgraded).not.toHaveProperty("createdBy");
    });

    it("does not read the old name of the extra cards section", () => {
      const { creator: _creator, extraCards, ...rest } = record;
      void _creator;
      const old = "home" + "brew";
      const legacy = { ...rest, schemaVersion: 18, createdBy: null, [old]: extraCards };
      const upgraded = upgradePlayerCharacterRecord(legacy) as Record<string, unknown>;
      // Carried as it came: nothing turns it into extra cards.
      expect(upgraded).not.toHaveProperty("extraCards");
      expect(() => validatePlayerCharacterRecord(upgraded)).toThrow();
    });

    it("writes the creator at the root of the file and loads a file without one", () => {
      const file = JSON.parse(serializeCharacterFile({ ...record, creator: USER }));
      expect(file.creator).toBe(USER);
      expect(file.character.creator).toBe(USER);

      // Written by hand, or by a tool that knows nothing of the field.
      const { creator: _creator, ...bare } = record;
      void _creator;
      const definitions = createTestPlayerCharacterDefinitions();
      const plan = planCharacterImport(bare, definitions);
      expect(plan.record?.creator).toBeNull();
      // Its absence is not something to report to the player.
      expect(plan.report).toEqual(planCharacterImport(record, definitions).report);
    });
  });

  describe("Workshop resource", () => {
    it("writes the creator in the file and reads a file without one", () => {
      const exported = JSON.parse(serializeBrew({ ...adversaryFixture, creator: USER }));
      expect(exported.creator).toBe(USER);

      const { creator: _creator, ...legacy } = exported;
      void _creator;
      const detected = detectResource(JSON.stringify(legacy));
      expect(detected.kind === "brew" && detected.payload.creator).toBe(null);
    });

    it("gives a saved brew the field when it is read back", () => {
      const { creator: _creator, ...legacy } = adversaryFixture;
      void _creator;
      expect(sanitizeBrew({ ...legacy, id: "brew" }).creator).toBeNull();
      expect(sanitizeBrew({ ...legacy, id: "brew", creator: USER }).creator).toBe(USER);
    });
  });

  describe("Canvas session and backup", () => {
    const state = {
      activeSessionId: "s",
      sessions: [{ id: "s", name: "Old", createdAt: "then", updatedAt: "then" }],
    };

    it("adds the field to a stored session the next time it is written", () => {
      expect(touchCanvasSessionState(state, "s", "now").sessions[0].creator).toBeNull();
      expect(renameCanvasSessionState(state, "s", "New", "now").sessions[0].creator).toBeNull();
      const owned = { ...state, sessions: [{ ...state.sessions[0], creator: USER }] };
      expect(touchCanvasSessionState(owned, "s", "now").sessions[0].creator).toBe(USER);
    });

    it("writes the creator at the root of a session file and of a backup", async () => {
      expect((await serializeCanvasSession("Table", [])).creator).toBeNull();
      expect((await serializeCanvasSession("Table", [], USER)).creator).toBe(USER);
      expect(JSON.parse(buildBackup([], [])).creator).toBeNull();
    });
  });
});
