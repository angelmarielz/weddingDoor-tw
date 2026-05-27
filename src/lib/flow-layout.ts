/**
 * Dagre-powered auto-layout for the flow chart.
 * Returns a Map of node id → {x, y}.
 *
 * Pure function; doesn't touch React state or the DB.
 */

import dagre from "dagre";
import type { WdFlow, WdFlowNode } from "./flow-builder";

const NODE_SIZE: Record<WdFlowNode["kind"], { w: number; h: number }> = {
  milestone: { w: 200, h: 100 },
  task: { w: 220, h: 76 },
  decision: { w: 180, h: 100 },
  budget: { w: 180, h: 80 },
  person: { w: 160, h: 80 },
  reminder: { w: 200, h: 80 },
};

export function autoLayout(flow: WdFlow): Map<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "LR",     // left → right (婚前 → 婚後)
    nodesep: 30,
    ranksep: 80,
    marginx: 40,
    marginy: 40,
  });

  for (const n of flow.nodes) {
    const size = NODE_SIZE[n.kind];
    g.setNode(n.id, { width: size.w, height: size.h });
  }
  for (const e of flow.edges) {
    if (g.hasNode(e.source) && g.hasNode(e.target)) {
      g.setEdge(e.source, e.target);
    }
  }

  dagre.layout(g);

  const out = new Map<string, { x: number; y: number }>();
  for (const n of flow.nodes) {
    const node = g.node(n.id);
    if (!node) continue;
    // dagre gives the centre; React Flow expects top-left.
    out.set(n.id, {
      x: node.x - node.width / 2,
      y: node.y - node.height / 2,
    });
  }
  return out;
}
