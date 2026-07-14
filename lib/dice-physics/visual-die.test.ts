import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  D4_FACE_CORNERS,
  getDieDefinition,
} from "@/lib/dice-physics/definitions";
import {
  createDieGeometry,
  createDieShape,
} from "@/lib/dice-physics/geometry";
import { readUpFaceValue } from "@/lib/dice-physics/face-reading";

describe("visual die model boundaries", () => {
  it("preserves every supported canonical definition and d4 corner layout", () => {
    for (const sides of [4, 6, 8, 10, 12, 20]) {
      const definition = getDieDefinition(sides);
      expect(definition.sides).toBe(sides);
      expect(definition.vertices.length).toBeGreaterThan(3);
      expect(definition.faces.filter((face) => face.at(-1)! > 0)).toHaveLength(
        sides,
      );
    }
    expect(D4_FACE_CORNERS).toEqual({
      2: [2, 4, 3],
      3: [1, 3, 4],
      4: [2, 1, 4],
      5: [1, 2, 3],
    });
  });

  it("keeps render geometry and collision faces aligned", () => {
    const definition = getDieDefinition(12);
    const geometry = createDieGeometry(
      definition,
      0.56 * definition.radiusScale,
    );
    const shape = createDieShape(
      definition,
      0.56 * definition.radiusScale,
    );
    expect(geometry.groups.filter((group) => group.materialIndex! >= 2).length)
      .toBeGreaterThanOrEqual(12);
    expect(shape.faces).toHaveLength(definition.faces.length);
  });

  it("reads ordinary dice upward and d4 dice downward", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "normal",
      new THREE.Float32BufferAttribute([
        0, 1, 0,
        0, -1, 0,
      ], 3),
    );
    geometry.addGroup(0, 1, 3);
    geometry.addGroup(1, 1, 5);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());

    expect(readUpFaceValue(mesh, 6)).toBe(2);
    expect(readUpFaceValue(mesh, 4)).toBe(4);
  });
});
