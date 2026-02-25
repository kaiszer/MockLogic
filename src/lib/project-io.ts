import { createId } from "@/lib/id";
import type { ProjectModel } from "@/types/builder";

const DOWNLOAD_FILENAME = "ui-mockup-project.json";

export const exportProject = (project: ProjectModel) => {
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = DOWNLOAD_FILENAME;
  link.click();
  URL.revokeObjectURL(url);
};

const isValidProject = (data: unknown): data is ProjectModel => {
  if (!data || typeof data !== "object") {
    return false;
  }

  const candidate = data as Partial<ProjectModel>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    Array.isArray(candidate.pages) &&
    candidate.pages.length > 0 &&
    typeof candidate.activePageId === "string"
  );
};

export const importProjectFromFile = async (file: File): Promise<ProjectModel> => {
  const content = await file.text();
  const parsed = JSON.parse(content) as unknown;

  if (!isValidProject(parsed)) {
    throw new Error("Archivo JSON inválido para este proyecto.");
  }

  const project = parsed as ProjectModel;

  return {
    ...project,
    id: project.id || createId("project"),
  };
};
