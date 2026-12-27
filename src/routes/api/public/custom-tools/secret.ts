import { createFileRoute } from "@tanstack/react-router";

import { consumeLink, peekLink, putSecret } from "@/lib/nexus/custom-tools.server";

/**
 * One-time secret entry. The link works once and expires in 15 minutes. The
 * value goes straight into Vault and is never echoed back or put in chat.
 */
export const Route = createFileRoute("/api/public/custom-tools/secret")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = new URL(request.url).searchParams.get("t") ?? "";
        try {
          const row = await peekLink(token, "secret");
          return form(token, row.secret_name ?? "secret");
        } catch (error) {
          return page(message(error), 400);
        }
      },
      POST: async ({ request }) => {
        const body = await request.formData();
        const token = String(body.get("t") ?? "");
        const value = String(body.get("value") ?? "").trim();
        try {
          const row = await consumeLink(token, "secret");
          await putSecret(row.user_id, row.tool_id, row.secret_name ?? "", value);
          return page(`Saved. The ${escape(row.secret_name ?? "")} secret is set. You can close this page.`, 200);
        } catch (error) {
          return page(message(error), 400);
        }
      },
    },
  },
});

function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function form(token: string, name: string) {
  return page(
    `<form method="post"><p>Enter the <code>${escape(name)}</code> value. It is stored encrypted and never shown again.</p>` +
      `<input type="hidden" name="t" value="${escape(token)}"/>` +
      `<input type="password" name="value" autocomplete="off" required maxlength="4000" style="width:100%;padding:8px"/>` +
      `<p><button type="submit" style="padding:8px 16px">Save secret</button></p></form>`,
    200,
  );
}

function page(body: string, status: number) {
  const html = `<!doctype html><meta charset="utf-8"><title>Custom tools</title><body style="font-family:system-ui;max-width:520px;margin:40px auto">${body}</body>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
