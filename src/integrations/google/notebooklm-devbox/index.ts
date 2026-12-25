import { z } from "zod";

import { devbox } from "@/lib/nexus/notebooklm-devbox.server";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

/**
 * Tools for the user's own Google account notebooks (NotebookLM), reached
 * through the devbox API. Built-in notebook.* tools stay on Nexus and are
 * where memory.remember and memory.recall write.
 */
export const notebooklmDevboxAdapter = defineAdapter({
  service: "notebook-google",
  label: "Google account notebooks (NotebookLM)",
  description:
    "Read, create, chat with and add sources to the user's own Google account notebooks.",
  status: "requires-configuration",
  statusNote:
    "Needs NOTEBOOKLM_BASE_URL and NOTEBOOKLM_SERVER_TOKEN set, and the devbox notebook API running.",
  docsUrl: "https://notebooklm.google.com",
  capabilities: [
    defineCapability({
      id: "notebook.google.list",
      title: "List Google notebooks",
      description:
        "List the user's Google account NotebookLM notebooks. Use this for the user's own notebooks; use notebook.list for built-in Nexus notebooks and memory.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({}),
      run: async () => devbox("GET", "/v1/notebooks"),
    }),
    defineCapability({
      id: "notebook.google.get",
      title: "Get a Google notebook",
      description: "Get a Google account NotebookLM notebook with its sources.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({ notebookId: z.string().min(1) }),
      run: async (_ctx, input) =>
        devbox("GET", `/v1/notebooks/${encodeURIComponent(input.notebookId)}`),
    }),
    defineCapability({
      id: "notebook.google.create",
      title: "Create a Google notebook",
      description: "Create a new notebook in the user's Google account NotebookLM.",
      implementation: "mcp-server",
      scopes: [],
      mutating: true,
      input: z.object({ title: z.string().min(1).max(200) }),
      run: async (_ctx, input) => devbox("POST", "/v1/notebooks", { title: input.title }),
    }),
    defineCapability({
      id: "notebook.google.ask",
      title: "Ask a Google notebook",
      description:
        "Ask a question to a Google account NotebookLM notebook. The answer is grounded in that notebook's sources.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({ notebookId: z.string().min(1), question: z.string().min(1) }),
      run: async (_ctx, input) =>
        devbox("POST", `/v1/notebooks/${encodeURIComponent(input.notebookId)}/chat`, {
          question: input.question,
        }),
    }),
    defineCapability({
      id: "notebook.google.add_source",
      title: "Add a source to a Google notebook",
      description:
        "Add a URL or pasted text as a source to a Google account NotebookLM notebook.",
      implementation: "mcp-server",
      scopes: [],
      mutating: true,
      input: z.union([
        z.object({
          notebookId: z.string().min(1),
          type: z.literal("url"),
          url: z.string().url(),
          title: z.string().max(200).optional(),
        }),
        z.object({
          notebookId: z.string().min(1),
          type: z.literal("text"),
          text: z.string().min(1),
          title: z.string().max(200).optional(),
        }),
      ]),
      run: async (_ctx, input) => {
        const path = `/v1/notebooks/${encodeURIComponent(input.notebookId)}/sources/${input.type}`;
        const body = input.type === "url" ? { url: input.url, title: input.title } : { text: input.text, title: input.title };
        return devbox("POST", path, body);
      },
    }),
    defineCapability({
      id: "notebook.google.source_text",
      title: "Read a source from a Google notebook",
      description: "Get the full indexed text of one source in a Google account NotebookLM notebook.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({ notebookId: z.string().min(1), sourceId: z.string().min(1) }),
      run: async (_ctx, input) =>
        devbox(
          "GET",
          `/v1/notebooks/${encodeURIComponent(input.notebookId)}/sources/${encodeURIComponent(input.sourceId)}/content`,
        ),
    }),
    defineCapability({
      id: "notebook.google.artifact_list",
      title: "List Studio artifacts in a Google notebook",
      description:
        "List the Studio artifacts (audio overviews, slide decks, videos and so on) that exist in a Google account NotebookLM notebook.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({ notebookId: z.string().min(1) }),
      run: async (_ctx, input) =>
        devbox("GET", `/v1/notebooks/${encodeURIComponent(input.notebookId)}/artifacts`),
    }),
    defineCapability({
      id: "notebook.google.artifact_generate",
      title: "Generate a Studio artifact in a Google notebook",
      description:
        "Start generating a Studio artifact from a Google account notebook. Types: audio, video, slide-deck, mind-map, report, flashcards, quiz, infographic. This returns a task_id immediately; poll it with notebook.google.artifact_status.",
      implementation: "mcp-server",
      scopes: [],
      mutating: true,
      input: z.object({
        notebookId: z.string().min(1),
        type: z.enum(["audio", "video", "slide-deck", "mind-map", "report", "flashcards", "quiz", "infographic"]),
        prompt: z.string().max(4000).optional(),
        format: z.string().optional(),
        length: z.string().optional(),
        language: z.string().optional(),
        sources: z.array(z.string()).max(50).optional(),
      }),
      run: async (_ctx, input) =>
        devbox("POST", `/v1/notebooks/${encodeURIComponent(input.notebookId)}/artifacts/${input.type}`, {
          prompt: input.prompt,
          format: input.format,
          length: input.length,
          language: input.language,
          sources: input.sources,
        }),
    }),
    defineCapability({
      id: "notebook.google.artifact_status",
      title: "Check a Studio artifact's status",
      description:
        "Check whether a Studio artifact has finished generating. Returns status pending while it is still running.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({ notebookId: z.string().min(1), artifactId: z.string().min(1) }),
      run: async (_ctx, input) =>
        devbox(
          "GET",
          `/v1/notebooks/${encodeURIComponent(input.notebookId)}/artifacts/${encodeURIComponent(input.artifactId)}`,
        ),
    }),
    defineCapability({
      id: "notebook.google.artifact_download",
      title: "Download a finished Studio artifact",
      description:
        "Download a finished Studio artifact as base64. Limited to 20 MB. Returns { artifactId, type, size, contentBase64 }.",
      implementation: "mcp-server",
      scopes: [],
      input: z.object({
        notebookId: z.string().min(1),
        artifactId: z.string().min(1),
        type: z.enum(["audio", "video", "slide-deck", "mind-map", "report", "flashcards", "quiz", "infographic"]),
      }),
      run: async (_ctx, input) =>
        devbox(
          "GET",
          `/v1/notebooks/${encodeURIComponent(input.notebookId)}/artifacts/${encodeURIComponent(input.artifactId)}/download?type=${input.type}`,
        ),
    }),
  ],
});

export default notebooklmDevboxAdapter;
