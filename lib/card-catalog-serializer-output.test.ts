import { mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import { rm } from "node:fs/promises";
import {
  checkArtifact,
  publishArtifacts,
} from "@/scripts/card-catalog/output.mjs";
import { serializeDocument } from "@/scripts/card-catalog/serializer.mjs";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((path) =>
      rm(path, { recursive: true, force: true }),
    ),
  );
});

describe("card catalog serialization", () => {
  it("is deterministic and preserves the canonical trailing newline", () => {
    const value = { schemaVersion: 2, cards: [{ id: "card.one" }] };
    const first = serializeDocument(value);
    const second = serializeDocument(structuredClone(value));

    expect(second).toBe(first);
    expect(first).toBe(
      '{\n  "schemaVersion": 2,\n  "cards": [\n    {\n      "id": "card.one"\n    }\n  ]\n}\n',
    );
  });
});

describe("card catalog output adapters", () => {
  it("reports missing and stale artifacts in check mode without writing", async () => {
    const root = await mkdtemp(join(tmpdir(), "dagacorazon-card-catalog-"));
    temporaryDirectories.push(root);
    const relativePath = "definitions/fixture.json";
    const path = join(root, relativePath);
    const artifacts = [{ relativePath, value: { schemaVersion: 2, cards: [] } }];

    await expect(
      publishArtifacts(artifacts, { check: true, outputRoot: root }),
    ).rejects.toThrow("Missing generated card catalog file");

    await publishArtifacts(artifacts, { outputRoot: root });
    await writeFile(path, "stale\n");
    const before = await stat(path);

    await expect(
      publishArtifacts(artifacts, { check: true, outputRoot: root }),
    ).rejects.toThrow("Stale generated card catalog file");

    expect(await readFile(path, "utf8")).toBe("stale\n");
    expect((await stat(path)).mtimeMs).toBe(before.mtimeMs);
  });

  it("accepts an artifact produced by the shared serializer", async () => {
    const root = await mkdtemp(join(tmpdir(), "dagacorazon-card-catalog-"));
    temporaryDirectories.push(root);
    const path = join(root, "fixture.json");
    const serialized = serializeDocument({ stable: true });
    await writeFile(path, serialized);

    await expect(checkArtifact(path, serialized)).resolves.toBeUndefined();
  });
});
