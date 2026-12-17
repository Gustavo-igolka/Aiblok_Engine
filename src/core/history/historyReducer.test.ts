import { describe, expect, it } from "vitest";
import { createProject } from "../model/project";
import { projectReducer } from "../model/projectReducer";
import { canRedo, canUndo, createHistoryState, historyReducer } from "./historyReducer";

describe("historyReducer", () => {
  it("undoes and redoes a document change", () => {
    const initial = createHistoryState(createProject("First"));
    const changed = historyReducer(initial, { type: "project/rename", name: "Second" });

    expect(changed.present.name).toBe("Second");
    expect(canUndo(changed)).toBe(true);

    const undone = historyReducer(changed, { type: "history/undo" });
    expect(undone.present.name).toBe("First");
    expect(canRedo(undone)).toBe(true);

    const redone = historyReducer(undone, { type: "history/redo" });
    expect(redone.present.name).toBe("Second");
    expect(canRedo(redone)).toBe(false);
  });

  it("clears the redo branch after a new edit", () => {
    const initial = createHistoryState(createProject("First"));
    const changed = historyReducer(initial, { type: "project/rename", name: "Second" });
    const undone = historyReducer(changed, { type: "history/undo" });
    const branched = historyReducer(undone, { type: "project/rename", name: "Third" });

    expect(branched.present.name).toBe("Third");
    expect(canRedo(branched)).toBe(false);
  });

  it("does not create history for no-op commands", () => {
    const initial = createHistoryState(createProject("Same"));
    const unchanged = historyReducer(initial, { type: "element/remove", id: "missing" });
    expect(unchanged).toBe(initial);
    expect(canUndo(unchanged)).toBe(false);
  });

  it("keeps the history bounded", () => {
    let state = createHistoryState(createProject("0"));
    for (let index = 1; index <= 120; index += 1) {
      state = historyReducer(state, { type: "project/rename", name: String(index) });
    }
    expect(state.past).toHaveLength(100);
  });
});

describe("projectReducer", () => {
  it("adds, updates and removes elements", () => {
    const project = createProject();
    const element = { id: "test-element", kind: "text" as const, name: "Text", content: "Hello" };
    const added = projectReducer(project, { type: "element/add", element });
    expect(added.elements).toHaveLength(project.elements.length + 1);

    const updated = projectReducer(added, {
      type: "element/update", id: element.id, changes: { content: "Updated" },
    });
    expect(updated.elements.find((item) => item.id === element.id)?.content).toBe("Updated");

    const removed = projectReducer(updated, { type: "element/remove", id: element.id });
    expect(removed.elements.some((item) => item.id === element.id)).toBe(false);
  });

  it("rejects duplicate element IDs", () => {
    const project = createProject();
    const duplicate = project.elements[0];
    expect(projectReducer(project, { type: "element/add", element: duplicate })).toBe(project);
  });
});
