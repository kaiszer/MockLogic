import type { PageModel } from "@/types/builder";

interface PageTabsProps {
  pages: PageModel[];
  activePageId: string;
  onSelect: (pageId: string) => void;
  onAddPage: () => void;
}

export const PageTabs = ({ pages, activePageId, onSelect, onAddPage }: PageTabsProps) => {
  return (
    <div className="flex items-center gap-2 border-b border-zinc-200 bg-white px-4 py-2">
      <div className="flex flex-wrap gap-2">
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            onClick={() => onSelect(page.id)}
            className={`rounded-md px-3 py-1 text-sm ${
              page.id === activePageId
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            {page.name}
          </button>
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
