import { prisma } from "@/lib/db";
import { subscribeProject } from "@/lib/realtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/p/[token]/events
 *
 * Server-Sent Events stream that emits whenever the project's data changes.
 * Token can be either edit or view — both benefit from live updates.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  // Single query that accepts either token shape — view-token holders
  // previously paid for two findUniques (edit lookup miss → view lookup hit).
  const project = await prisma.project.findFirst({
    where: { OR: [{ editToken: token }, { viewToken: token }] },
    select: { id: true },
  });
  if (!project) {
    return new Response("not_found", { status: 404 });
  }

  const projectId = project.id;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch {
          /* controller closed */
        }
      };

      send(`retry: 5000\n\n`);
      send(`event: hello\ndata: ${JSON.stringify({ at: Date.now() })}\n\n`);

      const unsub = subscribeProject(projectId, (ev) => {
        send(`event: change\ndata: ${JSON.stringify(ev)}\n\n`);
      });

      const heartbeat = setInterval(() => {
        send(`: heartbeat ${Date.now()}\n\n`);
      }, 25_000);

      const close = () => {
        clearInterval(heartbeat);
        unsub();
        try {
          controller.close();
        } catch {
          /* ignore */
        }
      };

      req.signal?.addEventListener?.("abort", close);
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
