"use client";

import { useDocumentFlag } from "@/lib/use-document-flag";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLanguage } from "@/lib/i18n";
import { htmlLang } from "@/lib/i18n-core";
import { useCanvas } from "@/lib/canvas";
import {
  type CanvasElement,
} from "@/lib/types";
import { CanvasSessionsDialog } from "@/components/canvas-sessions-dialog";
import {
  RULER_ACTIVE_EVENT,
  type CanvasRangeMeasurement,
} from "@/lib/canvas-range";
import {
  imageLeftFromCenter,
  resolvedImageWidth,
  transientPosition,
} from "@/lib/canvas-geometry";
import {
  useCanvasInteractions,
  type View,
} from "@/lib/use-canvas-interactions";
import { CanvasStage } from "@/components/table-canvas/canvas-stage";
import { CanvasToolsPanel } from "@/components/table-canvas/canvas-tools-panel";
import { CanvasToolsShell } from "@/components/table-canvas/canvas-tools-shell";
import { useCanvasImageUpload } from "@/components/table-canvas/use-canvas-image-upload";
import { useCanvasElementCommands } from "@/components/table-canvas/use-canvas-element-commands";
import { DESKTOP_LAYOUT_QUERY } from "@/lib/layout-frontier";

export function TableCanvasView() {
  const { language } = useLanguage();
  // Shared canvas persistence (also written by the Workshop's "Send to Table").
  const {
    elements,
    setElements,
    sessions,
    activeSessionId,
    selectSession,
    createSession,
    renameSession,
    deleteSession,
    exportSession,
    importSession,
  } = useCanvas();
  const [selection, setSelection] = useState<string | null>(null);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  // On mobile the tools live in a bottom sheet instead of the side panel.
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1 });
  const [rulerActive, setRulerActive] = useState(false);
  const [rangeMeasurement, setRangeMeasurement] =
    useState<CanvasRangeMeasurement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const {
    dragOffset,
    resizePreview,
    resetCanvasInteraction: resetCanvasPointerInteraction,
    stageCenter,
    onKeyDownImageResize,
    onPointerCancel,
    onPointerDownElement,
    onPointerDownImageResize,
    onPointerDownStage,
    onPointerMove,
    onPointerUp,
  } = useCanvasInteractions({
    stageRef,
    view,
    setView,
    rulerActive,
    snapToGrid,
    setSelection,
    setRangeMeasurement,
    setElements,
  });

  const resetCanvasInteraction = () => {
    setSelection(null);
    setRulerActive(false);
    setRangeMeasurement(null);
    resetCanvasPointerInteraction();
  };

  // Delete selected element with Delete/Backspace.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selection &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setElements((els) => els.filter((el) => el.id !== selection));
        setSelection(null);
      }
      if (e.key === "Escape" && rulerActive) {
        setRulerActive(false);
        setRangeMeasurement(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rulerActive, selection, setElements]);

  // Track the app's frontier so the tools render as a side panel (desktop
  // layout) or as a bottom sheet (phone layout, a tablet included). SSR
  // defaults to desktop; corrected on mount.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_LAYOUT_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Let the global dice button lift clear of the ruler legend.
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(RULER_ACTIVE_EVENT, { detail: rulerActive }),
    );
  }, [rulerActive]);
  useEffect(
    () => () => {
      window.dispatchEvent(new CustomEvent(RULER_ACTIVE_EVENT, { detail: false }));
    },
    [],
  );

  const {
    addElement,
    addStatblocks,
    patchElement,
    removeElement,
    adjustCount,
    setTokenType,
    addThread,
    updateThread,
    removeThread,
    updateTrackerState,
    toggleCollapse,
  } = useCanvasElementCommands({
    setElements,
    setSelection,
    stageCenter,
  });

  const threadDateLocale = htmlLang(language);
  const formatThreadDate = (iso: string) =>
    new Date(iso).toLocaleString(threadDateLocale, {
      dateStyle: "short",
      timeStyle: "short",
    });

  const selected = elements.find((el) => el.id === selection);

  const positionOf = (el: CanvasElement) =>
    transientPosition(
      el,
      dragOffset?.id === el.id ? dragOffset : null,
    );

  const imageWidthOf = (element: CanvasElement) =>
    resolvedImageWidth(
      element.imageWidth,
      resizePreview?.id === element.id ? resizePreview.width : undefined,
    );

  const imageLeftOf = (element: CanvasElement) => {
    const position = positionOf(element);
    return imageLeftFromCenter(
      position.x,
      element.imageWidth,
      resizePreview?.id === element.id ? resizePreview.width : undefined,
    );
  };

  const closeSessions = useCallback(() => setSessionsOpen(false), []);
  const { chooseImage, imageStorageError } = useCanvasImageUpload(addElement);

  // The table fills the viewport and reads its own gestures: the page chrome
  // steps aside, and the table is pinned under the navigation instead of
  // sized in the page flow, so there is nothing for the page to scroll.
  useDocumentFlag("canvasShell");

  return (
    <div className="fixed inset-x-0 top-(--spacing-site-nav) bottom-0 flex">
      <CanvasToolsShell
        isDesktop={isDesktop}
        panelOpen={panelOpen}
        mobileToolsOpen={mobileToolsOpen}
        onPanelOpenChange={setPanelOpen}
        onMobileToolsOpenChange={setMobileToolsOpen}
      >
        <CanvasToolsPanel
          selected={selected}
          imageStorageError={imageStorageError}
          onOpenSessions={() => setSessionsOpen(true)}
          addElement={addElement}
          addStatblocks={addStatblocks}
          uploadImage={chooseImage}
          patchElement={patchElement}
          removeElement={removeElement}
          setTokenType={setTokenType}
        />
      </CanvasToolsShell>

      <CanvasStage
        stageRef={stageRef}
        elements={elements}
        selectedId={selection}
        selected={selected}
        isDesktop={isDesktop}
        panelOpen={panelOpen}
        mobileToolsOpen={mobileToolsOpen}
        onPanelOpenChange={setPanelOpen}
        onMobileToolsOpenChange={setMobileToolsOpen}
        snapToGrid={snapToGrid}
        setSnapToGrid={setSnapToGrid}
        view={view}
        setView={setView}
        rulerActive={rulerActive}
        setRulerActive={setRulerActive}
        rangeMeasurement={rangeMeasurement}
        setRangeMeasurement={setRangeMeasurement}
        positionOf={positionOf}
        imageWidthOf={imageWidthOf}
        imageLeftOf={imageLeftOf}
        formatThreadDate={formatThreadDate}
        elementCommands={{
          selectAndDrag: onPointerDownElement,
          beginImageResize: onPointerDownImageResize,
          resizeImageByKeyboard: onKeyDownImageResize,
          remove: removeElement,
          patch: patchElement,
          adjustCount,
          addThread,
          updateThread,
          removeThread,
          updateTracker: updateTrackerState,
          toggleCollapse,
        }}
        onPointerDownStage={onPointerDownStage}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      />
      <CanvasSessionsDialog
        open={sessionsOpen}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onClose={closeSessions}
        onSelect={(id) => {
          resetCanvasInteraction();
          selectSession(id);
        }}
        onCreate={(name) => {
          resetCanvasInteraction();
          createSession(name);
        }}
        onRename={renameSession}
        onDelete={async (id) => {
          await deleteSession(id);
          resetCanvasInteraction();
        }}
        onExport={exportSession}
        onImport={async (source) => {
          const id = await importSession(source);
          resetCanvasInteraction();
          return id;
        }}
      />
    </div>
  );
}
