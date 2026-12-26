import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "node:crypto";

import { db, getSecret, recordWebhookEvent } from "@/lib/nexus/custom-tools.server";

/**
 * Public webhook receiver. Each tool has its own unguessable token; a request
 * with the wrong token is rejected and nothing is stored.
 */
export const Route = createFileRoute("/api/public/custom-tools/webhook/$toolId/$token")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        try {
          const client = await db();
          const { data, error } = await client
            .from("custom_tools")
            .select("id, user_id, spec")
            .eq("id", params.toolId)
            .maybeSingle();
          if (error || !data) return new Response("Not found", { status: 404 });
          const row = data as { id: string; user_id: string; spec: { webhook?: { enabled: boolean } } };
          if (!row.spec.webhook?.enabled) return new Response("Not found", { status: 404 });
          const expected = await getSecret(row.id, "webhook_token");
          if (!expected || !safeEqual(expected, params.token)) return new Response("Forbidden", { status: 403 });

          const headers: Record<string, string> = {};
          for (const name of ["content-type", "user-agent", "x-github-event", "x-event-type"]) {
            const v = request.headers.get(name);
            if (v) headers[name] = v.slice(0, 200);
          }
          const raw = (await request.text()).slice(0, 100_000);
          let payload: unknown = raw;
          try {
            payload = raw ? JSON.parse(raw) : null;
          } catch {
            payload = raw;
          }
          await recordWebhookEvent({ toolId: row.id, userId: row.user_id, headers, payload });
          return new Response("ok", { status: 200 });
        } catch {
          return new Response("Error", { status: 500 });
        }
      },
    },
  },
});

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
