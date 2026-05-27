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
import { FlowEditContext } from "./edit-context";
import { autoLayout } from "@/lib/flow-layout";
import type { WdFlow, WdFlowNode } from "@/lib/flow-builder";
import {
  createFlowEdgeAction,
  createFlowTaskAction,
  deleteFlowEdgeAction,
  deleteFlowNodeAction,
  resetLayoutAction,
  saveLayoutAction,
  saveNodePositionAction,
  toggleFlowTaskAction,
} from "./actions";

type Props = {
  token: string;
  flow: WdFlow;
};

const TASK_CATEGORIES = [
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
      flow.edges.map((e) => {
        const isCustom = e.kind === "custom";
        const isDepends = e.kind === "depends";
        const stroke = isCustom ? "#8a4d96" : isDepends ? "#c44569" : "#cdc1ba";
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          animated: isDepends || isCustom,
          type: "smoothstep",
          // Mark whether this edge is user-created so we know if it's
          // safe to persist deletion when React Flow emits onEdgesChange.
          data: { kind: e.kind ?? "auto" },
          deletable: isCustom,
          style: {
            stroke,
            strokeWidth: isCustom ? 2 : 1.6,
            strokeDasharray: isCustom ? "0" : undefined,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: stroke,
          },
        } satisfies Edge;
      }),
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
      // Persist removal of user-created edges (id begins with "custom:")
      for (const c of changes) {
        if (c.type === "remove" && c.id.startsWith("custom:")) {
          const edgeRowId = c.id.slice("custom:".length);
          deleteFlowEdgeAction(token, edgeRowId).catch(() => null);
        }
      }
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    [setEdges, token],
  );

  /**
   * User dragged from one node handle to another. Persist the edge so it
   * survives reloads. We use a temporary local id, then swap to the real
   * "custom:<dbId>" id once the server returns. If the server rejects, we
   * roll back the local edge to keep state honest.
   */
  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      if (connection.source === connection.target) return;
      const tempId = `tmp-${connection.source}-${connection.target}-${Date.now()}`;
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: tempId,
            type: "smoothstep",
            animated: true,
            data: { kind: "custom" },
            deletable: true,
            style: { stroke: "#8a4d96", strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: "#8a4d96" },
          },
          eds,
        ),
      );
      createFlowEdgeAction(token, connection.source, connection.target)
        .then((res) => {
          if (res.ok) {
            setEdges((eds) =>
              eds.map((e) =>
                e.id === tempId ? { ...e, id: `custom:${res.edgeId}` } : e,
              ),
            );
          } else {
            setEdges((eds) => eds.filter((e) => e.id !== tempId));
          }
        })
        .catch(() => {
          setEdges((eds) => eds.filter((e) => e.id !== tempId));
        });
    },
    [setEdges, token],
  );

  /* ── Auto-arrange / reset / new task ── */
  const [arranging, setArranging] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);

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

  /* ── Edit-context API (passed to TaskNode via React context) ── */
  const editApi = useMemo(
    () => ({
      editable: true,
      async onToggleTask(nodeId: string, done: boolean) {
        // Optimistic UI flip
        setNodes((nds) =>
          nds.map((n) =>
            n.id === nodeId ? { ...n, data: { ...n.data, done } } : n,
          ),
        );
        const res = await toggleFlowTaskAction(token, nodeId, done);
        if (!res.ok) {
          // Roll back on failure
          setNodes((nds) =>
            nds.map((n) =>
              n.id === nodeId ? { ...n, data: { ...n.data, done: !done } } : n,
            ),
          );
        }
      },
      async onDeleteNode(nodeId: string) {
        setNodes((nds) => nds.filter((n) => n.id !== nodeId));
        setEdges((eds) =>
          eds.filter((e) => e.source !== nodeId && e.target !== nodeId),
        );
        const res = await deleteFlowNodeAction(token, nodeId);
        if (!res.ok) {
          // Server will re-render via revalidate; nothing more to do.
        }
      },
    }),
    [token, setNodes, setEdges],
  );

  return (
    <FlowEditContext.Provider value={editApi}>
      <div className="relative w-full h-[calc(100vh-7rem)] sm:h-[calc(100vh-6rem)] rounded-2xl border border-line bg-paper/60 overflow-hidden">
        {/* Top toolbar */}
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto bg-paper/85 backdrop-blur border border-line-soft rounded-full px-3 py-1.5 text-[11.5px] text-ink-soft shadow-sm">
            {flow.nodes.length} 個節點 ・ {flow.edges.length} 條連線
          </div>
          <div className="pointer-events-auto flex gap-2 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => setComposeOpen((v) => !v)}
              className="text-[11.5px] px-3 py-1.5 rounded-full bg-rouge text-white hover:bg-rouge-deep transition-colors shadow-sm"
            >
              + 新增任務
            </button>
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

        {composeOpen && (
          <ComposeTaskCard
            token={token}
            onClose={() => setComposeOpen(false)}
          />
        )}

        {/* Quick legend at bottom-middle */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-auto bg-paper/85 backdrop-blur border border-line-soft rounded-full px-3 py-1 text-[10.5px] text-ink-soft shadow-sm hidden sm:flex items-center gap-3">
          <span>● 點 ✓ 完成任務</span>
          <span className="text-ink-mute">·</span>
          <span>● 拖節點邊緣連線</span>
          <span className="text-ink-mute">·</span>
          <span>● 選紫色連線按 Del 刪除</span>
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
          deleteKeyCode={["Delete", "Backspace"]}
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
    </FlowEditContext.Provider>
  );
}

/* ─── Inline 「新增任務」 form ───────────────────────────────────── */

function ComposeTaskCard({
  token,
  onClose,
}: {
  token: string;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("其他");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) {
      setError("給任務取個名字。");
      return;
    }
    setError(null);
    setPending(true);
    const res = await createFlowTaskAction(token, t, category);
    setPending(false);
    if (res.ok) {
      setTitle("");
      // Keep the form open in case the user wants to add more
    } else {
      setError(res.error ?? "建立失敗");
    }
  }

  return (
    <div className="absolute top-14 right-3 z-20 w-[min(20rem,90vw)] bg-paper border-2 border-rouge/30 ring-2 ring-rouge-soft/40 rounded-2xl p-4 shadow-2xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-sm">新增任務</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-ink-soft hover:text-rouge text-xs"
          aria-label="關閉"
        >
          ✕
        </button>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-[10.5px] uppercase tracking-wider text-ink-mute block mb-1">
            任務名稱
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            placeholder="例：訂下午茶試喝"
            maxLength={120}
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>
        <div>
          <label className="text-[10.5px] uppercase tracking-wider text-ink-mute block mb-1">
            分類
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TASK_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`text-[11px] px-2 py-1 rounded-full border transition-colors ${
                  category === c
                    ? "bg-rouge text-white border-rouge"
                    : "bg-white border-line-soft text-ink-soft hover:border-rouge/30"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {error && (
          <div className="text-xs text-rouge-deep bg-rouge/10 border border-rouge/30 rounded px-2 py-1">
            {error}
          </div>
        )}
        <div className="flex justify-between items-center pt-1">
          <span className="text-[10.5px] text-ink-mute">
            建立後會自動加到清單
          </span>
          <button
            type="submit"
            disabled={pending}
            className="text-[12px] px-3 py-1.5 rounded-full bg-rouge text-white hover:bg-rouge-deep disabled:opacity-50 transition-colors"
          >
            {pending ? "建立中…" : "✦ 建立"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Local helpers that work around React Flow's internal types ─── */

function applyChanges<T>(
  changes: NodeChange[],
  nodes: Node<T>[],
): Node<T>[] {
   
  const { applyNodeChanges } = require("reactflow") as typeof import("reactflow");
  return applyNodeChanges(changes, nodes);
}

function applyEdgeChanges(changes: EdgeChange[], edges: Edge[]): Edge[] {
   
  const { applyEdgeChanges: apply } = require("reactflow") as typeof import("reactflow");
  return apply(changes, edges);
}
