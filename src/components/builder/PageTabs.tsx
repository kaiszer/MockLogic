import type { PageModel } from "@/types/builder";

interface PageTabsProps {
  pages: PageModel[];
  activePageId: string;
  onSelect: (pageId: string) => void;
  onAddPage: () => void;
  onDeletePage: (pageId: string) => void;
}

export const PageTabs = ({
  pages,
  activePageId,
  onSelect,
  onAddPage,
  onDeletePage,
}: PageTabsProps) => {
  const canDeletePages = pages.length > 1;

  return (
    <div className="flex items-center gap-2 border-b border-zinc-200 bg-white px-4 py-2">
      <div className="flex flex-wrap gap-2">
        {pages.map((page) => (
          <div
            key={page.id}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-sm ${
              page.id === activePageId
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            <button type="button" onClick={() => onSelect(page.id)} className="px-1 text-left">
              {page.name}
            </button>
            <button
              type="button"
              onClick={() => onDeletePage(page.id)}
              disabled={!canDeletePages}
              className={`rounded px-1 text-xs ${
                page.id === activePageId
                  ? "text-white/80 hover:bg-white/10"
                  : "text-zinc-500 hover:bg-zinc-200"
              } disabled:cursor-not-allowed disabled:opacity-40`}
              aria-label={`Eliminar ${page.name}`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onAddPage}
        className="ml-auto rounded-md border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:bg-zinc-100"
      >
        + Página
      </button>
    </div>
  );
};
