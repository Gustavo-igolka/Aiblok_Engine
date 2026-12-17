import type { ProjectDocument, ProjectElement } from "./project";

export type ProjectAction =
  | { type: "project/rename"; name: string }
  | { type: "element/add"; element: ProjectElement }
  | { type: "element/update"; id: string; changes: Partial<Pick<ProjectElement, "name" | "content">> }
  | { type: "element/remove"; id: string };

export function projectReducer(
  project: ProjectDocument,
  action: ProjectAction,
): ProjectDocument {
  switch (action.type) {
    case "project/rename":
      return { ...project, name: action.name };

    case "element/add":
      if (project.elements.some((element) => element.id === action.element.id)) {
        return project;
      }
      return { ...project, elements: [...project.elements, action.element] };

    case "element/update":
      if (!project.elements.some((element) => element.id === action.id)) {
        return project;
      }
      return {
        ...project,
        elements: project.elements.map((element) =>
          element.id === action.id ? { ...element, ...action.changes } : element,
        ),
      };

    case "element/remove":
      if (!project.elements.some((element) => element.id === action.id)) {
        return project;
      }
      return {
        ...project,
        elements: project.elements.filter((element) => element.id !== action.id),
      };

    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}
