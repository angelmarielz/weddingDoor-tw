"use client";

import { createContext, useContext } from "react";

export interface FlowEditApi {
  /** Toggle a checklist task's done state. Returns when the server has accepted. */
  onToggleTask?: (nodeId: string, done: boolean) => Promise<void> | void;
  /** Delete the node (and its underlying record if applicable). */
  onDeleteNode?: (nodeId: string) => Promise<void> | void;
  /** Whether the canvas is in edit mode (vs read-only). */
  editable?: boolean;
}

export const FlowEditContext = createContext<FlowEditApi>({});

export function useFlowEdit(): FlowEditApi {
  return useContext(FlowEditContext);
}
