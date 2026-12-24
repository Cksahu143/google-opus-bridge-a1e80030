import { NexusError } from "./errors";

/**
 * Client for the NotebookLM devbox API, reached through the notebooklm-proxy
 * Edge Function (the same route the Notebooks page uses, which works).
 *
 * The connector has no Supabase user session, so it authenticates to the proxy
 * with a shared bridge key instead of a user JWT. Server env vars:
 *   SUPABASE_URL          e.g. https://bjamfhlopmawtnzwwicu.supabase.co
 *   NOTEBOOKLM_MCP_KEY    must match the NOTEBOOKLM_MCP_KEY secret on the Edge Function
 */
function config(): { base: string; key: string } {
  const supabaseUrl = (process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"])?.replace(/\/$/, "");
  const key = process.env["NOTEBOOKLM_MCP_KEY"];
  if (!supabaseUrl || !key) {
    throw new NexusError(
      "not_configured",
      "Google account notebooks are not configured. Set SUPABASE_URL and NOTEBOOKLM_MCP_KEY.",
      503,
    );
  }
  return { base: `${supabaseUrl}/functions/v1/notebooklm-proxy`, key };
}

export async function devbox<T = unknown>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const { base, key } = config();
  const headers: Record<string, string> = { "x-bridge-key": key };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : null,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new NexusError(
      "notebooklm_error",
      String((data as { error?: string }).error ?? `Google notebook request failed (${res.status}).`),
      res.status,
    );
  }
  return data as T;
}
