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

export type ArtifactKind =
  | "audio"
  | "video"
  | "slide-deck"
  | "mind-map"
  | "report"
  | "flashcards"
  | "quiz"
  | "infographic";

export const ARTIFACT_KINDS: ArtifactKind[] = [
  "audio",
  "video",
  "slide-deck",
  "mind-map",
  "report",
  "flashcards",
  "quiz",
  "infographic",
];

export interface GoogleArtifact {
  id: string;
  title: string;
  kind: string;
  status: string;
}

const FUNCTIONS_URL =
  (import.meta.env["VITE_SUPABASE_FUNCTIONS_URL"] as string | undefined) ||
  (import.meta.env["VITE_SUPABASE_URL"]
    ? `${import.meta.env["VITE_SUPABASE_URL"]}/functions/v1`
    : "https://bjamfhlopmawtnzwwicu.supabase.co/functions/v1");

const PROXY = `${FUNCTIONS_URL}/notebooklm-proxy`;

async function proxyCall<T>(accessToken: string, method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${PROXY}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `NotebookLM request failed (${res.status}).`);
  return data as T;
}

interface DevboxNotebook {
  id: string;
  title: string;
  modified_at?: string;
  created_at?: string;
}

export async function listGoogleNotebooks(accessToken: string): Promise<GoogleNotebookSummary[]> {
  const data = await proxyCall<{ notebooks: DevboxNotebook[] }>(accessToken, "GET", "/v1/notebooks");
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
  return proxyCall<unknown>(accessToken, "GET", `/v1/notebooks/${encodeURIComponent(notebookId)}`);
}

// The CLI's artifact list shape isn't fixed, so read the common field names and keep the rest.
export async function listGoogleArtifacts(accessToken: string, notebookId: string): Promise<GoogleArtifact[]> {
  const data = await proxyCall<unknown>(
    accessToken,
    "GET",
    `/v1/notebooks/${encodeURIComponent(notebookId)}/artifacts`,
  );
  const raw = Array.isArray(data)
    ? data
    : Array.isArray((data as { artifacts?: unknown[] })?.artifacts)
      ? (data as { artifacts: unknown[] }).artifacts
      : [];
  return raw.map((item) => {
    const a = item as Record<string, unknown>;
    return {
      id: String(a["id"] ?? a["artifact_id"] ?? ""),
      title: String(a["title"] ?? a["name"] ?? "Untitled"),
      kind: String(a["kind"] ?? a["type"] ?? ""),
      status: String(a["status"] ?? "unknown"),
    };
  }).filter((a) => a.id);
}

export async function startGoogleArtifact(
  accessToken: string,
  notebookId: string,
  kind: ArtifactKind,
  options: { prompt?: string; format?: string; length?: string; language?: string } = {},
): Promise<{ task_id?: string; status?: string }> {
  return proxyCall(
    accessToken,
    "POST",
    `/v1/notebooks/${encodeURIComponent(notebookId)}/artifacts/${kind}`,
    options,
  );
}

export async function getGoogleArtifactStatus(
  accessToken: string,
  notebookId: string,
  artifactId: string,
): Promise<{ status: string }> {
  return proxyCall(
    accessToken,
    "GET",
    `/v1/notebooks/${encodeURIComponent(notebookId)}/artifacts/${encodeURIComponent(artifactId)}`,
  );
}

// Returns a blob URL for the finished file. Revoke it when the component unmounts.
export async function downloadGoogleArtifact(
  accessToken: string,
  notebookId: string,
  artifactId: string,
  kind: ArtifactKind,
): Promise<string> {
  const data = await proxyCall<{ contentBase64: string }>(
    accessToken,
    "GET",
    `/v1/notebooks/${encodeURIComponent(notebookId)}/artifacts/${encodeURIComponent(artifactId)}/download?type=${kind}`,
  );
  const bytes = Uint8Array.from(atob(data.contentBase64), (c) => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: MIME_BY_KIND[kind] }));
}

const MIME_BY_KIND: Record<ArtifactKind, string> = {
  audio: "audio/mp4",
  video: "video/mp4",
  "slide-deck": "application/pdf",
  "mind-map": "application/json",
  report: "text/markdown",
  flashcards: "application/json",
  quiz: "application/json",
  infographic: "image/png",
};
