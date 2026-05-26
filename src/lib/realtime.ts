/**
 * 簡易 in-memory pub/sub — 給 SSE 即時協作用。
 * 適合單一 dev / Node process。多副本部署需改用 Redis pub/sub 或 Pusher。
 */

type Subscriber = (event: ProjectEvent) => void;

export interface ProjectEvent {
  type: "change";
  module?: string; // "guests" | "budget" | "seating" | ...
  at: number;
}

const subscribers = new Map<string, Set<Subscriber>>();

export function subscribeProject(
  projectId: string,
  cb: Subscriber,
): () => void {
  let set = subscribers.get(projectId);
  if (!set) {
    set = new Set();
    subscribers.set(projectId, set);
  }
  set.add(cb);
  return () => {
    set!.delete(cb);
    if (set!.size === 0) subscribers.delete(projectId);
  };
}

export function notifyProject(projectId: string, module?: string) {
  const set = subscribers.get(projectId);
  if (!set || set.size === 0) return;
  const event: ProjectEvent = {
    type: "change",
    module,
    at: Date.now(),
  };
  for (const cb of set) {
    try {
      cb(event);
    } catch {
      /* ignore subscriber errors */
    }
  }
}
