import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { listGoogleNotebooks, type NotebookSource } from "@/lib/notebooks/google-source";
import { listNotebooks } from "@/lib/nexus/nexus.functions";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/useSession";

export const Route = createFileRoute("/notebooks/")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Notebooks — Google Nexus" }],
  }),
  component: NotebooksList,
});

interface NotebookSummary {
  id: string;
  title: string;
  description: string | null;
  sourceCount: number;
  updated_at: string;
  url: string;
}

function NotebooksList() {
  const { session, loading } = useSession();
  const fetchNexusNotebooks = useServerFn(listNotebooks);
  const [source, setSource] = useState<NotebookSource>("google");

  const query = useQuery({
    queryKey: ["notebooks", source],
    queryFn: async () => {
      if (source === "google") {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) return { ok: false as const, notebooks: [] as NotebookSummary[], error: "Sign in first." };
        try {
          const notebooks = await listGoogleNotebooks(token);
          return { ok: true as const, notebooks, error: null as string | null };
        } catch (error) {
          return { ok: false as const, notebooks: [] as NotebookSummary[], error: (error as Error).message };
        }
      }
      return fetchNexusNotebooks();
    },
    enabled: Boolean(session),
  });

  if (loading) return null;

  if (!session) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Notebooks</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to see your Google account notebooks and the built-in notebooks Claude uses for
          memory.
        </p>
        <Link className="mt-4 inline-block underline" to="/auth" search={{ next: "/notebooks" }}>
          Sign in
        </Link>
      </main>
    );
  }

  const notebooks = (query.data?.notebooks ?? []) as NotebookSummary[];

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Notebooks</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {source === "google"
              ? "Your Google account NotebookLM notebooks. Claude can read and edit these."
              : "Built-in notebooks on Google Nexus, including the memory notebook Claude uses."}
          </p>
        </div>
        <Link className="text-sm underline" to="/">
          ← Dashboard
        </Link>
      </div>

      <div className="mb-6 inline-flex rounded-md border p-1 text-sm" role="tablist">
        {(["google", "nexus"] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={source === option}
            onClick={() => setSource(option)}
            className={`rounded px-3 py-1.5 transition ${
              source === option ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option === "google" ? "Google account" : "Built-in (Nexus)"}
          </button>
        ))}
      </div>

      {query.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {query.data && !query.data.ok && (
        <p className="text-sm text-destructive">{query.data.error}</p>
      )}
      {query.data?.ok && notebooks.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {source === "google"
            ? "No notebooks in your Google account yet."
            : "No built-in notebooks yet. Ask Claude to remember something."}
        </p>
      )}

      <div className="space-y-3">
        {notebooks.map((notebook) => (
          <Link
            key={notebook.id}
            to="/notebooks/$notebookId"
            params={{ notebookId: notebook.id }}
            search={{ source }}
            className="block rounded-lg border p-4 transition hover:border-foreground/30"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-medium">{notebook.title}</h2>
                  {source === "nexus" && notebook.title === "Memory" && (
                    <Badge variant="secondary">Claude memory</Badge>
                  )}
                </div>
                {notebook.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{notebook.description}</p>
                )}
              </div>
              {source === "nexus" && (
                <Badge variant="outline">
                  {notebook.sourceCount} source{notebook.sourceCount === 1 ? "" : "s"}
                </Badge>
              )}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
