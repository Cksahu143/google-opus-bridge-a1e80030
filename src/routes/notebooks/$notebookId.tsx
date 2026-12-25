import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import {
  ARTIFACT_KINDS,
  downloadGoogleArtifact,
  getGoogleNotebook,
  listGoogleArtifacts,
  startGoogleArtifact,
  type ArtifactKind,
  type GoogleArtifact,
  type NotebookSource,
} from "@/lib/notebooks/google-source";
import { getNotebook } from "@/lib/nexus/nexus.functions";
import { useSession } from "@/lib/useSession";

export const Route = createFileRoute("/notebooks/$notebookId")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { source: NotebookSource } => ({
    source: search["source"] === "nexus" ? "nexus" : "google",
  }),
  head: () => ({
    meta: [{ title: "Notebook — Google Nexus" }],
  }),
  component: NotebookDetail,
});

interface SourceSummary {
  id: string;
  kind: string;
  title: string;
  reference: string | null;
  char_count: number;
}

interface NotebookDetailData {
  notebook: {
    id: string;
    title: string;
    description: string | null;
    created_at: string;
    updated_at: string;
  };
  sources: SourceSummary[];
}

function NotebookDetail() {
  const { notebookId } = Route.useParams();
  const { source } = Route.useSearch();
  const { session, loading } = useSession();
  const fetchNexusNotebook = useServerFn(getNotebook);

  const query = useQuery({
    queryKey: ["notebook", source, notebookId],
    queryFn: async () => {
      if (source === "google") {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) return { ok: false as const, result: null, error: "Sign in first." };
        try {
          const result = await getGoogleNotebook(token, notebookId);
          return { ok: true as const, result, error: null as string | null };
        } catch (error) {
          return { ok: false as const, result: null, error: (error as Error).message };
        }
      }
      return fetchNexusNotebook({ data: { notebookId } });
    },
    enabled: Boolean(session),
  });

  if (loading) return null;

  if (!session) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Notebook</h1>
        <p className="mt-2 text-muted-foreground">Sign in to view this notebook.</p>
        <Link
          className="mt-4 inline-block underline"
          to="/auth"
          search={{ next: `/notebooks/${notebookId}` }}
        >
          Sign in
        </Link>
      </main>
    );
  }

  const data = query.data?.ok ? (query.data.result as NotebookDetailData | null) : null;

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link className="text-sm underline" to="/notebooks" search={{ source }}>
        ← All notebooks
      </Link>

      {query.isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading…</p>}
      {query.data && !query.data.ok && (
        <p className="mt-6 text-sm text-destructive">{query.data.error}</p>
      )}

      {data?.notebook && (
        <>
          <div className="mt-6 flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{data.notebook.title}</h1>
            {source === "nexus" && data.notebook.title === "Memory" && (
              <Badge variant="secondary">Claude memory</Badge>
            )}
            <Badge variant="outline">{source === "google" ? "Google account" : "Built-in"}</Badge>
          </div>
          {data.notebook.description && (
            <p className="mt-2 text-muted-foreground">{data.notebook.description}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Updated {new Date(data.notebook.updated_at).toLocaleString()}
          </p>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Sources ({data.sources?.length ?? 0})
          </h2>
          <div className="mt-3 space-y-4">
            {(data.sources ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">No sources yet.</p>
            )}
            {(data.sources ?? []).map((item) => (
              <SourceCard key={item.id} source={item} />
            ))}
          </div>

          {source === "google" && <ArtifactsPanel notebookId={notebookId} />}
        </>
      )}
    </main>
  );
}

function SourceCard({ source }: { source: SourceSummary }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{source.title}</h3>
        <Badge variant="outline">{source.kind}</Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {source.char_count.toLocaleString()} characters
        {source.reference ? ` · ${source.reference}` : ""}
      </p>
    </div>
  );
}

const PENDING_STATUSES = ["pending", "in_progress", "generating", "processing", "running"];

async function accessToken(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in first.");
  return token;
}

function ArtifactsPanel({ notebookId }: { notebookId: string }) {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<ArtifactKind>("audio");
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ["artifacts", notebookId],
    queryFn: async () => listGoogleArtifacts(await accessToken(), notebookId),
    refetchInterval: (query) =>
      query.state.data?.some((a) => PENDING_STATUSES.includes(a.status.toLowerCase())) ? 5000 : false,
  });

  const generate = useMutation({
    mutationFn: async () =>
      startGoogleArtifact(
        await accessToken(),
        notebookId,
        kind,
        prompt.trim() ? { prompt: prompt.trim() } : {},
      ),
    onSuccess: () => {
      setError(null);
      setPrompt("");
      queryClient.invalidateQueries({ queryKey: ["artifacts", notebookId] });
    },
    onError: (err) => setError((err as Error).message),
  });

  return (
    <section className="mt-10">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Studio</h2>

      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          generate.mutate();
        }}
      >
        <select
          className="rounded border px-2 py-1 text-sm"
          value={kind}
          onChange={(event) => setKind(event.target.value as ArtifactKind)}
        >
          {ARTIFACT_KINDS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input
          className="min-w-[12rem] flex-1 rounded border px-2 py-1 text-sm"
          placeholder="Optional instructions"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />
        <button
          type="submit"
          className="rounded border px-3 py-1 text-sm"
          disabled={generate.isPending}
        >
          {generate.isPending ? "Starting…" : "Generate"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      <div className="mt-4 space-y-4">
        {listQuery.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {listQuery.error && (
          <p className="text-sm text-destructive">{(listQuery.error as Error).message}</p>
        )}
        {listQuery.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">No Studio items yet.</p>
        )}
        {(listQuery.data ?? []).map((artifact) => (
          <ArtifactItem key={artifact.id} notebookId={notebookId} artifact={artifact} />
        ))}
      </div>
    </section>
  );
}

function ArtifactItem({ notebookId, artifact }: { notebookId: string; artifact: GoogleArtifact }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const kind = (ARTIFACT_KINDS as string[]).includes(artifact.kind) ? (artifact.kind as ArtifactKind) : null;
  const finished = !PENDING_STATUSES.includes(artifact.status.toLowerCase());

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  async function view() {
    if (!kind) return;
    setLoading(true);
    setError(null);
    try {
      setUrl(await downloadGoogleArtifact(await accessToken(), notebookId, artifact.id, kind));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium">{artifact.title}</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{artifact.kind || "item"}</Badge>
          <Badge variant="secondary">{artifact.status}</Badge>
        </div>
      </div>
      {!finished && <p className="mt-2 text-xs text-muted-foreground">Still generating…</p>}
      {finished && kind && !url && (
        <button className="mt-3 rounded border px-3 py-1 text-sm" onClick={view} disabled={loading}>
          {loading ? "Loading…" : "View"}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      {url && kind === "audio" && <audio className="mt-3 w-full" controls src={url} />}
      {url && kind === "video" && <video className="mt-3 w-full" controls src={url} />}
      {url && (kind === "slide-deck" || kind === "report" || kind === "flashcards" || kind === "quiz") && (
        <iframe className="mt-3 h-96 w-full rounded border" src={url} title={artifact.title} />
      )}
      {url && (kind === "infographic" || kind === "mind-map") && (
        <img className="mt-3 w-full rounded border" src={url} alt={artifact.title} />
      )}
    </div>
  );
}
