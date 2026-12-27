import { createFileRoute } from "@tanstack/react-router";
import { createHash, randomBytes } from "node:crypto";

import {
  consumeLink,
  createLink,
  db,
  getSecret,
  loadTool,
  putSecret,
} from "@/lib/nexus/custom-tools.server";

/** Starts OAuth for a custom tool. The link works once and expires in 15 minutes. */
export const Route = createFileRoute("/api/public/custom-tools/oauth/start")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        try {
          const row = await consumeLink(url.searchParams.get("t") ?? "", "oauth_start");
          const client = await db();
          const { data, error } = await client
            .from("custom_tools")
            .select("slug")
            .eq("id", row.tool_id)
            .eq("user_id", row.user_id)
            .maybeSingle();
          if (error || !data) return text("Tool not found.", 404);
          const tool = await loadTool(row.user_id, (data as { slug: string }).slug);
          if (!tool.spec.oauth) return text("This tool has no OAuth configuration.", 400);
          const clientId = await getSecret(tool.id, "oauth_client_id");
          if (!clientId) return text("Set the oauth_client_id secret first.", 409);

          // PKCE (S256). The verifier stays server-side in Vault; only the challenge is sent.
          const verifier = randomBytes(48).toString("base64url");
          const challenge = createHash("sha256").update(verifier).digest("base64url");
          await putSecret(row.user_id, tool.id, "oauth_pkce_verifier", verifier);

          const state = await createLink({ kind: "oauth_state", userId: row.user_id, toolId: tool.id });
          const authorize = new URL(tool.spec.oauth.authorizeUrl);
          authorize.searchParams.set("client_id", clientId);
          authorize.searchParams.set("redirect_uri", `${url.origin}/api/public/custom-tools/oauth/callback`);
          authorize.searchParams.set("response_type", "code");
          authorize.searchParams.set("scope", tool.spec.oauth.scopes.join(" "));
          authorize.searchParams.set("code_challenge", challenge);
          authorize.searchParams.set("code_challenge_method", "S256");
          authorize.searchParams.set("state", state);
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
