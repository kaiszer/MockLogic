import { useMemo, useState } from "react";
import type { PageModel, RuntimeState, UIElement } from "@/types/builder";

interface CanvasProps {
  page: PageModel;
  selectedElementId: string | null;
  runtime: RuntimeState;
  onSelect: (elementId: string) => void;
  onMoveElement: (elementId: string, x: number, y: number) => void;
  onResizeElement: (
    elementId: string,
    x: number,
    y: number,
    widthPx: number,
    heightPx: number,
  ) => void;
  onValueChange: (elementId: string, value: string | number | boolean) => void;
  onButtonClick: (elementId: string) => void;
}

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1200;

const isDrawElement = (element: UIElement) =>
  element.type === "drawSquare" || element.type === "drawCircle" || element.type === "drawLine";

type SquareHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
type CircleHandle = "n" | "e" | "s" | "w";
type LineHandle = "start" | "end";
type DrawHandle = SquareHandle | CircleHandle | LineHandle;

type ResizeState = {
  id: string;
  type: UIElement["type"];
  handle: DrawHandle;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
};

const resolveVisibility = (element: UIElement, runtime: RuntimeState) => {
  const override = runtime.elementOverrides[element.id];
  return override?.visible ?? element.visible;
};

const resolveEnabled = (element: UIElement, runtime: RuntimeState) => {
  const override = runtime.elementOverrides[element.id];
  return override?.enabled ?? element.enabled;
};

const renderElement = (
  element: UIElement,
  runtime: RuntimeState,
  onValueChange: CanvasProps["onValueChange"],
  onButtonClick: CanvasProps["onButtonClick"],
) => {
  const enabled = resolveEnabled(element, runtime);
  const commonClass =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black placeholder:text-zinc-500";

  if (element.type === "textbox") {
    return (
      <input
        className={commonClass}
        disabled={!enabled}
        value={String(runtime.values[element.id] ?? "")}
        placeholder={element.properties.placeholder ?? ""}
        onChange={(event) => onValueChange(element.id, event.target.value)}
      />
    );
  }

  if (element.type === "numberInput") {
    return (
      <input
        className={commonClass}
        disabled={!enabled}
        type="number"
        value={String(runtime.values[element.id] ?? "")}
        placeholder={element.properties.placeholder ?? ""}
        onChange={(event) => onValueChange(element.id, Number(event.target.value))}
      />
    );
  }

  if (element.type === "dropdown") {
    return (
      <select
        className={commonClass}
        disabled={!enabled}
        value={String(runtime.values[element.id] ?? "")}
        onChange={(event) => onValueChange(element.id, event.target.value)}
      >
        <option value="">Seleccionar...</option>
        {(element.properties.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (element.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm text-black">
        <input
          disabled={!enabled}
          checked={Boolean(runtime.values[element.id])}
          type="checkbox"
          onChange={(event) => onValueChange(element.id, event.target.checked)}
        />
        {element.properties.label}
      </label>
    );
  }

  if (element.type === "radio") {
    return (
      <div className="flex flex-wrap gap-3 text-sm">
        {(element.properties.options ?? []).map((option) => (
          <label key={option} className="flex items-center gap-2 text-black">
            <input
              disabled={!enabled}
              type="radio"
              name={element.id}
              checked={String(runtime.values[element.id] ?? "") === option}
              onChange={() => onValueChange(element.id, option)}
            />
            {option}
          </label>
        ))}
      </div>
    );
  }

  if (element.type === "button") {
    return (
      <button
        type="button"
        disabled={!enabled}
        onClick={() => onButtonClick(element.id)}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
      >
        {element.properties.label}
      </button>
    );
  }

  if (element.type === "label") {
    return <p className="text-sm text-black">{element.properties.label}</p>;
  }

  if (element.type === "container") {
    return <div className="rounded-md border border-dashed border-zinc-300 p-6 text-sm text-black">Container</div>;
  }

  if (element.type === "table") {
    const columns = element.properties.columns ?? [];
    const rows = element.properties.rows ?? 0;
    return (
      <div className="overflow-auto rounded-md border border-zinc-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-100">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-2 py-1 font-medium text-black">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={`row_${rowIndex}`} className="border-t border-zinc-200">
                {columns.map((column, columnIndex) => (
                  <td key={`${column}_${columnIndex}`} className="px-2 py-1 text-black">
                    -
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (element.type === "pageNavigation") {
    return (
      <p className="rounded-md border border-zinc-300 px-3 py-2 text-sm text-black">
        Navegar a: {element.properties.navigationTargetPageId || "(sin destino)"}
      </p>
    );
  }

  if (element.type === "drawSquare") {
    return <div className="h-full w-full rounded-none border-2 border-black bg-transparent" />;
  }

  if (element.type === "drawCircle") {
    return <div className="h-full w-full rounded-full border-2 border-black bg-transparent" />;
  }

  if (element.type === "drawLine") {
    return (
      <div className="relative h-full w-full">
        <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-black" />
      </div>
    );
  }

  return null;
};

export const Canvas = ({
  page,
  selectedElementId,
  runtime,
  onSelect,
  onMoveElement,
  onResizeElement,
  onValueChange,
  onButtonClick,
}: CanvasProps) => {
  const [zoom, setZoom] = useState(1);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizing, setResizing] = useState<ResizeState | null>(null);
  const [dragOffsets, setDragOffsets] = useState<Record<string, { x: number; y: number }>>({});

  const orderedElements = useMemo(
    () => [...page.elements].sort((a, b) => (a.properties.zIndex ?? 1) - (b.properties.zIndex ?? 1)),
    [page.elements],
  );

  const updateZoom = (nextZoom: number) => {
    const bounded = Math.min(2, Math.max(0.4, Number(nextZoom.toFixed(2))));
    setZoom(bounded);
  };

  const startDrag = (event: React.MouseEvent, element: UIElement) => {
    if (resizing) {
      return;
    }

    event.stopPropagation();
    onSelect(element.id);

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setDraggingId(element.id);
    setDragOffsets((current) => ({
      ...current,
      [element.id]: {
        x: (event.clientX - rect.left) / zoom,
        y: (event.clientY - rect.top) / zoom,
      },
    }));
  };

  const startResize = (event: React.MouseEvent, element: UIElement, handle: DrawHandle) => {
    event.stopPropagation();
    onSelect(element.id);

    setResizing({
      id: element.id,
      type: element.type,
      handle,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: element.properties.x ?? 40,
      startY: element.properties.y ?? 40,
      startWidth: element.properties.widthPx ?? 160,
      startHeight: element.properties.heightPx ?? 160,
    });
  };

  const resizeSquare = (state: ResizeState, deltaX: number, deltaY: number) => {
    const minSize = 24;
    let x = state.startX;
    let y = state.startY;
    let width = state.startWidth;
    let height = state.startHeight;

    if (["e", "ne", "se"].includes(state.handle)) {
      width = state.startWidth + deltaX;
    }

    if (["s", "se", "sw"].includes(state.handle)) {
      height = state.startHeight + deltaY;
    }

    if (["w", "nw", "sw"].includes(state.handle)) {
      x = state.startX + deltaX;
      width = state.startWidth - deltaX;
    }

    if (["n", "nw", "ne"].includes(state.handle)) {
      y = state.startY + deltaY;
      height = state.startHeight - deltaY;
    }

    if (width < minSize) {
      if (["w", "nw", "sw"].includes(state.handle)) {
        x -= minSize - width;
      }
      width = minSize;
    }

    if (height < minSize) {
      if (["n", "nw", "ne"].includes(state.handle)) {
        y -= minSize - height;
      }
      height = minSize;
    }

    return { x, y, width, height };
  };

  const resizeCircle = (state: ResizeState, deltaX: number, deltaY: number) => {
    const minSize = 24;
    const right = state.startX + state.startWidth;
    const bottom = state.startY + state.startHeight;

    let size = state.startWidth;
    let x = state.startX;
    let y = state.startY;

    if (state.handle === "e") {
      size = state.startWidth + deltaX;
      x = state.startX;
      y = state.startY;
    }

    if (state.handle === "w") {
      size = state.startWidth - deltaX;
      x = right - size;
      y = state.startY;
    }

    if (state.handle === "s") {
      size = state.startWidth + deltaY;
      x = state.startX;
      y = state.startY;
    }

    if (state.handle === "n") {
      size = state.startWidth - deltaY;
      x = state.startX;
      y = bottom - size;
    }

    size = Math.max(minSize, size);

    if (state.handle === "w") {
      x = right - size;
    }

    if (state.handle === "n") {
      y = bottom - size;
    }

    return { x, y, width: size, height: size };
  };

  const resizeLine = (state: ResizeState, deltaX: number) => {
    const minWidth = 24;
    const right = state.startX + state.startWidth;

    let width = state.startWidth;
    let x = state.startX;

    if (state.handle === "end") {
      width = Math.max(minWidth, state.startWidth + deltaX);
    }

    if (state.handle === "start") {
      width = Math.max(minWidth, state.startWidth - deltaX);
      x = right - width;
    }

    return {
      x,
      y: state.startY,
      width,
      height: state.startHeight,
    };
  };

  const onCanvasMouseMove = (event: React.MouseEvent) => {
    if (resizing) {
      const deltaX = (event.clientX - resizing.startClientX) / zoom;
      const deltaY = (event.clientY - resizing.startClientY) / zoom;

      let next: { x: number; y: number; width: number; height: number };

      if (resizing.type === "drawSquare") {
        next = resizeSquare(resizing, deltaX, deltaY);
      } else if (resizing.type === "drawCircle") {
        next = resizeCircle(resizing, deltaX, deltaY);
      } else {
        next = resizeLine(resizing, deltaX);
      }

      onResizeElement(
        resizing.id,
        Math.max(0, Math.round(next.x)),
        Math.max(0, Math.round(next.y)),
        Math.max(24, Math.round(next.width)),
        Math.max(2, Math.round(next.height)),
      );
      return;
    }

    if (!draggingId) {
      return;
    }

    const container = event.currentTarget.querySelector("[data-free-canvas='true']") as HTMLElement | null;
    if (!container) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const dragOffset = dragOffsets[draggingId] ?? { x: 0, y: 0 };

    const nextX = (event.clientX - containerRect.left) / zoom - dragOffset.x;
    const nextY = (event.clientY - containerRect.top) / zoom - dragOffset.y;

    onMoveElement(draggingId, Math.max(0, Math.round(nextX)), Math.max(0, Math.round(nextY)));
  };

  const stopDrag = () => {
    setDraggingId(null);
    setResizing(null);
  };

  const drawHandles = (element: UIElement) => {
    if (element.type === "drawSquare") {
      const squareHandles: Array<{ key: SquareHandle; style: string; cursor: string }> = [
        { key: "nw", style: "left-[-6px] top-[-6px]", cursor: "cursor-nwse-resize" },
        { key: "n", style: "left-1/2 top-[-6px] -translate-x-1/2", cursor: "cursor-ns-resize" },
        { key: "ne", style: "right-[-6px] top-[-6px]", cursor: "cursor-nesw-resize" },
        { key: "e", style: "right-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
        { key: "se", style: "bottom-[-6px] right-[-6px]", cursor: "cursor-nwse-resize" },
        { key: "s", style: "bottom-[-6px] left-1/2 -translate-x-1/2", cursor: "cursor-ns-resize" },
        { key: "sw", style: "bottom-[-6px] left-[-6px]", cursor: "cursor-nesw-resize" },
        { key: "w", style: "left-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
      ];

      return squareHandles.map((handle) => (
        <button
          key={handle.key}
          type="button"
          aria-label={`Resize ${handle.key}`}
          className={`absolute h-3 w-3 rounded-full border border-zinc-700 bg-white ${handle.style} ${handle.cursor}`}
          onMouseDown={(event) => startResize(event, element, handle.key)}
        />
      ));
    }

    if (element.type === "drawCircle") {
      const circleHandles: Array<{ key: CircleHandle; style: string; cursor: string }> = [
        { key: "n", style: "left-1/2 top-[-6px] -translate-x-1/2", cursor: "cursor-ns-resize" },
        { key: "e", style: "right-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
        { key: "s", style: "bottom-[-6px] left-1/2 -translate-x-1/2", cursor: "cursor-ns-resize" },
        { key: "w", style: "left-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
      ];

      return circleHandles.map((handle) => (
        <button
          key={handle.key}
          type="button"
          aria-label={`Resize ${handle.key}`}
          className={`absolute h-3 w-3 rounded-full border border-zinc-700 bg-white ${handle.style} ${handle.cursor}`}
          onMouseDown={(event) => startResize(event, element, handle.key)}
        />
      ));
    }

    const lineHandles: Array<{ key: LineHandle; style: string; cursor: string }> = [
      { key: "start", style: "left-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
      { key: "end", style: "right-[-6px] top-1/2 -translate-y-1/2", cursor: "cursor-ew-resize" },
    ];

    return lineHandles.map((handle) => (
      <button
        key={handle.key}
        type="button"
        aria-label={`Resize ${handle.key}`}
        className={`absolute h-3 w-3 rounded-full border border-zinc-700 bg-white ${handle.style} ${handle.cursor}`}
        onMouseDown={(event) => startResize(event, element, handle.key)}
      />
    ));
  };

  return (
    <main
      className="flex-1 overflow-auto bg-zinc-100 p-4"
      onMouseMove={onCanvasMouseMove}
      onMouseUp={stopDrag}
      onMouseLeave={stopDrag}
    >
      <div className="mx-auto flex w-full max-w-[calc(100vw-28rem)] items-center justify-between rounded-t-lg border border-zinc-200 bg-white px-4 py-2">
        <h3 className="text-sm font-semibold text-zinc-700">Canvas Libre · {page.name}</h3>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100"
            onClick={() => updateZoom(zoom - 0.1)}
          >
            -
          </button>
          <span className="w-16 text-center font-medium text-zinc-700">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100"
            onClick={() => updateZoom(zoom + 0.1)}
          >
            +
          </button>
          <button
            type="button"
            className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100"
            onClick={() => updateZoom(1)}
          >
            100%
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[calc(100vw-28rem)] overflow-auto rounded-b-lg border-x border-b border-zinc-200 bg-zinc-200 p-6">
        <div
          data-free-canvas="true"
          className="relative origin-top-left rounded-md border border-zinc-300 bg-white"
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            transform: `scale(${zoom})`,
            backgroundImage:
              "linear-gradient(to right, rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          {orderedElements.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
              Agrega componentes y arrástralos para diseñar tu mockup.
            </div>
          ) : (
            orderedElements.map((element) => {
              if (!resolveVisibility(element, runtime)) {
                return null;
              }

              const isSelected = selectedElementId === element.id;
              const isDraw = isDrawElement(element);

              return (
                <article
                  key={element.id}
                  className={`absolute p-0 ${draggingId === element.id ? "cursor-grabbing" : "cursor-grab"}`}
                  style={{
                    left: element.properties.x ?? 40,
                    top: element.properties.y ?? 40,
                    width: element.properties.widthPx ?? 260,
                    minHeight: isDraw ? undefined : (element.properties.heightPx ?? 72),
                    height: isDraw ? (element.properties.heightPx ?? 160) : undefined,
                    zIndex: element.properties.zIndex ?? 1,
                  }}
                  onMouseDown={(event) => startDrag(event, element)}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(element.id);
                  }}
                >
                  {renderElement(element, runtime, onValueChange, onButtonClick)}

                  {isDraw && isSelected ? drawHandles(element) : null}
                </article>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
};
