// Account-scoped custom tools. A tool is a DECLARATIVE spec (no code). The
// fixed engine below runs it: HTTPS only, one fixed host, templated paths,
// secrets injected server-side and never returned to the caller.
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

import { NexusError } from "./errors";

const MAX_RESPONSE_BYTES = 200_000;
const REQUEST_TIMEOUT_MS = 15_000;

const SLUG = /^[a-z0-9_]{2,40}$/;
const SECRET_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

export const AuthSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("none") }),
  z.object({ type: z.literal("bearer"), secret: z.string().regex(SECRET_NAME) }),
  z.object({
    type: z.literal("header"),
    header: z.string().regex(/^[A-Za-z0-9-]{1,64}$/),
    secret: z.string().regex(SECRET_NAME),
  }),
  z.object({
    type: z.literal("query"),
    param: z.string().regex(/^[A-Za-z0-9_.-]{1,64}$/),
    secret: z.string().regex(SECRET_NAME),
  }),
  z.object({ type: z.literal("oauth2") }),
]);

const ParamSchema = z
  .object({
    name: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]{0,63}$/),
    in: z.enum(["path", "query", "body", "secret"]),
    required: z.boolean().default(false),
    description: z.string().max(300).default(""),
    // For in: "secret", the name of a stored secret. Its value is sent in the
    // body under `name` and is never taken from the model's arguments.
    secret: z.string().regex(/^[a-z][a-z0-9_]{0,63}$/).optional(),
  })
  .refine((p) => p.in !== "secret" || !!p.secret, { message: "in: secret needs a secret name" });

const OperationSchema = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]{1,40}$/),
  description: z.string().min(1).max(400),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  path: z.string().max(400).regex(/^\/[^\s]*$/),
  params: z.array(ParamSchema).max(40).default([]),
});

export const SpecSchema = z.object({
  baseUrl: z.string().url().max(300),
  auth: AuthSchema,
  operations: z.array(OperationSchema).min(1).max(50),
  oauth: z
    .object({
      authorizeUrl: z.string().url(),
      tokenUrl: z.string().url(),
      scopes: z.array(z.string().max(300)).max(30).default([]),
      /** Secret names holding the app's OAuth client id and secret. */
      clientIdSecret: z.literal("oauth_client_id").default("oauth_client_id"),
      clientSecretSecret: z.literal("oauth_client_secret").default("oauth_client_secret"),
    })
    .optional(),
  webhook: z.object({ enabled: z.boolean() }).optional(),
  /** Required attestation that the vendor's API is free to use. */
  free: z.object({
    noPaidPlanRequired: z.literal(true),
    note: z.string().min(10).max(600),
  }),
});
export type ToolSpec = z.infer<typeof SpecSchema>;

/** Rejects anything that is not a public HTTPS host. */
export function assertPublicHttps(raw: string, label: string) {
  const url = new URL(raw);
  if (url.protocol !== "https:") throw bad(`${label} must use https.`);
  if (url.username || url.password) throw bad(`${label} must not contain credentials.`);
  const host = url.hostname.toLowerCase();
  const blocked =
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
    host === "::1" ||
    host.startsWith("[") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host);
  if (blocked) throw bad(`${label} points at a private or literal-IP address.`);
  return url;
}

function bad(message: string) {
  return new NexusError("custom_tool_invalid", message, 400);
}

export function validateSpec(input: unknown): ToolSpec {
  const parsed = SpecSchema.safeParse(input);
  if (!parsed.success) {
    throw bad(`Invalid spec: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  const spec = parsed.data;
  assertPublicHttps(spec.baseUrl, "baseUrl");
  if (spec.oauth) {
    assertPublicHttps(spec.oauth.authorizeUrl, "oauth.authorizeUrl");
    assertPublicHttps(spec.oauth.tokenUrl, "oauth.tokenUrl");
  }
  for (const op of spec.operations) {
    if (op.path.includes("..") || op.path.includes("//") || op.path.includes("@")) {
      throw bad(`Operation ${op.name} has an unsafe path.`);
    }
    const names = new Set(op.params.map((p) => p.name));
    for (const match of op.path.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
      const pathParam = op.params.find((p) => p.name === match[1] && p.in === "path");
      if (!pathParam) throw bad(`Operation ${op.name} uses {${match[1]}} without declaring it.`);
    }
    if (names.size !== op.params.length) throw bad(`Operation ${op.name} repeats a parameter name.`);
  }
  return spec;
}

export function slugOk(slug: string) {
  return SLUG.test(slug);
}

// ---- one-time links (database-backed, no signing key) ----------------------

export type LinkKind = "secret" | "oauth_start" | "oauth_state";

const LINK_TTL_MS: Record<LinkKind, number> = {
  secret: 15 * 60_000,
  oauth_start: 15 * 60_000,
  oauth_state: 10 * 60_000,
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Creates a random one-time token. Only its hash is stored. */
export async function createLink(params: {
  kind: LinkKind;
  userId: string;
  toolId: string;
  secretName?: string;
}): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const client = await db();
  const { error } = await client.from("custom_tool_links").insert({
    token_hash: hashToken(token),
    kind: params.kind,
    user_id: params.userId,
    tool_id: params.toolId,
    secret_name: params.secretName ?? null,
    expires_at: new Date(Date.now() + LINK_TTL_MS[params.kind]).toISOString(),
  });
  if (error) throw new NexusError("custom_tool_db", error.message, 502);
  return token;
}

export interface LinkRow {
  user_id: string;
  tool_id: string;
  secret_name: string | null;
}

/** Checks a link without using it. */
export async function peekLink(token: string, kind: LinkKind): Promise<LinkRow> {
  const client = await db();
  const { data, error } = await client
    .from("custom_tool_links")
    .select("user_id, tool_id, secret_name")
    .eq("token_hash", hashToken(token))
    .eq("kind", kind)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new NexusError("custom_tool_db", error.message, 502);
  if (!data) throw new NexusError("custom_tool_expired", "This link has expired or was already used. Ask for a new one.", 410);
  return data as LinkRow;
}

/** Uses a link exactly once. Concurrent or repeated use fails. */
export async function consumeLink(token: string, kind: LinkKind): Promise<LinkRow> {
  const client = await db();
  const { data, error } = await client
    .from("custom_tool_links")
    .update({ used_at: new Date().toISOString() })
    .eq("token_hash", hashToken(token))
    .eq("kind", kind)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("user_id, tool_id, secret_name")
    .maybeSingle();
  if (error) throw new NexusError("custom_tool_db", error.message, 502);
  if (!data) throw new NexusError("custom_tool_expired", "This link has expired or was already used. Ask for a new one.", 410);
  return data as LinkRow;
}

export async function secretLinkFor(baseUrl: string, userId: string, toolId: string, name: string) {
  const token = await createLink({ kind: "secret", userId, toolId, secretName: name });
  return `${baseUrl}/api/public/custom-tools/secret?t=${encodeURIComponent(token)}`;
}

// ---- storage helpers (service role only) ----------------------------------

/**
 * Untyped service-role client for the custom_tools tables. The generated
 * Supabase types predate these tables; regenerate them and drop this cast.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function db(): Promise<any> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function loadTool(userId: string, slug: string) {
  const client = await db();
  const { data, error } = await client
    .from("custom_tools")
    .select("id, slug, title, description, spec, status")
    .eq("user_id", userId)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new NexusError("custom_tool_db", error.message, 502);
  if (!data) throw new NexusError("custom_tool_not_found", `No custom tool named ${slug}.`, 404);
  return data as { id: string; slug: string; title: string; description: string; spec: ToolSpec; status: string };
}

export async function getSecret(toolId: string, name: string): Promise<string | null> {
  const client = await db();
  const { data, error } = await client.rpc("custom_tool_secret_get", { p_tool_id: toolId, p_name: name });
  if (error) throw new NexusError("custom_tool_secret", error.message, 502);
  return (data as string | null) ?? null;
}

export async function putSecret(userId: string, toolId: string, name: string, value: string) {
  if (!SECRET_NAME.test(name)) throw bad("Secret names are letters, digits and underscores.");
  if (!value || value.length > 4000) throw bad("Secret value must be 1 to 4000 characters.");
  const client = await db();
  const { error } = await client.rpc("custom_tool_secret_put", {
    p_user_id: userId,
    p_tool_id: toolId,
    p_name: name,
    p_value: value,
  });
  if (error) throw new NexusError("custom_tool_secret", error.message, 502);
}

// ---- OAuth -----------------------------------------------------------------

export async function oauthStartUrl(baseUrl: string, userId: string, toolId: string) {
  const token = await createLink({ kind: "oauth_start", userId, toolId });
  return `${baseUrl}/api/public/custom-tools/oauth/start?t=${encodeURIComponent(token)}`;
}

// ---- webhooks --------------------------------------------------------------

export async function recordWebhookEvent(params: {
  toolId: string;
  userId: string;
  headers: Record<string, string>;
  payload: unknown;
}) {
  const client = await db();
  const { error } = await client.from("custom_tool_webhook_events").insert({
    tool_id: params.toolId,
    user_id: params.userId,
    headers: params.headers,
    payload: params.payload ?? null,
  });
  if (error) throw new NexusError("custom_tool_db", error.message, 502);
}

// ---- execution -------------------------------------------------------------

function redact(text: string, secrets: string[]) {
  let out = text;
  for (const s of secrets) if (s) out = out.split(s).join("[redacted]");
  return out;
}

export async function runOperation(params: {
  userId: string;
  slug: string;
  operation: string;
  args: Record<string, unknown>;
}) {
  const tool = await loadTool(params.userId, params.slug);
  if (tool.status !== "active") throw new NexusError("custom_tool_disabled", "This tool is disabled.", 409);
  const spec = tool.spec;
  const op = spec.operations.find((o) => o.name === params.operation);
  if (!op) throw new NexusError("custom_tool_not_found", `No operation ${params.operation} on ${params.slug}.`, 404);

  const used: string[] = [];
  const secrets: string[] = [];
  const url = new URL(spec.baseUrl);
  let path = op.path;
  const query = new URLSearchParams();
  const body: Record<string, unknown> = {};

  for (const p of op.params) {
    if (p.in === "secret") {
      const stored = await requireSecret(tool.id, p.secret as string);
      secrets.push(stored);
      body[p.name] = stored;
      used.push(p.secret as string);
      continue;
    }
    const value = params.args[p.name];
    if (value === undefined || value === null) {
      if (p.required) throw bad(`Missing required argument ${p.name}.`);
      continue;
    }
    if (p.in === "path") path = path.replace(`{${p.name}}`, encodeURIComponent(String(value)));
    else if (p.in === "query") query.set(p.name, String(value));
    else body[p.name] = value;
  }

  const headers: Record<string, string> = { accept: "application/json" };
  if (spec.auth.type === "bearer") {
    const token = await requireSecret(tool.id, spec.auth.secret);
    secrets.push(token);
    headers["authorization"] = `Bearer ${token}`;
    used.push(spec.auth.secret);
  } else if (spec.auth.type === "header") {
    const token = await requireSecret(tool.id, spec.auth.secret);
    secrets.push(token);
    headers[spec.auth.header.toLowerCase()] = token;
    used.push(spec.auth.secret);
  } else if (spec.auth.type === "query") {
    const token = await requireSecret(tool.id, spec.auth.secret);
    secrets.push(token);
    query.set(spec.auth.param, token);
    used.push(spec.auth.secret);
  } else if (spec.auth.type === "oauth2") {
    const token = await requireSecret(tool.id, "oauth_access_token");
    secrets.push(token);
    headers["authorization"] = `Bearer ${token}`;
    used.push("oauth_access_token");
  }

  url.pathname = joinPath(url.pathname, path);
  for (const [k, v] of query) url.searchParams.set(k, v);
  assertPublicHttps(url.toString(), "request URL");
  if (url.hostname !== new URL(spec.baseUrl).hostname) throw bad("Request left the tool's fixed host.");

  const init: RequestInit = { method: op.method, headers, redirect: "error", signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) };
  if (op.method !== "GET" && op.method !== "DELETE" && Object.keys(body).length > 0) {
    headers["content-type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  let response = await fetch(url, init);
  if (response.status === 401 && spec.auth.type === "oauth2") {
    const refreshed = await refreshOAuthTokens(tool.id, spec);
    if (refreshed) {
      headers["authorization"] = `Bearer ${refreshed}`;
      secrets.push(refreshed);
      response = await fetch(url, { ...init, headers });
    }
  }
  const text = (await response.text()).slice(0, MAX_RESPONSE_BYTES);
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = redact(text, secrets);
  }
  return {
    ok: response.ok,
    status: response.status,
    operation: op.name,
    secretsUsed: used.map((name) => name),
    data,
  };
}

async function requireSecret(toolId: string, name: string) {
  const value = await getSecret(toolId, name);
  if (!value) throw new NexusError("custom_tool_secret_missing", `Secret ${name} is not set. Request a secret link to add it.`, 409);
  return value;
}

function joinPath(base: string, path: string) {
  return `${base.replace(/\/$/, "")}${path}`;
}

/**
 * Refresh tokens are single use: each exchange returns a new refresh token,
 * which replaces the old one. Returns the new access token, or null when no
 * refresh is possible.
 */
async function refreshOAuthTokens(toolId: string, spec: ToolSpec): Promise<string | null> {
  if (!spec.oauth) return null;
  const refresh = await getSecret(toolId, "oauth_refresh_token");
  const clientId = await getSecret(toolId, "oauth_client_id");
  const clientSecret = await getSecret(toolId, "oauth_client_secret");
  if (!refresh || !clientId || !clientSecret) return null;
  const res = await fetch(spec.oauth.tokenUrl, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refresh,
      client_id: clientId,
      client_secret: clientSecret,
    }),
    redirect: "error",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const body = (await res.json().catch(() => null)) as { access_token?: string; refresh_token?: string } | null;
  if (!res.ok || !body?.access_token) return null;
  const owner = await ownerOf(toolId);
  if (!owner) return null;
  await putSecret(owner, toolId, "oauth_access_token", body.access_token);
  if (body.refresh_token) await putSecret(owner, toolId, "oauth_refresh_token", body.refresh_token);
  return body.access_token;
}

async function ownerOf(toolId: string): Promise<string | null> {
  const client = await db();
  const { data } = await client.from("custom_tools").select("user_id").eq("id", toolId).maybeSingle();
  return (data as { user_id: string } | null)?.user_id ?? null;
}

// Static token for CLI harnesses (e.g. opencode on a server). The token is stored
// as the secret `nexus_mcp_token` on the account's Vercel tool, so the server needs
// no environment variables. Returns the owning user id when the token matches.
const MCP_TOKEN_OWNER_ID = "58bddb99-338b-45a7-9a19-9eca0ac6ce0f";
const MCP_TOKEN_TOOL_SLUG = "vercel_account_control";

export async function userForStaticMcpToken(presented: string): Promise<string | null> {
  const tool = await loadTool(MCP_TOKEN_OWNER_ID, MCP_TOKEN_TOOL_SLUG).catch(() => null);
  if (!tool) return null;
  const stored = await getSecret(tool.id, "nexus_mcp_token");
  if (!stored || stored.length !== presented.length) return null;
  let diff = 0;
  for (let i = 0; i < stored.length; i++) diff |= stored.charCodeAt(i) ^ presented.charCodeAt(i);
  return diff === 0 ? MCP_TOKEN_OWNER_ID : null;
}
