export interface DieDefinition {
  sides: number;
  vertices: number[][];
  faces: number[][];
  af: number;
  tab: number;
  chamfer: number;
  margin: number;
  radiusScale: number;
}

function d20Definition(): DieDefinition {
  const t = (1 + Math.sqrt(5)) / 2;
  return {
    sides: 20,
    tab: -0.2,
    af: -Math.PI / 8,
    chamfer: 0.955,
    radiusScale: 1,
    margin: 1,
    vertices: [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ],
    faces: [
      [0, 11, 5, 1], [0, 5, 1, 2], [0, 1, 7, 3], [0, 7, 10, 4],
      [0, 10, 11, 5], [1, 5, 9, 6], [5, 11, 4, 7], [11, 10, 2, 8],
      [10, 7, 6, 9], [7, 1, 8, 10], [3, 9, 4, 11], [3, 4, 2, 12],
      [3, 2, 6, 13], [3, 6, 8, 14], [3, 8, 9, 15], [4, 9, 5, 16],
      [2, 4, 11, 17], [6, 2, 10, 18], [8, 6, 7, 19], [9, 8, 1, 20],
    ],
  };
}

function d12Definition(): DieDefinition {
  const p = (1 + Math.sqrt(5)) / 2;
  const q = 1 / p;
  return {
    sides: 12,
    tab: 0.2,
    af: -Math.PI / 8,
    chamfer: 0.968,
    radiusScale: 0.95,
    margin: 1,
    vertices: [
      [0, q, p], [0, q, -p], [0, -q, p], [0, -q, -p],
      [p, 0, q], [p, 0, -q], [-p, 0, q], [-p, 0, -q],
      [q, p, 0], [q, -p, 0], [-q, p, 0], [-q, -p, 0],
      [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
      [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
    ],
    faces: [
      [2, 14, 4, 12, 0, 1], [15, 9, 11, 19, 3, 2],
      [16, 10, 17, 7, 6, 3], [6, 7, 19, 11, 18, 4],
      [6, 18, 2, 0, 16, 5], [18, 11, 9, 14, 2, 6],
      [1, 17, 10, 8, 13, 7], [1, 13, 5, 15, 3, 8],
      [13, 8, 12, 4, 5, 9], [5, 4, 14, 9, 15, 10],
      [0, 12, 8, 10, 16, 11], [3, 19, 7, 17, 1, 12],
    ],
  };
}

function d10Definition(): DieDefinition {
  const vertices: number[][] = [];
  for (let index = 0, angle = 0; index < 10; index += 1, angle += (Math.PI * 2) / 10) {
    vertices.push([
      Math.cos(angle),
      Math.sin(angle),
      0.105 * (index % 2 ? 1 : -1),
    ]);
  }
  vertices.push([0, 0, -1], [0, 0, 1]);
  return {
    sides: 10,
    tab: 0,
    af: (-Math.PI * 6) / 5,
    chamfer: 0.945,
    radiusScale: 0.96,
    margin: 1,
    vertices,
    faces: [
      [5, 7, 11, 1], [4, 2, 10, 2], [1, 3, 11, 3], [0, 8, 10, 4],
      [7, 9, 11, 5], [8, 6, 10, 6], [9, 1, 11, 7], [2, 0, 10, 8],
      [3, 5, 11, 9], [6, 4, 10, 10], [1, 0, 2, -1], [1, 2, 3, -1],
      [3, 2, 4, -1], [3, 4, 5, -1], [5, 4, 6, -1], [5, 6, 7, -1],
      [7, 6, 8, -1], [7, 8, 9, -1], [9, 8, 0, -1], [9, 0, 1, -1],
    ],
  };
}

function d8Definition(): DieDefinition {
  return {
    sides: 8,
    tab: 0,
    af: -Math.PI / 8,
    chamfer: 0.965,
    radiusScale: 1,
    margin: 1.2,
    vertices: [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0],
      [0, -1, 0], [0, 0, 1], [0, 0, -1],
    ],
    faces: [
      [0, 2, 4, 1], [0, 4, 3, 2], [0, 3, 5, 3], [0, 5, 2, 4],
      [1, 3, 4, 5], [1, 4, 2, 6], [1, 2, 5, 7], [1, 5, 3, 8],
    ],
  };
}

function d6Definition(): DieDefinition {
  return {
    sides: 6,
    tab: 0.1,
    af: Math.PI / 4,
    chamfer: 0.96,
    radiusScale: 0.94,
    margin: 1,
    vertices: [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ],
    faces: [
      [0, 3, 2, 1, 1], [1, 2, 6, 5, 2], [0, 1, 5, 4, 3],
      [3, 7, 6, 2, 4], [0, 4, 7, 3, 5], [4, 5, 6, 7, 6],
    ],
  };
}

function d4Definition(): DieDefinition {
  return {
    sides: 4,
    tab: -0.1,
    af: (Math.PI * 7) / 6,
    chamfer: 0.96,
    radiusScale: 1.1,
    margin: 1,
    vertices: [
      [1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1],
    ],
    faces: [
      [1, 0, 2, 1], [0, 1, 3, 2], [0, 3, 2, 3], [1, 2, 3, 4],
    ],
  };
}

export const D4_FACE_CORNERS: Record<
  number,
  [number, number, number]
> = {
  2: [2, 4, 3],
  3: [1, 3, 4],
  4: [2, 1, 4],
  5: [1, 2, 3],
};

export function getDieDefinition(sides: number): DieDefinition {
  switch (sides) {
    case 4:
      return d4Definition();
    case 6:
      return d6Definition();
    case 8:
      return d8Definition();
    case 10:
      return d10Definition();
    case 12:
      return d12Definition();
    case 20:
      return d20Definition();
    default:
      return d20Definition();
  }
}
