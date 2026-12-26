import { z } from "zod";

import { replicateRunModel } from "@/lib/nexus/replicate.server";
import { NexusError } from "@/lib/nexus/errors";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const REPLICATE_BASE = "https://api.replicate.com/v1";

/** Authenticated Replicate REST call for endpoints beyond replicate.server's helpers. */
async function replicateCall<T>(
  path: string,
  opts: { method?: string; body?: unknown; query?: Record<string, string | number | undefined> } = {},
): Promise<T> {
  const token = process.env["REPLICATE_API_TOKEN"]?.trim();
  if (!token) {
    throw new NexusError(
      "replicate_not_configured",
      "This capability needs a Replicate API token. Create one at https://replicate.com/account/api-tokens and set it as REPLICATE_API_TOKEN in the deployment's environment secrets.",
      503,
    );
  }
  const url = new URL(`${REPLICATE_BASE}${path}`);
  for (const [key, value] of Object.entries(opts.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, {
    method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
  });
  const payload = (await response.json().catch(() => null)) as
    | (T & { detail?: string })
    | null;
  if (!response.ok) {
    throw new NexusError(
      "replicate_error",
      payload?.detail ?? `Replicate API HTTP ${response.status}`,
      response.status === 401 || response.status === 403 ? response.status : 502,
    );
  }
  return payload as T;
}

/**
 * Replicate — a real, non-Google generation backend covering image, music,
 * and video behind one token. Pay-as-you-go with trial credit for new
 * accounts (no subscription, no minimum spend), which in practice is often
 * usable well before Vertex AI's Lyria allowlist is ever approved.
 * https://replicate.com/docs
 *
 * This is still a metered API, not free/unlimited — every run costs a
 * small amount once trial credit runs out. It is, however, a real working
 * alternative today, with no manual Google approval process blocking it.
 */
export const replicateAdapter = defineAdapter({
  service: "replicate",
  label: "Replicate",
  description:
    "Non-Google image, music, and video generation (Flux/SDXL, MusicGen/ACE-Step, Stable Video Diffusion).",
  status: "requires-configuration",
  statusNote:
    "Needs REPLICATE_API_TOKEN as an environment secret (create one at replicate.com/account/api-tokens). Pay-as-you-go with free trial credit for new accounts — not truly unlimited, but not gated behind manual approval like Lyria either.",
  docsUrl: "https://replicate.com/docs/reference/http",
  requiresGoogleAuth: false,
  capabilities: [
    defineCapability({
      id: "replicate.generate_image",
      title: "Generate an image",
      description: "Text-to-image using Flux (default) or Stable Diffusion XL.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        prompt: z.string().min(1),
        model: z.enum(["flux-schnell", "sdxl"]).default("flux-schnell"),
        aspectRatio: z.string().default("1:1"),
      }),
      run: async (_ctx, input) => {
        const [owner, name] =
          input.model === "sdxl" ? ["stability-ai", "sdxl"] : ["black-forest-labs", "flux-schnell"];
        const output = await replicateRunModel({
          owner,
          name,
          input:
            input.model === "sdxl"
              ? { prompt: input.prompt }
              : { prompt: input.prompt, aspect_ratio: input.aspectRatio },
        });
        return { images: output };
      },
    }),
    defineCapability({
      id: "replicate.generate_music",
      title: "Generate music",
      description: "Text-to-music using Meta's MusicGen. 8–30 second instrumental clips.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        prompt: z.string().min(1),
        durationSeconds: z.number().int().min(4).max(30).default(12),
      }),
      run: async (_ctx, input) => {
        const output = await replicateRunModel({
          owner: "meta",
          name: "musicgen",
          input: { prompt: input.prompt, duration: input.durationSeconds, model_version: "large" },
          timeoutMs: 180_000,
        });
        return { audio: output };
      },
    }),
    defineCapability({
      id: "replicate.generate_song",
      title: "Generate a full song with vocals",
      description:
        "ACE-Step: generates a complete song with vocals from lyrics and a style description, in roughly 20 seconds.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        lyrics: z
          .string()
          .min(1)
          .describe("Song lyrics, optionally with structure tags like [verse]/[chorus]."),
        styleDescription: z
          .string()
          .min(1)
          .describe("e.g. 'lofi hip hop, female vocals, 90 bpm, dreamy'"),
      }),
      run: async (_ctx, input) => {
        const output = await replicateRunModel({
          owner: "ace-step",
          name: "ace-step",
          input: { lyrics: input.lyrics, tags: input.styleDescription },
          timeoutMs: 180_000,
        });
        return { audio: output };
      },
    }),
    defineCapability({
      id: "replicate.generate_video",
      title: "Generate a video",
      description:
        "Image-to-video using Stable Video Diffusion — animates a still image into a short clip.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        imageUrl: z
          .string()
          .url()
          .describe("Publicly reachable URL of the still image to animate."),
      }),
      run: async (_ctx, input) => {
        const output = await replicateRunModel({
          owner: "stability-ai",
          name: "stable-video-diffusion",
          input: { input_image: input.imageUrl },
          timeoutMs: 240_000,
        });
        return { video: output };
      },
    }),
    defineCapability({
      id: "replicate.run_model",
      title: "Run any Replicate model",
      description:
        "Escape hatch: run any public Replicate model by owner/name with raw input, for models not covered by the specific capabilities above.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        name: z.string().min(1),
        input: z.record(z.string(), z.unknown()),
      }),
      run: (_ctx, input) =>
        replicateRunModel({ owner: input.owner, name: input.name, input: input.input }),
    }),
    defineCapability({
      id: "replicate.create_prediction",
      title: "Create a prediction (async)",
      description:
        "Start a prediction on a specific model version without waiting for it to finish. Returns a prediction id to check with replicate.get_prediction.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        version: z.string().min(1).describe("A model version id (64-character hash)."),
        input: z.record(z.string(), z.unknown()),
        webhook: z.string().url().optional().describe("Optional URL Replicate calls when the prediction changes state."),
      }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>("/predictions", {
          body: {
            version: input.version,
            input: input.input,
            ...(input.webhook ? { webhook: input.webhook } : {}),
          },
        }),
    }),
    defineCapability({
      id: "replicate.get_prediction",
      title: "Get a prediction",
      description: "Check the status and output of a prediction by id.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ predictionId: z.string().min(1) }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>(`/predictions/${input.predictionId}`, { method: "GET" }),
    }),
    defineCapability({
      id: "replicate.cancel_prediction",
      title: "Cancel a prediction",
      description: "Cancel a prediction that is still starting or running.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({ predictionId: z.string().min(1) }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>(`/predictions/${input.predictionId}/cancel`, {
          method: "POST",
        }),
    }),
    defineCapability({
      id: "replicate.list_predictions",
      title: "List recent predictions",
      description:
        "List your recent predictions, newest first. Pass the cursor from a previous response to get the next page.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ cursor: z.string().optional() }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>("/predictions", {
          method: "GET",
          query: { cursor: input.cursor },
        }),
    }),
    defineCapability({
      id: "replicate.get_model",
      title: "Get a model",
      description: "Get a public model's details: description, visibility, run count and latest version.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ owner: z.string().min(1), name: z.string().min(1) }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>(`/models/${input.owner}/${input.name}`, { method: "GET" }),
    }),
    defineCapability({
      id: "replicate.list_model_versions",
      title: "List a model's versions",
      description: "List the published versions of a model, newest first, with their ids and creation dates.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        name: z.string().min(1),
        cursor: z.string().optional(),
      }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>(`/models/${input.owner}/${input.name}/versions`, {
          method: "GET",
          query: { cursor: input.cursor },
        }),
    }),
    defineCapability({
      id: "replicate.list_collections",
      title: "List model collections",
      description: "List Replicate's curated collections of models (for example, text-to-image or audio models).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ cursor: z.string().optional() }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>("/collections", {
          method: "GET",
          query: { cursor: input.cursor },
        }),
    }),
    defineCapability({
      id: "replicate.get_collection",
      title: "Get a model collection",
      description: "Get one curated collection by its slug, including the models it contains.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ slug: z.string().min(1) }),
      run: (_ctx, input) =>
        replicateCall<Record<string, unknown>>(`/collections/${input.slug}`, { method: "GET" }),
    }),
  ],
});

export default replicateAdapter;
