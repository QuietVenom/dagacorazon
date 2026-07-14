"use client";

import { ColossusSuperCard } from "@/components/colossus-super-card";
import { Statblock } from "@/components/statblock";
import { RemoveElementButton } from "@/components/table-canvas/canvas-element-controls";
import type { CanvasElementRendererProps } from "@/components/table-canvas/canvas-element-types";
import { emptyTrackerState } from "@/lib/types";

export function CanvasColossusElement({
  element,
  selected,
  position,
  commands,
}: CanvasElementRendererProps) {
  if (!element.statblock) return null;
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className={`absolute ${selected ? "rounded-lg ring-2 ring-gold" : ""}`}
      style={{ left: position.x, top: position.y, zIndex: 2 }}
    >
      <ColossusSuperCard
        snapshot={element.statblock}
        name={element.name}
        collapsed={element.collapsed ?? false}
        state={element.trackerState ?? emptyTrackerState()}
        onStateChange={(next) => commands.updateTracker(element.id, next)}
        onToggleCollapse={() => commands.toggleCollapse(element.id)}
        onRemove={() => commands.remove(element.id)}
        onHeaderPointerDown={(event) =>
          commands.selectAndDrag(event, element)
        }
      />
    </div>
  );
}

export function CanvasStandardStatblockElement({
  element,
  selected,
  position,
  copy,
  commands,
}: CanvasElementRendererProps) {
  if (!element.statblock) return null;
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className={`absolute w-85 overflow-hidden rounded-lg shadow-2xl shadow-black/50 ${
        selected ? "ring-2 ring-gold" : ""
      }`}
      style={{ left: position.x, top: position.y, zIndex: 2 }}
    >
      <div
        onPointerDown={(event) => commands.selectAndDrag(event, element)}
        className="flex cursor-move items-center justify-between bg-abyss/90 px-3 py-1.5"
      >
        <span className="truncate font-display text-xs font-semibold text-gold">
          {element.name}
        </span>
        <RemoveElementButton
          label={copy.remove}
          onRemove={() => commands.remove(element.id)}
        />
      </div>
      <Statblock
        brewType={element.statblock.brewType}
        data={element.statblock.data}
        traits={element.statblock.traits}
        segments={element.statblock.segments}
        trackers={element.statblock.trackers}
        contentLanguage={element.statblock.language}
        state={element.trackerState ?? emptyTrackerState()}
        onStateChange={(next) => commands.updateTracker(element.id, next)}
        rollableDamage
      />
    </div>
  );
}
