import { componentLibrary } from "@/components/builder/component-library";
import type { UIElementType } from "@/types/builder";

interface LeftPanelProps {
  onAddElement: (type: UIElementType) => void;
}

export const LeftPanel = ({ onAddElement }: LeftPanelProps) => {
  return (
    <aside className="h-full w-72 min-w-56 max-w-[32rem] resize-x overflow-auto border-r border-zinc-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-zinc-800">Component Library</h2>
      <p className="mt-1 text-xs text-zinc-500">Selecciona un componente para agregarlo al canvas.</p>

      <div className="mt-4 grid gap-2">
        {componentLibrary.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => onAddElement(item.type)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-left text-sm text-black transition hover:border-zinc-400 hover:bg-zinc-50"
          >
            {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
};
