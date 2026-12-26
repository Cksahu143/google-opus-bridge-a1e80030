import { createFileRoute } from "@tanstack/react-router";

import { db, getSecret, loadTool, signPayload, verifyPayload } from "@/lib/nexus/custom-tools.server";

/** Starts OAuth for a custom tool. The link is signed and expires in 15 minutes. */
export const Route = createFileRoute("/api/public/custom-tools/oauth/start")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        try {
          const payload = verifyPayload<{ kind: string; userId: string; toolId: string }>(
            url.searchParams.get("t") ?? "",
          );
          if (payload.kind !== "oauth") return text("Invalid link.", 400);
          const client = await db();
          const { data, error } = await client
            .from("custom_tools")
            .select("slug")
            .eq("id", payload.toolId)
            .eq("user_id", payload.userId)
            .maybeSingle();
          if (error || !data) return text("Tool not found.", 404);
          const tool = await loadTool(payload.userId, (data as { slug: string }).slug);
          if (!tool.spec.oauth) return text("This tool has no OAuth configuration.", 400);
          const clientId = await getSecret(tool.id, "oauth_client_id");
          if (!clientId) return text("Set the oauth_client_id secret first.", 409);

          const authorize = new URL(tool.spec.oauth.authorizeUrl);
          authorize.searchParams.set("client_id", clientId);
          authorize.searchParams.set("redirect_uri", `${url.origin}/api/public/custom-tools/oauth/callback`);
          authorize.searchParams.set("response_type", "code");
          authorize.searchParams.set("scope", tool.spec.oauth.scopes.join(" "));
          authorize.searchParams.set(
            "state",
            signPayload({ kind: "oauth_state", userId: payload.userId, toolId: tool.id, exp: Date.now() + 10 * 60_000 }),
          );
          return Response.redirect(authorize.toString(), 302);
        } catch (error) {
          return text(error instanceof Error ? error.message : "Could not start OAuth.", 400);
        }
      },
    },
  },
});

function text(body: string, status: number) {
  return new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
