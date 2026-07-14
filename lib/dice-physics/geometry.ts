import * as CANNON from "cannon-es";
import * as THREE from "three";
import type { DieDefinition } from "@/lib/dice-physics/definitions";

interface ChamferedGeometry {
  vectors: THREE.Vector3[];
  faces: number[][];
}

function chamferGeometry(definition: DieDefinition): ChamferedGeometry {
  const vectors = definition.vertices.map((vertex) =>
    new THREE.Vector3().fromArray(vertex).normalize(),
  );
  const chamferVectors: THREE.Vector3[] = [];
  const chamferFaces: number[][] = [];
  const cornerFaces = vectors.map((): number[] => []);

  for (const sourceFace of definition.faces) {
    const faceLength = sourceFace.length - 1;
    const centerPoint = new THREE.Vector3();
    const face: number[] = [];

    for (let index = 0; index < faceLength; index += 1) {
      const vertexIndex = sourceFace[index];
      const vertex = vectors[vertexIndex].clone();
      centerPoint.add(vertex);
      face[index] = chamferVectors.push(vertex) - 1;
      cornerFaces[vertexIndex].push(face[index]);
    }

    centerPoint.divideScalar(faceLength);
    for (const vertexIndex of face) {
      const vertex = chamferVectors[vertexIndex];
      vertex
        .subVectors(vertex, centerPoint)
        .multiplyScalar(definition.chamfer)
        .addVectors(vertex, centerPoint);
    }
    face.push(sourceFace[faceLength]);
    chamferFaces.push(face);
  }

  for (let left = 0; left < definition.faces.length - 1; left += 1) {
    for (let right = left + 1; right < definition.faces.length; right += 1) {
      const pairs: Array<[number, number]> = [];
      let lastMatch = -1;
      for (
        let index = 0;
        index < definition.faces[left].length - 1;
        index += 1
      ) {
        const match = definition.faces[right].indexOf(
          definition.faces[left][index],
        );
        if (match >= 0 && match < definition.faces[right].length - 1) {
          if (lastMatch >= 0 && index !== lastMatch + 1) {
            pairs.unshift([left, index], [right, match]);
          } else {
            pairs.push([left, index], [right, match]);
          }
          lastMatch = index;
        }
      }
      if (pairs.length !== 4) continue;
      chamferFaces.push([
        chamferFaces[pairs[0][0]][pairs[0][1]],
        chamferFaces[pairs[1][0]][pairs[1][1]],
        chamferFaces[pairs[3][0]][pairs[3][1]],
        chamferFaces[pairs[2][0]][pairs[2][1]],
        -1,
      ]);
    }
  }

  for (const cornerFace of cornerFaces) {
    const face = [cornerFace[0]];
    let remaining = cornerFace.length - 1;
    while (remaining > 0) {
      for (
        let index = definition.faces.length;
        index < chamferFaces.length;
        index += 1
      ) {
        const currentIndex = chamferFaces[index].indexOf(
          face[face.length - 1],
        );
        if (currentIndex >= 0 && currentIndex < 4) {
          const nextIndex = currentIndex === 0 ? 3 : currentIndex - 1;
          const nextVertex = chamferFaces[index][nextIndex];
          if (cornerFace.includes(nextVertex)) {
            face.push(nextVertex);
            break;
          }
        }
      }
      remaining -= 1;
    }
    face.push(-1);
    chamferFaces.push(face);
  }

  return { vectors: chamferVectors, faces: chamferFaces };
}

export function createDieGeometry(
  definition: DieDefinition,
  radius: number,
): THREE.BufferGeometry {
  const { vectors, faces } = chamferGeometry(definition);
  const scaledVectors = vectors.map((vector) =>
    vector.clone().multiplyScalar(radius),
  );
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const cb = new THREE.Vector3();
  const ab = new THREE.Vector3();
  let faceFirstVertexIndex = 0;

  for (const face of faces) {
    const faceLength = face.length - 1;
    const angleStep = (Math.PI * 2) / faceLength;
    const materialIndex = face[faceLength] + 1;

    for (let index = 0; index < faceLength - 2; index += 1) {
      positions.push(...scaledVectors[face[0]].toArray());
      positions.push(...scaledVectors[face[index + 1]].toArray());
      positions.push(...scaledVectors[face[index + 2]].toArray());

      cb.subVectors(
        scaledVectors[face[index + 2]],
        scaledVectors[face[index + 1]],
      );
      ab.subVectors(
        scaledVectors[face[0]],
        scaledVectors[face[index + 1]],
      );
      cb.cross(ab).normalize();
      normals.push(...cb.toArray(), ...cb.toArray(), ...cb.toArray());

      uvs.push(
        (Math.cos(definition.af) + 1 + definition.tab) /
          2 /
          (1 + definition.tab),
        (Math.sin(definition.af) + 1 + definition.tab) /
          2 /
          (1 + definition.tab),
      );
      uvs.push(
        (Math.cos(angleStep * (index + 1) + definition.af) +
          1 +
          definition.tab) /
          2 /
          (1 + definition.tab),
        (Math.sin(angleStep * (index + 1) + definition.af) +
          1 +
          definition.tab) /
          2 /
          (1 + definition.tab),
      );
      uvs.push(
        (Math.cos(angleStep * (index + 2) + definition.af) +
          1 +
          definition.tab) /
          2 /
          (1 + definition.tab),
        (Math.sin(angleStep * (index + 2) + definition.af) +
          1 +
          definition.tab) /
          2 /
          (1 + definition.tab),
      );
    }

    const faceVertexCount = (faceLength - 2) * 3;
    for (let index = 0; index < faceVertexCount / 3; index += 1) {
      geometry.addGroup(faceFirstVertexIndex, 3, materialIndex);
      faceFirstVertexIndex += 3;
    }
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(normals, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createDieShape(
  definition: DieDefinition,
  radius: number,
): CANNON.ConvexPolyhedron {
  const vertices = definition.vertices.map((vertex) => {
    const normalized = new THREE.Vector3()
      .fromArray(vertex)
      .normalize()
      .multiplyScalar(radius);
    return new CANNON.Vec3(normalized.x, normalized.y, normalized.z);
  });
  const faces = definition.faces.map((face) =>
    face.slice(0, face.length - 1),
  );
  return new CANNON.ConvexPolyhedron({ vertices, faces });
}
