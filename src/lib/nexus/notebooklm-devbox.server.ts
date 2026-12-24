import { NexusError } from "./errors";

/**
 * Client for the devbox NotebookLM API (~/notebook-api/server.py), which talks
 * to the user's Google account notebooks. Requires two server env vars:
 *   NOTEBOOKLM_BASE_URL     e.g. http://3.106.168.233:8790
 *   NOTEBOOKLM_SERVER_TOKEN the bearer token from ~/notebook-api/token
 */
function config(): { base: string; token: string } {
  const base = process.env["NOTEBOOKLM_BASE_URL"]?.replace(/\/$/, "");
  const token = process.env["NOTEBOOKLM_SERVER_TOKEN"];
  if (!base || !token) {
    throw new NexusError(
      "not_configured",
      "Google account notebooks are not configured. Set NOTEBOOKLM_BASE_URL and NOTEBOOKLM_SERVER_TOKEN.",
      503,
    );
  }
  return { base, token };
}

export async function devbox<T = unknown>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const { base, token } = config();
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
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
