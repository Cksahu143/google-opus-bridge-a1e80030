import { z } from "zod";

import {
  createSandbox,
  deleteSandbox,
  downloadFile,
  execCommand,
  listSandboxes,
  runCode,
  uploadFile,
} from "@/lib/nexus/daytona.server";
import { NexusError } from "@/lib/nexus/errors";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const DAYTONA_API = "https://app.daytona.io/api";
const DAYTONA_TOOLBOX = "https://proxy.app.daytona.io/toolbox";

/**
 * Generic Daytona JSON call for the endpoints this adapter adds beyond the
 * helpers in daytona.server. Main-API calls send the Bearer key (plus the
 * optional organization header); toolbox/proxy calls send no auth header,
 * matching the existing toolbox convention in daytona.server.
 */
async function daytonaCall<T>(
  base: string,
  path: string,
  opts: {
    method?: string;
    body?: unknown;
    query?: Record<string, string | number | undefined>;
    toolbox?: boolean;
  } = {},
): Promise<T> {
  const url = new URL(`${base}${path}`);
  for (const [key, value] of Object.entries(opts.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (!opts.toolbox) {
    const token = process.env["DAYTONA_API_KEY"]?.trim();
    if (!token) {
      throw new NexusError(
        "daytona_not_configured",
        "This capability needs a Daytona API key. Create one at app.daytona.io and set it as DAYTONA_API_KEY in the deployment's environment secrets.",
        503,
      );
    }
    headers["authorization"] = `Bearer ${token}`;
    const orgId = process.env["DAYTONA_ORGANIZATION_ID"]?.trim();
    if (orgId) headers["X-Daytona-Organization-ID"] = orgId;
  }
  const response = await fetch(url, {
    method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
    headers,
    ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
  });
  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }
  if (!response.ok) {
    const message =
      (payload as { message?: string } | null)?.message ??
      (typeof payload === "string" && payload ? payload : `Daytona API HTTP ${response.status}`);
    throw new NexusError(
      "daytona_error",
      message,
      response.status === 401 || response.status === 403 ? response.status : 502,
    );
  }
  return payload as T;
}

const sandboxIdSchema = z.string().min(1);

/**
 * Daytona — real, persistent, Docker/OCI-compatible sandboxes with actual
 * terminal command execution, reachable over plain HTTP. This is the
 * genuine version of "a computer Claude can use for a task": a sandbox
 * created per-task, in an account you own and can see/delete, not a
 * standing environment Claude holds between conversations on its own.
 * https://github.com/daytonaio/daytona
 *
 * Persistence here means a sandbox's filesystem/state survives between
 * calls within the same sandbox id (per Daytona's own "unlimited
 * persistence" design) — not that Claude keeps one running unprompted.
 * Every sandbox this creates is visible and deletable from your own
 * Daytona dashboard at any time.
 */
export const daytonaAdapter = defineAdapter({
  service: "daytona",
  label: "Daytona",
  description:
    "Real, persistent Docker sandboxes with a terminal, file upload/download, and code execution — a genuine testing VM per task, in your own account.",
  status: "requires-configuration",
  statusNote:
    "Needs DAYTONA_API_KEY as an environment secret (create one at app.daytona.io). Free tier available; sandboxes are visible and deletable from your own Daytona dashboard at any time — this never runs unattended.",
  docsUrl: "https://www.daytona.io/docs/en/",
  requiresGoogleAuth: false,
  capabilities: [
    defineCapability({
      id: "daytona.create_sandbox",
      title: "Create a sandbox",
      description:
        "Create a new persistent Docker sandbox — a real Linux environment with a terminal, for one task or an ongoing project.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        language: z.enum(["python", "typescript", "javascript"]).optional(),
        image: z
          .string()
          .optional()
          .describe(
            "A specific Docker image to base the sandbox on, instead of a language default.",
          ),
      }),
      run: (_ctx, input) =>
        createSandbox({
          ...(input.language ? { language: input.language } : {}),
          ...(input.image ? { image: input.image } : {}),
        }),
    }),
    defineCapability({
      id: "daytona.list_sandboxes",
      title: "List sandboxes",
      description: "List every sandbox currently running or stopped in your Daytona account.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({}),
      run: () => listSandboxes(),
    }),
    defineCapability({
      id: "daytona.exec",
      title: "Run a shell command",
      description:
        "Run a real shell command inside an existing sandbox — the actual terminal-access capability.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: z.string().min(1),
        command: z.string().min(1),
        cwd: z.string().optional(),
        timeoutSeconds: z.number().int().min(1).max(600).optional(),
      }),
      run: (_ctx, input) =>
        execCommand({
          sandboxId: input.sandboxId,
          command: input.command,
          ...(input.cwd ? { cwd: input.cwd } : {}),
          ...(input.timeoutSeconds ? { timeout: input.timeoutSeconds } : {}),
        }),
    }),
    defineCapability({
      id: "daytona.run_code",
      title: "Run code",
      description:
        "Run a snippet of Python/JS/TS code inside an existing sandbox and get its output back directly.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: z.string().min(1),
        code: z.string().min(1),
      }),
      run: (_ctx, input) => runCode({ sandboxId: input.sandboxId, code: input.code }),
    }),
    defineCapability({
      id: "daytona.upload_file",
      title: "Upload a file into a sandbox",
      description:
        "Uploads a file (base64-encoded content) into a sandbox at the given path — the piece needed to get a .zip (or any file) into the sandbox before running 'unzip' or any other command against it via daytona.exec.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: z.string().min(1),
        path: z
          .string()
          .min(1)
          .describe("Destination path inside the sandbox, e.g. '/home/daytona/upload.zip'"),
        contentBase64: z.string().min(1),
      }),
      run: async (_ctx, input) => {
        await uploadFile({
          sandboxId: input.sandboxId,
          path: input.path,
          contentBase64: input.contentBase64,
        });
        return { uploaded: input.path };
      },
    }),
    defineCapability({
      id: "daytona.download_file",
      title: "Download a file from a sandbox",
      description:
        "Downloads a file's contents from a sandbox, base64-encoded — for pulling back results after running something.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        sandboxId: z.string().min(1),
        path: z.string().min(1),
      }),
      run: async (_ctx, input) => ({
        path: input.path,
        contentBase64: await downloadFile({ sandboxId: input.sandboxId, path: input.path }),
      }),
    }),
    defineCapability({
      id: "daytona.delete_sandbox",
      title: "Delete a sandbox",
      description:
        "Permanently delete a sandbox and its state. Sandboxes are not deleted automatically — clean up when a task is done.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: z.string().min(1) }),
      run: async (_ctx, input) => {
        await deleteSandbox(input.sandboxId);
        return { deleted: input.sandboxId };
      },
    }),
    defineCapability({
      id: "daytona.get_sandbox",
      title: "Get a sandbox",
      description: "Fetch one sandbox's details, including its current state, resources and labels.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ sandboxId: sandboxIdSchema }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(DAYTONA_API, `/sandbox/${input.sandboxId}`, {
          method: "GET",
        }),
    }),
    defineCapability({
      id: "daytona.start_sandbox",
      title: "Start a sandbox",
      description: "Start a stopped sandbox so it can run commands again.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(DAYTONA_API, `/sandbox/${input.sandboxId}/start`, {
          method: "POST",
        }),
    }),
    defineCapability({
      id: "daytona.stop_sandbox",
      title: "Stop a sandbox",
      description:
        "Stop a running sandbox. Its files are kept, but it stops consuming compute until started again.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(DAYTONA_API, `/sandbox/${input.sandboxId}/stop`, {
          method: "POST",
        }),
    }),
    defineCapability({
      id: "daytona.archive_sandbox",
      title: "Archive a sandbox",
      description:
        "Archive a stopped sandbox to move its state into cheaper long-term storage. Archived sandboxes must be started again before use.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(DAYTONA_API, `/sandbox/${input.sandboxId}/archive`, {
          method: "POST",
        }),
    }),
    defineCapability({
      id: "daytona.resize_sandbox",
      title: "Resize a sandbox",
      description:
        "Change a sandbox's CPU, memory or disk allocation. Values are whole numbers in the units Daytona uses (CPU cores, GiB of memory, GiB of disk).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z
        .object({
          sandboxId: sandboxIdSchema,
          cpu: z.number().int().min(1).optional(),
          memory: z.number().int().min(1).optional(),
          disk: z.number().int().min(1).optional(),
        })
        .refine((v) => v.cpu !== undefined || v.memory !== undefined || v.disk !== undefined, {
          message: "Provide at least one of cpu, memory or disk.",
        }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(DAYTONA_API, `/sandbox/${input.sandboxId}/resize`, {
          body: { cpu: input.cpu, memory: input.memory, disk: input.disk },
        }),
    }),
    defineCapability({
      id: "daytona.get_preview_url",
      title: "Get a preview link for a sandbox port",
      description:
        "Get a public preview URL for a web server running on a port inside a sandbox, so it can be opened in a browser.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        sandboxId: sandboxIdSchema,
        port: z.number().int().min(1).max(65535),
      }),
      run: (_ctx, input) =>
        daytonaCall<Record<string, unknown>>(
          DAYTONA_API,
          `/sandbox/${input.sandboxId}/ports/${input.port}/preview-url`,
          { method: "GET" },
        ),
    }),
    defineCapability({
      id: "daytona.list_files",
      title: "List files in a sandbox folder",
      description: "List the files and folders at a path inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        sandboxId: sandboxIdSchema,
        path: z.string().default("/home/daytona"),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/files`, {
          method: "GET",
          query: { path: input.path },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.delete_file",
      title: "Delete a file or folder in a sandbox",
      description: "Permanently delete a file or folder at a path inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema, path: z.string().min(1) }),
      run: async (_ctx, input) => {
        await daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/files`, {
          method: "DELETE",
          query: { path: input.path },
          toolbox: true,
        });
        return { deleted: input.path };
      },
    }),
    defineCapability({
      id: "daytona.git_clone",
      title: "Clone a git repository into a sandbox",
      description:
        "Clone a public git repository into a folder inside a sandbox. Private repositories are not supported by this capability.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: sandboxIdSchema,
        url: z.string().url(),
        path: z.string().min(1).describe("Destination folder inside the sandbox."),
        branch: z.string().optional(),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/clone`, {
          body: {
            url: input.url,
            path: input.path,
            ...(input.branch ? { branch: input.branch } : {}),
          },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_status",
      title: "Get git status for a sandbox repository",
      description: "Show the current branch and which files are modified, staged or untracked in a repository inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ sandboxId: sandboxIdSchema, repoPath: z.string().min(1) }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/status`, {
          method: "GET",
          query: { path: input.repoPath },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_branches",
      title: "List git branches in a sandbox repository",
      description: "List the local branches of a repository inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ sandboxId: sandboxIdSchema, repoPath: z.string().min(1) }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/branches`, {
          method: "GET",
          query: { path: input.repoPath },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_add",
      title: "Stage files in a sandbox repository",
      description: "Stage files in a repository inside a sandbox so they can be committed.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: sandboxIdSchema,
        repoPath: z.string().min(1),
        files: z.array(z.string().min(1)).min(1),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/add`, {
          body: { path: input.repoPath, files: input.files },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_commit",
      title: "Commit staged changes in a sandbox repository",
      description: "Create a commit from the staged changes in a repository inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: sandboxIdSchema,
        repoPath: z.string().min(1),
        message: z.string().min(1),
        authorName: z.string().default("Claude"),
        authorEmail: z.string().email().default("noreply@anthropic.com"),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/commit`, {
          body: {
            path: input.repoPath,
            message: input.message,
            author: input.authorName,
            email: input.authorEmail,
          },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_pull",
      title: "Pull from the remote in a sandbox repository",
      description: "Pull the latest changes from the remote into a repository inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema, repoPath: z.string().min(1) }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/pull`, {
          body: { path: input.repoPath },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.git_push",
      title: "Push commits from a sandbox repository",
      description:
        "Push local commits from a repository inside a sandbox to its remote. Only works for remotes that accept unauthenticated pushes in this connector.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema, repoPath: z.string().min(1) }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/git/push`, {
          body: { path: input.repoPath },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.create_session",
      title: "Create a persistent shell session",
      description:
        "Create a named shell session inside a sandbox. Commands run in the session keep their working directory and environment between calls.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: sandboxIdSchema,
        sessionId: z.string().min(1).max(64).describe("A name you choose for the session."),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/process/session`, {
          body: { sessionId: input.sessionId },
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.session_exec",
      title: "Run a command in a persistent session",
      description:
        "Run a shell command in an existing named session. State such as cwd and exported variables persists across calls.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        sandboxId: sandboxIdSchema,
        sessionId: z.string().min(1),
        command: z.string().min(1),
        runAsync: z.boolean().default(false).describe("Return immediately without waiting for the command to finish."),
      }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(
          DAYTONA_TOOLBOX,
          `/${input.sandboxId}/process/session/${input.sessionId}/exec`,
          { body: { command: input.command, runAsync: input.runAsync }, toolbox: true },
        ),
    }),
    defineCapability({
      id: "daytona.list_sessions",
      title: "List persistent shell sessions",
      description: "List the named shell sessions currently open inside a sandbox.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ sandboxId: sandboxIdSchema }),
      run: (_ctx, input) =>
        daytonaCall<unknown>(DAYTONA_TOOLBOX, `/${input.sandboxId}/process/session`, {
          method: "GET",
          toolbox: true,
        }),
    }),
    defineCapability({
      id: "daytona.delete_session",
      title: "Close a persistent shell session",
      description: "Close a named shell session inside a sandbox and end any process still running in it.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ sandboxId: sandboxIdSchema, sessionId: z.string().min(1) }),
      run: async (_ctx, input) => {
        await daytonaCall<unknown>(
          DAYTONA_TOOLBOX,
          `/${input.sandboxId}/process/session/${input.sessionId}`,
          { method: "DELETE", toolbox: true },
        );
        return { closed: input.sessionId };
      },
    }),
  ],
});

export default daytonaAdapter;
