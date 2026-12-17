export type ElementKind = "heading" | "text" | "button" | "image" | "container";

export type ProjectElement = {
  id: string;
  kind: ElementKind;
  name: string;
  content: string;
};

export type ProjectDocument = {
  schemaVersion: 1;
  id: string;
  name: string;
  elements: ProjectElement[];
};

export type NewElementInput = Pick<ProjectElement, "kind" | "name" | "content">;

export function createId(prefix: string): string {
  const value = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  return `${prefix}-${value}`;
}

export function createProject(name = "Untitled project"): ProjectDocument {
  return {
    schemaVersion: 1,
    id: createId("project"),
    name,
    elements: [
      { id: "welcome-title", kind: "heading", name: "Heading", content: "Build something great." },
      { id: "welcome-text", kind: "text", name: "Text", content: "Your next web project starts here." },
      { id: "welcome-button", kind: "button", name: "Button", content: "Get started" },
    ],
  };
}

export function createElement(input: NewElementInput): ProjectElement {
  return { ...input, id: createId(input.kind) };
}

export function isProjectDocument(value: unknown): value is ProjectDocument {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<ProjectDocument>;
  if (
    candidate.schemaVersion !== 1 ||
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    !Array.isArray(candidate.elements)
  ) {
    return false;
  }

  const ids = new Set<string>();
  return candidate.elements.every((item) => {
    if (!item || typeof item !== "object") return false;
    const element = item as Partial<ProjectElement>;
    const valid =
      typeof element.id === "string" &&
      element.id.length > 0 &&
      !ids.has(element.id) &&
      (["heading", "text", "button", "image", "container"] as const).includes(element.kind as ElementKind) &&
      typeof element.name === "string" &&
      typeof element.content === "string";

    if (valid) ids.add(element.id as string);
    return valid;
  });
}
