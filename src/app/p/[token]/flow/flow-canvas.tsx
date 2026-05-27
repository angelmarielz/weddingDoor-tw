"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
  ConnectionMode,
  MarkerType,
  addEdge,
} from "reactflow";
import "reactflow/dist/style.css";
import { FLOW_NODE_TYPES } from "./nodes";
import { autoLayout } from "@/lib/flow-layout";
import type { WdFlow, WdFlowNode } from "@/lib/flow-builder";
import {
  resetLayoutAction,
  saveLayoutAction,
  saveNodePositionAction,
} from "./actions";

type Props = {
  token: string;
  flow: WdFlow;
};

export function FlowCanvas({ token, flow }: Props) {
  return (
    <ReactFlowProvider>
      <InnerCanvas token={token} flow={flow} />
    </ReactFlowProvider>
  );
}

function InnerCanvas({ token, flow }: Props) {
  // Convert WdFlow → React Flow shape
  const layout = useMemo(() => autoLayout(flow), [flow]);

  const initialNodes: Node<WdFlowNode>[] = useMemo(
    () =>
      flow.nodes.map((n) => ({
        id: n.id,
        type: n.kind,
        position: n.pos ?? layout.get(n.id) ?? { x: 0, y: 0 },
        data: n,
      })),
    [flow, layout],
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      flow.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: e.kind === "depends",
        type: "smoothstep",
        style: {
          stroke: e.kind === "depends" ? "#c44569" : "#cdc1ba",
          strokeWidth: 1.6,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: e.kind === "depends" ? "#c44569" : "#cdc1ba",
        },
      })),
    [flow],
  );

  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);

  // Re-sync when source data changes server-side
  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);
  useEffect(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  /* ── Drag persistence ── */
  const dragSavedRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) => {
        const next = applyChanges(changes, nds);
        // Detect drag-stop and persist position
        for (const c of changes) {
          if (c.type === "position" && c.dragging === false) {
            const updated = next.find((n) => n.id === c.id);
            if (updated) {
              const prev = dragSavedRef.current.get(c.id);
              if (prev) clearTimeout(prev);
              const timer = setTimeout(() => {
                saveNodePositionAction(
                  token,
                  updated.id,
                  updated.position.x,
                  updated.position.y,
                ).catch(() => null);
              }, 80);
              dragSavedRef.current.set(c.id, timer);
            }
          }
        }
        return next;
      });
    },
    [setNodes, token],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    [setEdges],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            type: "smoothstep",
            animated: true,
            style: { stroke: "#c44569", strokeWidth: 1.6 },
            markerEnd: { type: MarkerType.ArrowClosed, color: "#c44569" },
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  /* ── Auto-arrange button ── */
  const [arranging, setArranging] = useState(false);
  async function autoArrange() {
    setArranging(true);
    const positions = autoLayout(flow);
    const updates: { nodeKey: string; x: number; y: number }[] = [];
    setNodes((nds) =>
      nds.map((n) => {
        const p = positions.get(n.id);
        if (!p) return n;
        updates.push({ nodeKey: n.id, x: p.x, y: p.y });
        return { ...n, position: p };
      }),
    );
    try {
      await saveLayoutAction(token, updates);
    } catch {}
    setArranging(false);
  }

  async function resetLayout() {
    if (!confirm("確定要清除所有手動位置並重新自動排版嗎？")) return;
    setArranging(true);
    await resetLayoutAction(token).catch(() => null);
    const positions = autoLayout(flow);
    setNodes((nds) =>
      nds.map((n) => {
        const p = positions.get(n.id);
        return p ? { ...n, position: p } : n;
      }),
    );
    setArranging(false);
  }

  return (
    <div className="relative w-full h-[calc(100vh-7rem)] sm:h-[calc(100vh-6rem)] rounded-2xl border border-line bg-paper/60 overflow-hidden">
      {/* Top toolbar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto bg-paper/85 backdrop-blur border border-line-soft rounded-full px-3 py-1.5 text-[11.5px] text-ink-soft shadow-sm">
          {flow.nodes.length} 個節點 ・ {flow.edges.length} 條連線
        </div>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            onClick={autoArrange}
            disabled={arranging}
            className="text-[11.5px] px-3 py-1.5 rounded-full bg-paper border border-line hover:border-rouge-soft hover:text-rouge transition-colors disabled:opacity-50 shadow-sm"
          >
            {arranging ? "排版中…" : "✦ 整理畫面"}
          </button>
          <button
            type="button"
            onClick={resetLayout}
            disabled={arranging}
            className="text-[11.5px] px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:border-rouge-soft hover:text-rouge transition-colors disabled:opacity-50 shadow-sm"
          >
            重設位置
          </button>
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={FLOW_NODE_TYPES}
        connectionMode={ConnectionMode.Loose}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.2}
        maxZoom={1.6}
      >
        <Background gap={20} color="#e2dad3" />
        <Controls
          showInteractive={false}
          position="bottom-left"
          className="!bg-paper/90 !backdrop-blur !border !border-line-soft !rounded-xl !shadow-sm"
        />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            const data = n.data as WdFlowNode | undefined;
            return (
              {
                rouge: "#c44569",
                plum: "#8a4d96",
                gold: "#b48f4a",
                jade: "#4a8d72",
                ink: "#1f1416",
              } as Record<string, string>
            )[data?.tone ?? "ink"];
          }}
          maskColor="rgba(251, 246, 241, 0.7)"
          className="!bg-paper/90 !backdrop-blur !border !border-line-soft !rounded-xl !shadow-sm"
        />
      </ReactFlow>
    </div>
  );
}

/* ─── Local helpers that work around React Flow's internal types ─── */

function applyChanges<T>(
  changes: NodeChange[],
  nodes: Node<T>[],
): Node<T>[] {
  // Use React Flow's applyNodeChanges for correctness
  // We avoid importing it at the top level to keep tree-shaking happy
   
  const { applyNodeChanges } = require("reactflow") as typeof import("reactflow");
  return applyNodeChanges(changes, nodes);
}

function applyEdgeChanges(changes: EdgeChange[], edges: Edge[]): Edge[] {
   
  const { applyEdgeChanges: apply } = require("reactflow") as typeof import("reactflow");
  return apply(changes, edges);
}
