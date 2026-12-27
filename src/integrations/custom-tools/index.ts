import { getRequest } from "@tanstack/react-start/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";

import {
  db,
  loadTool,
  oauthStartUrl,
  putSecret,
  runOperation,
  secretLinkFor,
  slugOk,
  SpecSchema,
  validateSpec,
} from "@/lib/nexus/custom-tools.server";
import { NexusError } from "@/lib/nexus/errors";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

function origin() {
  return new URL(getRequest().url).origin;
}

const slugInput = z.object({ slug: z.string().min(2).max(40) });

/**
 * Custom tools: an AI can describe any public HTTP API as a declarative spec
 * and use it straight away. No code is generated or run. Specs are per account.
 */
export const customToolsAdapter = defineAdapter({
  service: "custom_tools",
  label: "Custom tools",
  description:
    "Create, call and manage account-only tools for any free public HTTP API, including OAuth and webhooks. Specs are data, not code.",
  status: "supported",
  statusNote:
    "Declarative engine: HTTPS only, one fixed host per tool, secrets stored in Vault and never returned to the model.",
  docsUrl: "https://developers.google.com/workspace",
  requiresGoogleAuth: false,
  healthCheck: async () => ({ ok: true, detail: "Custom tools engine ready" }),
  capabilities: [
    defineCapability({
      id: "custom_tools.create",
      title: "Create a custom tool",
      description:
        "Create a tool for a free public API from a declarative spec: baseUrl, auth, operations, optional oauth and webhook, and a free attestation with a note on the free tier.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        slug: z.string().min(2).max(40),
        title: z.string().min(1).max(120),
        description: z.string().max(600).default(""),
        spec: SpecSchema,
      }),
      run: async (ctx, input) => {
        if (!slugOk(input.slug)) throw new NexusError("custom_tool_invalid", "Slug must be lowercase letters, digits or underscores.", 400);
        const spec = validateSpec(input.spec);
        const client = await db();
        const { data, error } = await client
          .from("custom_tools")
          .insert({
            user_id: ctx.userId,
            slug: input.slug,
            title: input.title,
            description: input.description,
            spec,
          })
          .select("id, slug")
          .single();
        if (error) throw new NexusError("custom_tool_db", error.message, 409);
        const toolId = (data as { id: string }).id;
        if (spec.webhook?.enabled) {
          await putSecret(ctx.userId, toolId, "webhook_token", randomBytes(24).toString("base64url"));
        }
        return {
          slug: input.slug,
          status: "active",
          nextSteps: [
            ...(spec.auth.type !== "none" && spec.auth.type !== "oauth2"
              ? [`Set the ${spec.auth.secret} secret with custom_tools.request_secret_link.`]
              : []),
            ...(spec.oauth ? ["Connect the account with custom_tools.oauth_start."] : []),
            ...(spec.webhook?.enabled ? ["Get the webhook URL with custom_tools.webhook_info."] : []),
          ],
        };
      },
    }),
    defineCapability({
      id: "custom_tools.list",
      title: "List custom tools",
      description: "List this account's custom tools with their operations.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({}),
      run: async (ctx) => {
        const client = await db();
        const { data, error } = await client
          .from("custom_tools")
          .select("slug, title, description, status, spec")
          .eq("user_id", ctx.userId)
          .order("created_at", { ascending: true });
        if (error) throw new NexusError("custom_tool_db", error.message, 502);
        return ((data ?? []) as unknown[]).map((row) => {
          const r = row as { slug: string; title: string; description: string; status: string; spec: { operations: { name: string; description: string }[] } };
          return { slug: r.slug, title: r.title, description: r.description, status: r.status, operations: r.spec.operations.map((o) => ({ name: o.name, description: o.description })) };
        });
      },
    }),
    defineCapability({
      id: "custom_tools.get",
      title: "Get a custom tool",
      description: "Read one custom tool's full spec (secrets are never included).",
      implementation: "google-rest-api",
      scopes: [],
      input: slugInput,
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        return { slug: tool.slug, title: tool.title, description: tool.description, status: tool.status, spec: tool.spec };
      },
    }),
    defineCapability({
      id: "custom_tools.delete",
      title: "Delete a custom tool",
      description: "Delete one custom tool, its webhook events and its secrets.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: slugInput,
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        const client = await db();
        const { error } = await client.from("custom_tools").delete().eq("id", tool.id).eq("user_id", ctx.userId);
        if (error) throw new NexusError("custom_tool_db", error.message, 502);
        return { deleted: input.slug };
      },
    }),
    defineCapability({
      id: "custom_tools.call",
      title: "Call a custom tool operation",
      description:
        "Run one operation of a custom tool with its arguments. Secrets are injected by the server and never shown.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        slug: z.string().min(2).max(40),
        operation: z.string().min(2).max(40),
        args: z.record(z.unknown()).default({}),
      }),
      run: async (ctx, input) => runOperation({ userId: ctx.userId, ...input }),
    }),
    defineCapability({
      id: "custom_tools.request_secret_link",
      title: "Get a link to set a secret",
      description:
        "Return a one-time link where the user types a secret such as an API key. Never ask the user to paste secrets into chat.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ slug: z.string().min(2).max(40), name: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]{0,63}$/) }),
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        return { link: await secretLinkFor(origin(), ctx.userId, tool.id, input.name), expiresInMinutes: 15 };
      },
    }),
    defineCapability({
      id: "custom_tools.oauth_start",
      title: "Start OAuth for a custom tool",
      description: "Return a one-time link where the user connects their account for an OAuth-based custom tool.",
      implementation: "google-rest-api",
      scopes: [],
      input: slugInput,
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        if (!tool.spec.oauth) throw new NexusError("custom_tool_invalid", "This tool has no OAuth configuration.", 400);
        return { link: await oauthStartUrl(origin(), ctx.userId, tool.id), expiresInMinutes: 15 };
      },
    }),
    defineCapability({
      id: "custom_tools.webhook_info",
      title: "Get a custom tool's webhook URL",
      description: "Return the URL that the vendor should POST events to for this tool.",
      implementation: "google-rest-api",
      scopes: [],
      input: slugInput,
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        if (!tool.spec.webhook?.enabled) throw new NexusError("custom_tool_invalid", "Webhooks are not enabled for this tool.", 400);
        const { getSecret } = await import("@/lib/nexus/custom-tools.server");
        const token = await getSecret(tool.id, "webhook_token");
        if (!token) throw new NexusError("custom_tool_secret_missing", "Webhook token is missing.", 409);
        return { url: `${origin()}/api/public/custom-tools/webhook/${tool.id}/${token}` };
      },
    }),
    defineCapability({
      id: "custom_tools.webhook_events",
      title: "Read a custom tool's webhook events",
      description: "Read the most recent webhook events received for a custom tool.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ slug: z.string().min(2).max(40), limit: z.number().int().min(1).max(100).default(20) }),
      run: async (ctx, input) => {
        const tool = await loadTool(ctx.userId, input.slug);
        const client = await db();
        const { data, error } = await client
          .from("custom_tool_webhook_events")
          .select("received_at, headers, payload")
          .eq("tool_id", tool.id)
          .eq("user_id", ctx.userId)
          .order("received_at", { ascending: false })
          .limit(input.limit);
        if (error) throw new NexusError("custom_tool_db", error.message, 502);
        return data ?? [];
      },
    }),
  ],
});

export default customToolsAdapter;
