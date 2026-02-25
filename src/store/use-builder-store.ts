"use client";

import { useEffect, useMemo, useState } from "react";
import { createDefaultProject, createElement, createPage } from "@/lib/default-project";
import {
  createValidationAlert,
  executeButtonActions,
  executeRules,
  runButtonValidations,
} from "@/lib/rule-engine";
import { loadProjectFromStorage, saveProjectToStorage } from "@/lib/storage";
import { createId } from "@/lib/id";
import type {
  BuilderState,
  ButtonBehavior,
  PageModel,
  ProjectModel,
  Rule,
  RuntimeState,
  UIElement,
  UIElementType,
} from "@/types/builder";

const defaultRuntime: RuntimeState = {
  values: {},
  elementOverrides: {},
  alerts: [],
};

const findActivePage = (project: ProjectModel): PageModel =>
  project.pages.find((page) => page.id === project.activePageId) ?? project.pages[0];

const findElementById = (project: ProjectModel, elementId: string): UIElement | null => {
  for (const page of project.pages) {
    const element = page.elements.find((item) => item.id === elementId);
    if (element) {
      return element;
    }
  }

  return null;
};

const updatePageElements = (
  project: ProjectModel,
  pageId: string,
  updater: (elements: UIElement[]) => UIElement[],
): ProjectModel => ({
  ...project,
  pages: project.pages.map((page) =>
    page.id === pageId
      ? {
          ...page,
          elements: updater(page.elements),
        }
      : page,
  ),
});

export const useBuilderStore = () => {
  const [state, setState] = useState<BuilderState>(() => {
    const fromStorage = loadProjectFromStorage();
    return {
      project: fromStorage ?? createDefaultProject(),
      selectedElementId: null,
      runtime: defaultRuntime,
    };
  });

  useEffect(() => {
    saveProjectToStorage(state.project);
  }, [state.project]);

  const activePage = useMemo(() => findActivePage(state.project), [state.project]);

  const addElement = (type: UIElementType) => {
    const element = createElement(type);
    setState((current) => ({
      ...current,
      selectedElementId: element.id,
      project: updatePageElements(current.project, current.project.activePageId, (elements) => {
        const maxZIndex = elements.reduce(
          (max, item) => Math.max(max, item.properties.zIndex ?? 1),
          1,
        );
        const offset = elements.length * 24;

        const positionedElement: UIElement = {
          ...element,
          properties: {
            ...element.properties,
            x: 40 + offset,
            y: 40 + offset,
            zIndex: maxZIndex + 1,
          },
        };

        return [...elements, positionedElement];
      }),
    }));
  };

  const selectElement = (elementId: string | null) => {
    setState((current) => ({
      ...current,
      selectedElementId: elementId,
    }));
  };

  const updateElement = (elementId: string, updater: (element: UIElement) => UIElement) => {
    setState((current) => {
      const activePageId = current.project.activePageId;
      return {
        ...current,
        project: updatePageElements(current.project, activePageId, (elements) =>
          elements.map((element) => (element.id === elementId ? updater(element) : element)),
        ),
      };
    });
  };

  const deleteElement = (elementId: string) => {
    setState((current) => ({
      ...current,
      selectedElementId: current.selectedElementId === elementId ? null : current.selectedElementId,
      project: updatePageElements(current.project, current.project.activePageId, (elements) =>
        elements.filter((element) => element.id !== elementId),
      ),
    }));
  };

  const setElementValue = (elementId: string, value: string | number | boolean) => {
    setState((current) => {
      const source = findElementById(current.project, elementId);
      const nextRuntime: RuntimeState = {
        ...current.runtime,
        values: {
          ...current.runtime.values,
          [elementId]: value,
        },
      };

      const localRules = source?.logic ?? [];
      const result = executeRules(
        [...localRules, ...current.project.globalLogic],
        current.project,
        nextRuntime,
      );

      return {
        ...current,
        runtime: result.runtime,
        project: result.nextPageId
          ? {
              ...current.project,
              activePageId: result.nextPageId,
            }
          : current.project,
      };
    });
  };

  const triggerButton = (buttonId: string) => {
    setState((current) => {
      const button = findElementById(current.project, buttonId);
      if (!button || button.type !== "button") {
        return current;
      }

      const behavior: ButtonBehavior =
        button.behaviors.button ?? {
          validateRequired: true,
          validateDataTypes: true,
          validateConditionalRules: true,
          defaultAlert: {
            severity: "warning",
            title: "Validación incompleta",
            message: "Revisa los campos requeridos.",
          },
          validationTable: [],
          actions: [],
        };

      const page = findActivePage(current.project);
      const failures = runButtonValidations(page.elements, behavior, current.runtime);

      if (failures.length > 0) {
        return {
          ...current,
          runtime: {
            ...current.runtime,
            alerts: [createValidationAlert(behavior, failures), ...current.runtime.alerts].slice(0, 8),
          },
        };
      }

      const execution = executeButtonActions(behavior.actions, current.project, current.runtime);
      return {
        ...current,
        runtime: execution.runtime,
        project: execution.nextPageId
          ? {
              ...current.project,
              activePageId: execution.nextPageId,
            }
          : current.project,
      };
    });
  };

  const addRuleToElement = (elementId: string) => {
    const newRule: Rule = {
      id: createId("rule"),
      name: "Nueva regla",
      enabled: true,
      condition: {
        sourceElementId: elementId,
        operator: "equals",
        value: "",
      },
      actions: [
        {
          type: "show",
        },
      ],
    };

    updateElement(elementId, (element) => ({
      ...element,
      logic: [...element.logic, newRule],
    }));
  };

  const addPage = () => {
    setState((current) => {
      const page = createPage(`Página ${current.project.pages.length + 1}`);
      return {
        ...current,
        selectedElementId: null,
        project: {
          ...current.project,
          pages: [...current.project.pages, page],
          activePageId: page.id,
        },
      };
    });
  };

  const setActivePage = (pageId: string) => {
    setState((current) => ({
      ...current,
      selectedElementId: null,
      project: {
        ...current.project,
        activePageId: pageId,
      },
    }));
  };

  const deletePage = (pageId: string) => {
    setState((current) => {
      if (current.project.pages.length <= 1) {
        return current;
      }

      const pageIndex = current.project.pages.findIndex((page) => page.id === pageId);
      if (pageIndex === -1) {
        return current;
      }

      const nextPages = current.project.pages.filter((page) => page.id !== pageId);

      let nextActivePageId = current.project.activePageId;
      if (current.project.activePageId === pageId) {
        const fallbackPage = nextPages[Math.max(0, pageIndex - 1)] ?? nextPages[0];
        nextActivePageId = fallbackPage.id;
      }

      return {
        ...current,
        selectedElementId: null,
        project: {
          ...current.project,
          pages: nextPages,
          activePageId: nextActivePageId,
        },
      };
    });
  };

  const importProject = (project: ProjectModel) => {
    setState({
      project,
      selectedElementId: null,
      runtime: defaultRuntime,
    });
  };

  const dismissAlert = (alertId: string) => {
    setState((current) => ({
      ...current,
      runtime: {
        ...current.runtime,
        alerts: current.runtime.alerts.filter((alert) => alert.id !== alertId),
      },
    }));
  };

  return {
    state,
    activePage,
    selectedElement: state.selectedElementId
      ? findElementById(state.project, state.selectedElementId)
      : null,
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
  };
};
