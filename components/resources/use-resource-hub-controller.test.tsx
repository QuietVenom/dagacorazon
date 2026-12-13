// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  backupFixture,
  fixtureSource,
} from "@/lib/resource-transfer/__fixtures__/portable-resources";
import { useResourceHubController } from "@/components/resources/use-resource-hub-controller";
import { serializeCharacterFile } from "@/lib/player-character-transfer";
import {
  createTestPlayerCharacterDefinitions,
  createVouchedTestPlayerCharacterRecord as createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const jsonFile = (source: string) => {
  const file = new File([source], "backup.json", { type: "application/json" });
  Object.defineProperty(file, "text", {
    configurable: true,
    value: async () => source,
  });
  return file;
};

describe("Resource Hub controller", () => {
  it("reports a sequential backup partial failure without claiming rollback", async () => {
    const saveBrew = vi.fn((brew) => ({ ...brew }));
    const importSession = vi.fn().mockRejectedValueOnce(new Error("storage-full"));
    const { result } = renderHook(() =>
      useResourceHubController({ brews: [], saveBrew, importSession }),
    );

    await act(async () => {
      await result.current.handleFile(jsonFile(fixtureSource(backupFixture)));
    });

    expect(saveBrew).toHaveBeenCalledWith(
      expect.objectContaining({ id: backupFixture.brews[0].id }),
    );
    expect(result.current.status).toMatchObject({
      state: "failure",
      reason: "backup-partial-failure",
      result: {
        kind: "backup",
        restoredBrews: 1,
        restoredSessions: 0,
        failedSessions: 1,
        restoredCharacters: 0,
        failedCharacters: 0,
      },
    });
    expect(result.current.busy).toBe(false);
  });

  it("catches file-reading failures and clears busy state", async () => {
    const file = jsonFile("{}");
    Object.defineProperty(file, "text", {
      configurable: true,
      value: async () => { throw new Error("read-failed"); },
    });
    const { result } = renderHook(() =>
      useResourceHubController({
        brews: [],
        saveBrew: vi.fn(),
        importSession: vi.fn(),
      }),
    );

    act(() => {
      void result.current.handleFile(file);
    });
    await waitFor(() =>
      expect(result.current.status).toMatchObject({
        state: "failure",
        reason: "read-failed",
      }),
    );
    expect(result.current.busy).toBe(false);
  });

  describe("characters", () => {
    const setup = (names: string[] = []) => {
      const saveAll = vi.fn();
      const hook = renderHook(() =>
        useResourceHubController({
          brews: [],
          saveBrew: vi.fn(),
          importSession: vi.fn(),
          characters: {
            names,
            saveAll,
            definitions: createTestPlayerCharacterDefinitions(),
          },
        }),
      );
      return { saveAll, ...hook };
    };
    const record = createTestPlayerCharacterRecord();

    it("imports a clean character file at once as a new character", async () => {
      const { result, saveAll } = setup([record.identity.name]);
      await act(async () => {
        await result.current.handleFile(jsonFile(serializeCharacterFile(record)));
      });
      expect(saveAll).toHaveBeenCalledTimes(1);
      const [saved] = saveAll.mock.calls[0][0];
      expect(saved.id).not.toBe(record.id);
      expect(saved.identity.name).toBe("Aster Vale (2)");
      expect(saved.cards).toEqual(record.cards);
      expect(result.current.status).toMatchObject({
        state: "success",
        result: { kind: "character", name: "Aster Vale (2)", setAside: 0 },
      });
    });

    it("waits for confirmation when the file needs repair", async () => {
      const { result, saveAll } = setup();
      const file = jsonFile(JSON.stringify({ ...record, houseRules: true }));
      await act(async () => {
        await result.current.handleFile(file);
      });
      expect(saveAll).not.toHaveBeenCalled();
      expect(result.current.busy).toBe(true);
      expect(result.current.status).toMatchObject({
        state: "awaiting-confirmation",
        report: [{ kind: "unknown-field", path: "houseRules", original: true }],
      });

      act(() => result.current.confirmImport());
      expect(saveAll).toHaveBeenCalledTimes(1);
      expect(saveAll.mock.calls[0][0][0]).not.toHaveProperty("houseRules");
      expect(result.current.status).toMatchObject({
        state: "success",
        result: { kind: "character", setAside: 1 },
      });
    });

    it("asks about a card nothing vouches for and keeps it as extra when chosen", async () => {
      const stray = {
        id: "stray",
        definitionId: "domain.codex.book-of-ava",
        location: { kind: "domain", zone: "vault" },
        states: {},
      };
      const file = () =>
        jsonFile(JSON.stringify({ ...record, cards: [...record.cards, stray] }));

      const first = setup();
      await act(async () => {
        await first.result.current.handleFile(file());
      });
      expect(first.saveAll).not.toHaveBeenCalled();
      expect(first.result.current.status).toMatchObject({
        state: "awaiting-confirmation",
        report: [
          {
            kind: "unvouched-card",
            definitionId: "domain.codex.book-of-ava",
            cardInstanceId: "stray",
            keepable: true,
          },
        ],
      });
      act(() => first.result.current.confirmImport(["stray"]));
      const [kept] = first.saveAll.mock.calls[0][0];
      expect(kept.extraCards.vault).toEqual([
        { definitionId: "domain.codex.book-of-ava", cardInstanceId: "stray" },
      ]);
      expect(kept.cards.some((card: { id: string }) => card.id === "stray")).toBe(true);
      expect(first.result.current.status).toMatchObject({
        state: "success",
        result: { kind: "character", setAside: 0 },
      });

      // Without the choice, the card is left out.
      const second = setup();
      await act(async () => {
        await second.result.current.handleFile(file());
      });
      act(() => second.result.current.confirmImport());
      const [without] = second.saveAll.mock.calls[0][0];
      expect(without.extraCards.vault).toEqual([]);
      expect(without.cards.some((card: { id: string }) => card.id === "stray")).toBe(false);
      expect(second.result.current.status).toMatchObject({
        state: "success",
        result: { kind: "character", setAside: 1 },
      });
    });

    it("stores nothing when the repair is cancelled", async () => {
      const { result, saveAll } = setup();
      await act(async () => {
        await result.current.handleFile(
          jsonFile(JSON.stringify({ ...record, houseRules: true })),
        );
      });
      act(() => result.current.cancelImport());
      expect(saveAll).not.toHaveBeenCalled();
      expect(result.current.status).toEqual({ state: "idle" });
      expect(result.current.busy).toBe(false);
    });

    it("rejects a file that cannot be repaired", async () => {
      const { result, saveAll } = setup();
      await act(async () => {
        await result.current.handleFile(
          jsonFile(JSON.stringify({ ...record, schemaVersion: 99 })),
        );
      });
      expect(saveAll).not.toHaveBeenCalled();
      expect(result.current.status).toMatchObject({
        state: "failure",
        reason: expect.stringContaining("unsupported-character-version"),
      });
    });

    it("restores backup characters by ID and counts the ones that fail", async () => {
      const { result, saveAll } = setup();
      const backup = {
        format: "dagacorazon-backup",
        version: 1,
        brews: [],
        sessions: [],
        characters: [record, { ...record, level: "five" }],
      };
      await act(async () => {
        await result.current.handleFile(jsonFile(JSON.stringify(backup)));
      });
      expect(saveAll).toHaveBeenCalledWith([record]);
      expect(result.current.status).toMatchObject({
        state: "failure",
        reason: "backup-partial-failure",
        result: { restoredCharacters: 1, failedCharacters: 1 },
      });
    });

    it("restores a backup without characters as before", async () => {
      const { result, saveAll } = setup();
      await act(async () => {
        await result.current.handleFile(
          jsonFile(JSON.stringify({ format: "dagacorazon-backup", version: 1, brews: [], sessions: [] })),
        );
      });
      expect(saveAll).not.toHaveBeenCalled();
      expect(result.current.status).toMatchObject({
        state: "success",
        result: { restoredCharacters: 0, failedCharacters: 0 },
      });
    });
  });
});
