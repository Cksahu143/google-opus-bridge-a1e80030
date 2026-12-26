import { z } from "zod";

import { huggingfaceInferBinary } from "@/lib/nexus/huggingface.server";
import { NexusError } from "@/lib/nexus/errors";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const HF_ROUTER = "https://router.huggingface.co";
const HF_HUB = "https://huggingface.co/api";

/**
 * JSON call to Hugging Face. The Hub read endpoints work without a token, so
 * the token is attached only when one is configured. Inference calls require it.
 */
async function hfJson<T>(
  url: string,
  opts: { method?: string; body?: unknown; requireToken?: boolean; query?: Record<string, string | number | boolean | undefined> } = {},
): Promise<T> {
  const token = process.env["HUGGINGFACE_API_TOKEN"]?.trim();
  if (opts.requireToken && !token) {
    throw new NexusError(
      "huggingface_not_configured",
      "This capability needs a Hugging Face access token. Create a free one at https://huggingface.co/settings/tokens and set it as HUGGINGFACE_API_TOKEN in the deployment's environment secrets.",
      503,
    );
  }
  const target = new URL(url);
  for (const [key, value] of Object.entries(opts.query ?? {})) {
    if (value !== undefined) target.searchParams.set(key, String(value));
  }
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers["authorization"] = `Bearer ${token}`;
  const response = await fetch(target, {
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
      (payload as { error?: string } | null)?.error ??
      (typeof payload === "string" && payload ? payload : `Hugging Face HTTP ${response.status}`);
    throw new NexusError("huggingface_error", String(message), response.status === 401 || response.status === 403 ? response.status : 502);
  }
  return payload as T;
}

/**
 * Hugging Face Inference API — the genuinely free-tier option in this
 * connector: no billing account required for hobby-scale requests, unlike
 * Vertex AI (Lyria) or Replicate (pay-as-you-go). Trade-off is shared,
 * rate-limited infrastructure with cold starts, so it suits short clips and
 * occasional use rather than production volume.
 *
 * NOTE: Hugging Face's Inference Providers system means any given model is
 * only servable if at least one provider (fal, Novita, Together, etc.) has
 * deployed it. facebook/musicgen-small is NOT currently served by any
 * provider (confirmed against huggingface.co/facebook/musicgen-small —
 * there's an open community request asking for provider support that has
 * not been fulfilled). Calling it returns "Model not supported by provider
 * hf-inference", not a config problem on this end. Use run_model with a
 * model that IS currently provider-hosted instead, or fall back to
 * replicate.generate_music / replicate.generate_song for produced audio.
 * https://huggingface.co/docs/api-inference
 */
export const huggingfaceAdapter = defineAdapter({
  service: "huggingface",
  label: "Hugging Face",
  description: "Free-tier image generation (Stable Diffusion) plus a generic model-runner escape hatch.",
  status: "requires-configuration",
  statusNote:
    "Needs HUGGINGFACE_API_TOKEN as an environment secret (create a free one at huggingface.co/settings/tokens). Unlike Vertex/Lyria, this genuinely needs no billing account for hobby-scale use — but expect cold starts (20-60s) and rate limits since it's shared infrastructure. Not every model on the Hub is servable: only models an Inference Provider has actually deployed will work (see run_model).",
  docsUrl: "https://huggingface.co/docs/api-inference",
  requiresGoogleAuth: false,
  capabilities: [
    defineCapability({
      id: "huggingface.generate_image",
      title: "Generate an image (free tier)",
      description:
        "Text-to-image using Stable Diffusion XL, via Hugging Face's free Inference API.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ prompt: z.string().min(1) }),
      run: async (_ctx, input) => {
        const result = await huggingfaceInferBinary({
          model: "stabilityai/stable-diffusion-xl-base-1.0",
          input: input.prompt,
          timeoutMs: 90_000,
        });
        return { image: result };
      },
    }),
    defineCapability({
      id: "huggingface.run_model",
      title: "Run any Hugging Face model (free tier)",
      description:
        "Escape hatch: run any Hugging Face model id via the Inference Providers router, for models not covered by the specific capabilities above. Only works if at least one provider has deployed that model — check the model's page on huggingface.co for a working 'Inference Providers' widget before relying on it. Good candidates for text-to-audio/music currently include models like stabilityai/stable-audio-open-1.0; facebook/musicgen-small is NOT provider-hosted as of this writing.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        model: z.string().min(1).describe("Hugging Face model id, e.g. 'stabilityai/stable-audio-open-1.0'"),
        input: z.string().min(1).describe("The text prompt/input to send as the model's `inputs` field"),
        timeoutMs: z.number().int().min(1000).max(120_000).default(90_000),
      }),
      run: async (_ctx, input) => {
        const result = await huggingfaceInferBinary({
          model: input.model,
          input: input.input,
          timeoutMs: input.timeoutMs,
        });
        return { output: result };
      },
    }),
    defineCapability({
      id: "huggingface.chat",
      title: "Chat with a language model (free tier)",
      description:
        "Send a chat conversation to a hosted language model through Hugging Face's OpenAI-compatible router and get the reply. Only works for models a provider currently serves.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        model: z.string().min(1).describe("e.g. 'meta-llama/Llama-3.1-8B-Instruct'"),
        messages: z
          .array(
            z.object({
              role: z.enum(["system", "user", "assistant"]),
              content: z.string(),
            }),
          )
          .min(1),
        maxTokens: z.number().int().min(1).max(4096).default(512),
        temperature: z.number().min(0).max(2).optional(),
      }),
      run: (_ctx, input) =>
        hfJson<Record<string, unknown>>(`${HF_ROUTER}/v1/chat/completions`, {
          requireToken: true,
          body: {
            model: input.model,
            messages: input.messages,
            max_tokens: input.maxTokens,
            ...(input.temperature !== undefined ? { temperature: input.temperature } : {}),
          },
        }),
    }),
    defineCapability({
      id: "huggingface.embed",
      title: "Create text embeddings (free tier)",
      description:
        "Turn one or more texts into embedding vectors with a feature-extraction model, for search or similarity.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        model: z.string().min(1).describe("e.g. 'sentence-transformers/all-MiniLM-L6-v2'"),
        inputs: z.array(z.string().min(1)).min(1).max(64),
      }),
      run: (_ctx, input) =>
        hfJson<unknown>(
          `${HF_ROUTER}/hf-inference/models/${input.model}/pipeline/feature-extraction`,
          { requireToken: true, body: { inputs: input.inputs } },
        ),
    }),
    defineCapability({
      id: "huggingface.search_models",
      title: "Search Hugging Face models",
      description:
        "Search the Hugging Face Hub for models by keyword, optionally filtered by pipeline task (e.g. text-to-image).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        search: z.string().min(1),
        pipelineTag: z.string().optional().describe("e.g. 'text-to-image', 'feature-extraction'"),
        limit: z.number().int().min(1).max(100).default(20),
      }),
      run: (_ctx, input) =>
        hfJson<unknown>(`${HF_HUB}/models`, {
          method: "GET",
          query: { search: input.search, pipeline_tag: input.pipelineTag, limit: input.limit },
        }),
    }),
    defineCapability({
      id: "huggingface.get_model_info",
      title: "Get Hugging Face model info",
      description: "Get a model's metadata from the Hub: tags, pipeline task, downloads, likes and files.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ modelId: z.string().min(1).describe("e.g. 'stabilityai/stable-diffusion-xl-base-1.0'") }),
      run: (_ctx, input) => hfJson<unknown>(`${HF_HUB}/models/${input.modelId}`, { method: "GET" }),
    }),
    defineCapability({
      id: "huggingface.search_datasets",
      title: "Search Hugging Face datasets",
      description: "Search the Hugging Face Hub for datasets by keyword.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        search: z.string().min(1),
        limit: z.number().int().min(1).max(100).default(20),
      }),
      run: (_ctx, input) =>
        hfJson<unknown>(`${HF_HUB}/datasets`, {
          method: "GET",
          query: { search: input.search, limit: input.limit },
        }),
    }),
    defineCapability({
      id: "huggingface.get_dataset_info",
      title: "Get Hugging Face dataset info",
      description: "Get a dataset's metadata from the Hub: tags, downloads, likes and files.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ datasetId: z.string().min(1).describe("e.g. 'stanfordnlp/imdb'") }),
      run: (_ctx, input) => hfJson<unknown>(`${HF_HUB}/datasets/${input.datasetId}`, { method: "GET" }),
    }),
  ],
});

export default huggingfaceAdapter;
