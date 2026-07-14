import * as THREE from "three";

/**
 * Reads the numbered face aligned with world up. A caltrop d4 is read from the
 * face resting downward because its repeated corner labels show that value at
 * the upward apex.
 */
export function readUpFaceValue(
  mesh: THREE.Mesh<
    THREE.BufferGeometry,
    THREE.Material | THREE.Material[]
  >,
  sides: number,
): number | null {
  const normals = mesh.geometry.getAttribute("normal");
  if (!normals) return null;

  const up = new THREE.Vector3(0, sides === 4 ? -1 : 1, 0);
  const normal = new THREE.Vector3();
  let value: number | null = null;
  let closestAngle = Number.POSITIVE_INFINITY;

  for (const group of mesh.geometry.groups) {
    const materialIndex = group.materialIndex ?? 0;
    if (materialIndex < 2) continue;

    const normalIndex = group.start * 3;
    normal
      .set(
        normals.array[normalIndex],
        normals.array[normalIndex + 1],
        normals.array[normalIndex + 2],
      )
      .applyQuaternion(mesh.quaternion)
      .normalize();
    const angle = normal.angleTo(up);

    if (angle < closestAngle) {
      closestAngle = angle;
      value = materialIndex - 1;
    }
  }
  return value;
}
