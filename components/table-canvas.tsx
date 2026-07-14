"use client";

import { TableCanvasView } from "@/components/table-canvas/table-canvas-view";

/**
 * Stable public Client Component boundary for the Game Table.
 *
 * Internal stage, tools, element, interaction, and persistence composition
 * stays behind this import so `/mesa` and shared consumers remain unchanged.
 */
export function TableCanvas() {
  return <TableCanvasView />;
}
