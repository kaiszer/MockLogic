"use client";

import { type ChangeEvent, useRef } from "react";
import { AlertsStack } from "@/components/builder/AlertsStack";
import { Canvas } from "@/components/builder/Canvas";
import { LeftPanel } from "@/components/builder/LeftPanel";
import { PageTabs } from "@/components/builder/PageTabs";
import { RightPanel } from "@/components/builder/RightPanel";
import { TopBar } from "@/components/builder/TopBar";
import { exportProject, importProjectFromFile } from "@/lib/project-io";
import { useBuilderStore } from "@/store/use-builder-store";

export const BuilderApp = () => {
  const {
    state,
    activePage,
    selectedElement,
    addElement,
    selectElement,
    updateElement,
    deleteElement,
    setElementValue,
    triggerButton,
    addRuleToElement,
    addPage,
    deletePage,
    setActivePage,
    importProject,
    dismissAlert,
  } = useBuilderStore();

  const importInputRef = useRef<HTMLInputElement>(null);

  const onImportClick = () => {
    importInputRef.current?.click();
  };

  const onImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const project = await importProjectFromFile(file);
      importProject(project);
    } catch {
      window.alert("No se pudo importar el archivo JSON.");
    }

    event.currentTarget.value = "";
  };

  return (
    <div className="flex h-screen w-full flex-col bg-zinc-50">
      <TopBar
        projectName={state.project.name}
        onExport={() => exportProject(state.project)}
        onImport={onImportClick}
      />

      <input
        ref={importInputRef}
        hidden
        type="file"
        accept="application/json"
        onChange={onImportChange}
      />

      <PageTabs
        pages={state.project.pages}
        activePageId={state.project.activePageId}
        onSelect={setActivePage}
        onAddPage={addPage}
        onDeletePage={deletePage}
      />

      <div className="flex min-h-0 flex-1">
        <LeftPanel onAddElement={addElement} />

        <Canvas
          page={activePage}
          selectedElementId={state.selectedElementId}
          runtime={state.runtime}
          onSelect={selectElement}
          onMoveElement={(elementId, x, y) =>
            updateElement(elementId, (element) => ({
              ...element,
              properties: {
                ...element.properties,
                x,
                y,
                zIndex: activePage.elements.reduce(
                  (max, item) => Math.max(max, item.properties.zIndex ?? 1),
                  1,
                ) + 1,
              },
            }))
          }
          onResizeElement={(elementId, x, y, widthPx, heightPx) =>
            updateElement(elementId, (element) => ({
              ...element,
              properties: {
                ...element.properties,
                x,
                y,
                widthPx,
                heightPx,
              },
            }))
          }
          onValueChange={setElementValue}
          onButtonClick={triggerButton}
        />

        <RightPanel
          selectedElement={selectedElement}
          activePage={activePage}
          pages={state.project.pages}
          onUpdateElement={updateElement}
          onDeleteElement={deleteElement}
          onAddRule={addRuleToElement}
        />
      </div>

      <AlertsStack alerts={state.runtime.alerts} onDismiss={dismissAlert} />
    </div>
  );
};
