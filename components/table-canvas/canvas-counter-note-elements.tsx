"use client";

import { PlusIcon } from "@/components/icons";
import {
  CounterButton,
  RemoveElementButton,
} from "@/components/table-canvas/canvas-element-controls";
import type { CanvasElementRendererProps } from "@/components/table-canvas/canvas-element-types";

export function CanvasCounterElement({
  element,
  selected,
  position,
  copy,
  commands,
}: CanvasElementRendererProps) {
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className={`absolute w-44 overflow-hidden rounded-lg border bg-card shadow-2xl shadow-black/50 ${
        selected ? "border-gold ring-2 ring-gold" : "border-edge"
      }`}
      style={{ left: position.x, top: position.y, zIndex: 2 }}
    >
      <div
        onPointerDown={(event) => commands.selectAndDrag(event, element)}
        className="flex cursor-move items-center justify-between bg-abyss/90 px-2 py-1"
      >
        <span className="font-display text-[10px] font-semibold tracking-wider text-gold uppercase">
          {copy.counter}
        </span>
        <RemoveElementButton
          label={copy.remove}
          onRemove={() => commands.remove(element.id)}
        />
      </div>
      <div className="flex flex-col items-center gap-2.5 p-2.5">
        <input
          aria-label={copy.counterName}
          value={element.name}
          placeholder={copy.counterName}
          onPointerDown={(event) => event.stopPropagation()}
          onChange={(event) =>
            commands.patch(element.id, { name: event.target.value })
          }
          className="min-h-10 w-full rounded-md border border-edge bg-field px-2 py-1 text-center text-[13px] text-bone placeholder:text-haze focus:border-gold-dim focus:outline-none"
        />
        <div className="flex items-center gap-3">
          <CounterButton
            label={`${copy.counter}: −`}
            onClick={() => commands.adjustCount(element.id, -1)}
          >
            −
          </CounterButton>
          <span className="min-w-10 text-center font-display text-2xl font-bold text-gold tabular-nums">
            {element.count ?? 0}
          </span>
          <CounterButton
            label={`${copy.counter}: +`}
            onClick={() => commands.adjustCount(element.id, 1)}
          >
            +
          </CounterButton>
        </div>
      </div>
    </div>
  );
}

export function CanvasNoteElement({
  element,
  selected,
  position,
  copy,
  commands,
  formatThreadDate,
}: CanvasElementRendererProps & {
  formatThreadDate: (value: string) => string;
}) {
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className={`absolute flex max-h-96 w-64 flex-col overflow-hidden rounded-lg border bg-card shadow-2xl shadow-black/50 ${
        selected ? "border-gold ring-2 ring-gold" : "border-edge"
      }`}
      style={{ left: position.x, top: position.y, zIndex: 2 }}
    >
      <div
        onPointerDown={(event) => commands.selectAndDrag(event, element)}
        className="flex cursor-move items-center justify-between bg-abyss/90 px-2 py-1"
      >
        <span className="font-display text-[10px] font-semibold tracking-wider text-gold uppercase">
          {copy.note}
        </span>
        <RemoveElementButton
          label={copy.remove}
          onRemove={() => commands.remove(element.id)}
        />
      </div>
      <div className="flex flex-col gap-2 overflow-y-auto p-2.5">
        <input
          aria-label={copy.noteName}
          value={element.name}
          placeholder={copy.noteName}
          onPointerDown={(event) => event.stopPropagation()}
          onChange={(event) =>
            commands.patch(element.id, { name: event.target.value })
          }
          className="min-h-10 w-full rounded-md border border-edge bg-field px-2 py-1 text-[13px] font-semibold text-bone placeholder:text-haze focus:border-gold-dim focus:outline-none"
        />
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => commands.addThread(element.id)}
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-gold-dim/50 bg-gold/10 px-2 py-1 font-display text-[11px] font-semibold tracking-wide text-gold uppercase transition-colors hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-gold"
        >
          <PlusIcon size={13} /> {copy.addThread}
        </button>
        {(element.threads ?? []).length === 0 ? (
          <p className="text-center text-[12px] text-haze italic">
            {copy.emptyThreads}
          </p>
        ) : (
          (element.threads ?? []).map((thread) => (
            <div
              key={thread.id}
              className="rounded-md border border-edge bg-field/50 p-2"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <time className="font-display text-[10px] tracking-wide text-haze">
                  {formatThreadDate(thread.createdAt)}
                </time>
                <RemoveElementButton
                  label={copy.remove}
                  size={12}
                  onRemove={() =>
                    commands.removeThread(element.id, thread.id)
                  }
                />
              </div>
              <textarea
                aria-label={copy.threadPlaceholder}
                value={thread.text}
                placeholder={copy.threadPlaceholder}
                rows={2}
                onPointerDown={(event) => event.stopPropagation()}
                onChange={(event) =>
                  commands.updateThread(
                    element.id,
                    thread.id,
                    event.target.value,
                  )
                }
                className="w-full resize-y rounded border border-edge bg-field px-2 py-1 text-[13px] leading-snug text-bone placeholder:text-haze focus:border-gold-dim focus:outline-none"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
