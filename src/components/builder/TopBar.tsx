interface TopBarProps {
  projectName: string;
  onExport: () => void;
  onImport: () => void;
}

export const TopBar = ({ projectName, onExport, onImport }: TopBarProps) => {
  return (
    <header className="flex h-14 items-center border-b border-zinc-200 bg-white px-4">
      <div>
        <h1 className="text-sm font-semibold text-zinc-900">{projectName}</h1>
        <p className="text-xs text-zinc-500">UI Mockup & Logic Builder</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onImport}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
        >
          Import Project
        </button>
        <button
          type="button"
          onClick={onExport}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700"
        >
          Export Project
        </button>
      </div>
    </header>
  );
};
