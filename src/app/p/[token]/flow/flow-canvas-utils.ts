import {
  applyNodeChanges as rfApplyNodeChanges,
  applyEdgeChanges as rfApplyEdgeChanges,
  type Node,
  type NodeChange,
  type Edge,
  type EdgeChange,
} from "reactflow";

/** 任務分類選項，順序與 wizard / checklist 對齊 */
export const TASK_CATEGORIES = [
  "前置",
  "場地",
  "婚紗",
  "賓客",
  "禮俗",
  "預算",
  "喜餅",
  "流程",
  "當日",
  "後續",
  "其他",
];

/**
 * Local wrappers around React Flow's `applyNodeChanges` / `applyEdgeChanges`.
 * Static ESM import lets the bundler dedupe with `flow-canvas.tsx`'s import
 * of the same module (the previous `require("reactflow")` defeated tree-shaking
 * and pulled the whole module into this file's chunk separately).
 */
export function applyChanges<T>(
  changes: NodeChange[],
  nodes: Node<T>[],
): Node<T>[] {
  return rfApplyNodeChanges(changes, nodes);
}

export function applyEdgeChanges(changes: EdgeChange[], edges: Edge[]): Edge[] {
  return rfApplyEdgeChanges(changes, edges);
}
