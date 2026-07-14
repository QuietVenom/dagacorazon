import { vi } from "vitest";
import type { CanvasElementCommands } from "@/components/table-canvas/canvas-element-layer";
import {
  emptyTrackerState,
  type CanvasElement,
} from "@/lib/types";
import type { CanvasSessionSummary } from "@/lib/canvas";

export const canvasSessionsFixture: CanvasSessionSummary[] = [
  {
    id: "session-one",
    name: "Session One",
    createdAt: "2026-07-28T00:00:00.000Z",
    updatedAt: "2026-07-28T00:00:00.000Z",
  },
  {
    id: "session-two",
    name: "Session Two",
    createdAt: "2026-07-28T01:00:00.000Z",
    updatedAt: "2026-07-28T01:00:00.000Z",
  },
];

export const canvasElementsFixture: CanvasElement[] = [
  {
    id: "pc",
    kind: "pc-token",
    name: "Hero",
    x: 10,
    y: 20,
    color: "#d4a843",
  },
  {
    id: "image",
    kind: "image",
    name: "Map",
    x: 100,
    y: 120,
    imageId: "image-blob",
    imageWidth: 560,
  },
  {
    id: "counter",
    kind: "counter",
    name: "Rounds",
    x: 20,
    y: 30,
    count: 2,
  },
  {
    id: "note",
    kind: "note",
    name: "Clues",
    x: 40,
    y: 50,
    threads: [
      {
        id: "thread",
        text: "Original",
        createdAt: "2026-07-28T02:00:00.000Z",
      },
    ],
  },
  {
    id: "statblock",
    kind: "statblock",
    name: "Dire Wolf",
    x: 60,
    y: 70,
    trackerState: emptyTrackerState(),
    statblock: {
      brewType: "adversary",
      data: { name: "Dire Wolf", hp: "3", stress: "2" },
      traits: [],
      segments: [],
      trackers: { health: true, countdown: true, token: true },
      language: "en",
    },
  },
  {
    id: "colossus",
    kind: "statblock",
    name: "Colossus",
    x: 80,
    y: 90,
    trackerState: emptyTrackerState(),
    statblock: {
      brewType: "colossus",
      data: { name: "Colossus", hp: "5", stress: "4" },
      traits: [],
      segments: [{ name: "Head", hp: "5", count: 1 }],
      trackers: { health: true, countdown: false, token: false },
      language: "en",
    },
  },
];

export function createCanvasCommandSpies(): CanvasElementCommands {
  return {
    selectAndDrag: vi.fn(),
    beginImageResize: vi.fn(),
    resizeImageByKeyboard: vi.fn(),
    remove: vi.fn(),
    patch: vi.fn(),
    adjustCount: vi.fn(),
    addThread: vi.fn(),
    updateThread: vi.fn(),
    removeThread: vi.fn(),
    updateTracker: vi.fn(),
    toggleCollapse: vi.fn(),
  };
}
