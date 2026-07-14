import * as CANNON from "cannon-es";
import * as THREE from "three";
import { getDieDefinition } from "@/lib/dice-physics/definitions";
import {
  createDieGeometry,
  createDieShape,
} from "@/lib/dice-physics/geometry";
import {
  createDieMaterials,
  type DiePalette,
} from "@/lib/dice-physics/materials";

export type { DiePalette } from "@/lib/dice-physics/materials";
export { readUpFaceValue } from "@/lib/dice-physics/face-reading";

export interface VisualDieModel {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial[]>;
  shape: CANNON.ConvexPolyhedron;
}

export function createVisualDieModel(
  sides: number,
  palette: DiePalette,
  radius: number,
): VisualDieModel {
  const definition = getDieDefinition(sides);
  const dieRadius = radius * definition.radiusScale;
  const mesh = new THREE.Mesh(
    createDieGeometry(definition, dieRadius),
    createDieMaterials(definition, palette),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return {
    mesh,
    shape: createDieShape(definition, dieRadius),
  };
}
