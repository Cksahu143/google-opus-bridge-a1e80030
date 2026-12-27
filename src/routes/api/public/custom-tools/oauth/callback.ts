import { createFileRoute } from "@tanstack/react-router";

import { db, getSecret, loadTool, putSecret, verifyPayload } from "@/lib/nexus/custom-tools.server";

/**
 * OAuth redirect target for custom tools. Exchanges the code server-side and
 * stores the access and refresh tokens in Vault. Tokens are never returned.
 */
export const Route = createFileRoute("/api/public/custom-tools/oauth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("error")) return page("The provider declined the connection.", 400);
        const code = url.searchParams.get("code") ?? "";
        const state = url.searchParams.get("state") ?? "";
        if (!code || !state) return page("Missing code or state.", 400);
        try {
          const payload = verifyPayload<{ kind: string; userId: string; toolId: string }>(state);
          if (payload.kind !== "oauth_state") return page("Invalid state.", 400);
          const client = await db();
          const { data, error } = await client
            .from("custom_tools")
            .select("slug")
            .eq("id", payload.toolId)
            .eq("user_id", payload.userId)
            .maybeSingle();
          if (error || !data) return page("Tool not found.", 404);
          const tool = await loadTool(payload.userId, (data as { slug: string }).slug);
          if (!tool.spec.oauth) return page("This tool has no OAuth configuration.", 400);
          const clientId = await getSecret(tool.id, "oauth_client_id");
          const clientSecret = await getSecret(tool.id, "oauth_client_secret");
          if (!clientId || !clientSecret) return page("Set the OAuth client id and secret first.", 409);

          const verifier = await getSecret(tool.id, "oauth_pkce_verifier");
          if (!verifier) return page("Connection expired. Start again.", 400);

          const res = await fetch(tool.spec.oauth.tokenUrl, {
            method: "POST",
            headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
            body: new URLSearchParams({
              grant_type: "authorization_code",
              code,
              redirect_uri: `${url.origin}/api/public/custom-tools/oauth/callback`,
              client_id: clientId,
              client_secret: clientSecret,
              code_verifier: verifier,
            }),
            redirect: "error",
            signal: AbortSignal.timeout(15_000),
          });
          const body = (await res.json().catch(() => null)) as { access_token?: string; refresh_token?: string } | null;
          if (!res.ok || !body?.access_token) return page("The token exchange failed. Try connecting again.", 502);
          await putSecret(payload.userId, tool.id, "oauth_access_token", body.access_token);
          if (body.refresh_token) await putSecret(payload.userId, tool.id, "oauth_refresh_token", body.refresh_token);
          return page("Connected. You can close this page.", 200);
        } catch (error) {
          return page(error instanceof Error ? error.message : "OAuth failed.", 400);
        }
      },
    },
  },
});

function page(body: string, status: number) {
  return new Response(`<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;max-width:520px;margin:40px auto">${body}</body>`, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
