import type { ProjectModel } from "@/types/builder";

const STORAGE_KEY = "ui-mockup-logic-builder-project";

export const loadProjectFromStorage = (): ProjectModel | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as ProjectModel;
  } catch {
    return null;
  }
};

export const saveProjectToStorage = (project: ProjectModel) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
};

export const clearProjectStorage = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
};

export { STORAGE_KEY };
