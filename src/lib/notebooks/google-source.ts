// Client-side calls to the Google account NotebookLM source, via the
// notebooklm-proxy Edge Function (which forwards to the devbox API).

export type NotebookSource = "google" | "nexus";

export interface GoogleNotebookSummary {
  id: string;
  title: string;
  description: string | null;
  sourceCount: number;
  updated_at: string;
  url: string;
}

const FUNCTIONS_URL =
  (import.meta.env["VITE_SUPABASE_FUNCTIONS_URL"] as string | undefined) ||
  (import.meta.env["VITE_SUPABASE_URL"]
    ? `${import.meta.env["VITE_SUPABASE_URL"]}/functions/v1`
    : "https://bjamfhlopmawtnzwwicu.supabase.co/functions/v1");

const PROXY = `${FUNCTIONS_URL}/notebooklm-proxy`;

async function proxyGet<T>(accessToken: string, path: string): Promise<T> {
  const res = await fetch(`${PROXY}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error ?? `NotebookLM request failed (${res.status}).`);
  return body as T;
}

interface DevboxNotebook {
  id: string;
  title: string;
  modified_at?: string;
  created_at?: string;
}

export async function listGoogleNotebooks(accessToken: string): Promise<GoogleNotebookSummary[]> {
  const data = await proxyGet<{ notebooks: DevboxNotebook[] }>(accessToken, "/v1/notebooks");
  return (data.notebooks ?? []).map((n) => ({
    id: n.id,
    title: n.title,
    description: null,
    sourceCount: 0,
    updated_at: n.modified_at ?? n.created_at ?? "",
    url: `https://notebook.google.com/notebook/${n.id}`,
  }));
}

export async function getGoogleNotebook(accessToken: string, notebookId: string) {
  return proxyGet<unknown>(accessToken, `/v1/notebooks/${encodeURIComponent(notebookId)}`);
}
