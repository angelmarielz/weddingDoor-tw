import type { Node, NodeChange, Edge, EdgeChange } from "reactflow";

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
 * Using `require()` keeps these helpers tree-shake friendly when the bundler
 * inlines this file into client chunks — same behaviour as before extraction.
 */
export function applyChanges<T>(
  changes: NodeChange[],
  nodes: Node<T>[],
): Node<T>[] {
   
  const { applyNodeChanges } = require("reactflow") as typeof import("reactflow");
  return applyNodeChanges(changes, nodes);
}

export function applyEdgeChanges(changes: EdgeChange[], edges: Edge[]): Edge[] {
   
  const { applyEdgeChanges: apply } = require("reactflow") as typeof import("reactflow");
  return apply(changes, edges);
}
