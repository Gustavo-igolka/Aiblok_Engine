import type { ProjectDocument } from "../model/project";
import { projectReducer, type ProjectAction } from "../model/projectReducer";

export type HistoryState = {
  past: ProjectDocument[];
  present: ProjectDocument;
  future: ProjectDocument[];
};

export type HistoryAction =
  | ProjectAction
  | { type: "history/undo" }
  | { type: "history/redo" };

const HISTORY_LIMIT = 100;

export function createHistoryState(project: ProjectDocument): HistoryState {
  return { past: [], present: project, future: [] };
}

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === "history/undo") {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future],
    };
  }

  if (action.type === "history/redo") {
    if (state.future.length === 0) return state;
    const next = state.future[0];
    return {
      past: [...state.past, state.present].slice(-HISTORY_LIMIT),
      present: next,
      future: state.future.slice(1),
    };
  }

  const next = projectReducer(state.present, action);
  if (next === state.present) return state;

  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
  };
}

export function canUndo(state: HistoryState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: HistoryState): boolean {
  return state.future.length > 0;
}
