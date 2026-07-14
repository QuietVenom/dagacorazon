import * as THREE from "three";
import {
  D4_FACE_CORNERS,
  type DieDefinition,
} from "@/lib/dice-physics/definitions";

export interface DiePalette {
  body: number;
  edge: number;
  text: string;
}

const MATERIAL_OPTIONS = {
  specular: 0x202433,
  shininess: 74,
  flatShading: true,
};

function adjustHex(hex: string, amount: number): string {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((start) =>
    Math.max(
      0,
      Math.min(
        255,
        Number.parseInt(value.slice(start, start + 2), 16) + amount,
      ),
    ),
  );
  return `#${channels
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

function paintDieBackground(
  context: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  palette: DiePalette,
) {
  const body = `#${palette.body.toString(16).padStart(6, "0")}`;
  const gradient = context.createRadialGradient(88, 72, 12, 132, 132, 180);
  gradient.addColorStop(0, adjustHex(body, 38));
  gradient.addColorStop(0.55, body);
  gradient.addColorStop(1, adjustHex(body, -32));
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function finishTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createDieTexture(
  label: string,
  definition: DieDefinition,
  palette: DiePalette,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  paintDieBackground(context, canvas, palette);
  if (label) {
    const baseSize =
      definition.sides >= 20
        ? 116
        : definition.sides === 10
          ? 104
          : 128;
    const fontSize =
      label.length > 1 ? Math.round(baseSize * 0.6) : baseSize;
    context.save();
    if (definition.sides === 10) {
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate((60 * Math.PI) / 180);
      context.translate(-canvas.width / 2, -canvas.height / 2);
    }
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    context.lineWidth = 9;
    context.strokeStyle = "rgba(0, 0, 0, 0.2)";
    context.fillStyle = palette.text;
    context.strokeText(label, canvas.width / 2, canvas.height / 2 + 4);
    context.fillText(label, canvas.width / 2, canvas.height / 2 + 4);
    if (definition.sides > 6 && (label === "6" || label === "9")) {
      context.font = "700 48px Arial, Helvetica, sans-serif";
      context.fillText(".", canvas.width / 2 + 42, canvas.height / 2 + 54);
    }
    context.restore();
  }
  return finishTexture(canvas);
}

function createD4Texture(
  corners: [number, number, number] | null,
  palette: DiePalette,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  paintDieBackground(context, canvas, palette);
  if (corners) {
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "700 52px Arial, Helvetica, sans-serif";
    context.lineWidth = 7;
    context.strokeStyle = "rgba(0, 0, 0, 0.2)";
    context.fillStyle = palette.text;
    const radius = canvas.height * 0.3;
    for (const value of corners) {
      const x = canvas.width / 2;
      const y = canvas.height / 2 - radius;
      context.strokeText(String(value), x, y);
      context.fillText(String(value), x, y);
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate((Math.PI * 2) / 3);
      context.translate(-canvas.width / 2, -canvas.height / 2);
    }
  }
  return finishTexture(canvas);
}

function labelForFace(definition: DieDefinition, faceValue: number): string {
  if (faceValue <= 0) return "";
  if (definition.sides === 10 && faceValue === 10) return "0";
  return String(faceValue);
}

export function createDieMaterials(
  definition: DieDefinition,
  palette: DiePalette,
): THREE.MeshPhongMaterial[] {
  return Array.from({ length: definition.sides + 2 }, (_, index) => {
    const texture =
      definition.sides === 4
        ? createD4Texture(D4_FACE_CORNERS[index] ?? null, palette)
        : createDieTexture(
            labelForFace(definition, index - 1),
            definition,
            palette,
          );
    return new THREE.MeshPhongMaterial({
      ...MATERIAL_OPTIONS,
      color: 0xffffff,
      map: texture,
    });
  });
}
