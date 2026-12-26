import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability, type AdapterContext } from "@/lib/nexus/types";

const BASE = "https://www.googleapis.com/youtube/v3";

/**
 * YouTube Data API v3 — a real, documented, OAuth-based API (not gated behind
 * an allowlist like Lyria). Works with the same Google account connection as
 * every other adapter here; only needs the youtube.readonly scope for these
 * read-oriented capabilities.
 * https://developers.google.com/youtube/v3/docs
 */
export const youtubeAdapter = defineAdapter({
  service: "youtube",
  label: "YouTube",
  description:
    "Search YouTube and read the connected account's own channel, uploads and playlists.",
  status: "supported",
  statusNote:
    "Official YouTube Data API v3. Reads use youtube.readonly; video, playlist, comment and subscription writes use the full youtube scope. Thumbnail and caption upload (media upload) are not implemented.",
  docsUrl: "https://developers.google.com/youtube/v3/docs",
  healthCheck: async (ctx) => {
    await ctx.api(`${BASE}/channels?part=id&mine=true`);
    return { ok: true, detail: "YouTube Data API reachable" };
  },
  capabilities: [
    defineCapability({
      id: "youtube.search",
      title: "Search YouTube",
      description: "Search public YouTube videos, channels, or playlists by keyword.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({
        query: z.string().min(1),
        type: z.enum(["video", "channel", "playlist"]).default("video"),
        maxResults: z.number().int().min(1).max(25).default(10),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/search?part=snippet&type=${input.type}&maxResults=${input.maxResults}&q=${encodeURIComponent(
            input.query,
          )}`,
        ),
    }),
    defineCapability({
      id: "youtube.my_channel",
      title: "Get my channel",
      description: "Read the connected account's own channel details and statistics.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/channels?part=snippet,statistics,contentDetails&mine=true`),
    }),
    defineCapability({
      id: "youtube.list_playlist_items",
      title: "List playlist items",
      description:
        "List videos in a playlist (use the channel's 'uploads' playlist id from youtube.my_channel to list your own uploads).",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({
        playlistId: z.string().min(1),
        maxResults: z.number().int().min(1).max(50).default(25),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/playlistItems?part=snippet,contentDetails&maxResults=${input.maxResults}&playlistId=${encodeURIComponent(
            input.playlistId,
          )}`,
        ),
    }),
    defineCapability({
      id: "youtube.video_details",
      title: "Get video details",
      description: "Read a video's snippet, statistics (views/likes/comments) and duration.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ videoId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(input.videoId)}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_videos",
      title: "List videos by id",
      description: "Read details for up to 50 video ids at once.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ videoIds: z.array(z.string().min(1)).min(1).max(50) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/videos?part=snippet,statistics,contentDetails,status&id=${input.videoIds.map(encodeURIComponent).join(",")}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_my_videos",
      title: "List my uploaded videos",
      description: "List videos uploaded to the connected account's channel.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(50).default(25) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/search?part=snippet&forMine=true&type=video&maxResults=${input.maxResults}`,
        ),
    }),
    defineCapability({
      id: "youtube.get_channel",
      title: "Get a channel",
      description: "Read any public channel by channel id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ channelId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/channels?part=snippet,statistics,contentDetails&id=${encodeURIComponent(input.channelId)}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_my_playlists",
      title: "List my playlists",
      description: "List playlists owned by the connected account.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(50).default(25) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/playlists?part=snippet,contentDetails,status&mine=true&maxResults=${input.maxResults}`,
        ),
    }),
    defineCapability({
      id: "youtube.get_playlist",
      title: "Get a playlist",
      description: "Read one playlist's details by id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ playlistId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/playlists?part=snippet,contentDetails,status&id=${encodeURIComponent(input.playlistId)}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_comments",
      title: "List comments on a video",
      description: "List top-level comment threads (with replies) on a video.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({
        videoId: z.string().min(1),
        maxResults: z.number().int().min(1).max(100).default(20),
        order: z.enum(["time", "relevance"]).default("relevance"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/commentThreads?part=snippet,replies&videoId=${encodeURIComponent(input.videoId)}&maxResults=${input.maxResults}&order=${input.order}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_subscriptions",
      title: "List my subscriptions",
      description: "List channels the connected account subscribes to.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(50).default(25) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/subscriptions?part=snippet,contentDetails&mine=true&maxResults=${input.maxResults}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_my_ratings",
      title: "List videos I liked",
      description: "List videos the connected account has rated 'like'.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(50).default(25) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/videos?part=snippet&myRating=like&maxResults=${input.maxResults}`),
    }),
    defineCapability({
      id: "youtube.list_video_categories",
      title: "List video categories",
      description: "List the video categories available in a region (needed for categoryId).",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtubeReadonly],
      input: z.object({ regionCode: z.string().length(2).default("US") }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/videoCategories?part=snippet&regionCode=${encodeURIComponent(input.regionCode)}`,
        ),
    }),
    defineCapability({
      id: "youtube.list_captions",
      title: "List caption tracks",
      description: "List the caption tracks available for a video.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      input: z.object({ videoId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/captions?part=snippet&videoId=${encodeURIComponent(input.videoId)}`),
    }),
    defineCapability({
      id: "youtube.update_video",
      title: "Update video details",
      description:
        "Change a video's title, description, tags or category. Fields you omit keep their current value.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({
        videoId: z.string().min(1),
        title: z.string().min(1).max(100).optional(),
        description: z.string().max(5000).optional(),
        tags: z.array(z.string()).optional(),
        categoryId: z.string().optional(),
      }),
      run: async (ctx, input) => {
        const current = await getFirstItem(
          ctx,
          `${BASE}/videos?part=snippet&id=${encodeURIComponent(input.videoId)}`,
        );
        const snippet = current["snippet"] as Record<string, unknown>;
        const merged = {
          ...snippet,
          ...(input.title === undefined ? {} : { title: input.title }),
          ...(input.description === undefined ? {} : { description: input.description }),
          ...(input.tags === undefined ? {} : { tags: input.tags }),
          ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
        };
        return ctx.api(`${BASE}/videos?part=snippet`, {
          method: "PUT",
          body: { id: input.videoId, snippet: merged },
        });
      },
    }),
    defineCapability({
      id: "youtube.rate_video",
      title: "Like or dislike a video",
      description: "Set your rating on a video: like, dislike, or none to clear it.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({
        videoId: z.string().min(1),
        rating: z.enum(["like", "dislike", "none"]),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/videos/rate?id=${encodeURIComponent(input.videoId)}&rating=${input.rating}`,
          { method: "POST", body: {} },
        ),
    }),
    defineCapability({
      id: "youtube.delete_video",
      title: "Delete a video",
      description: "Permanently delete a video from the connected account's channel.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ videoId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/videos?id=${encodeURIComponent(input.videoId)}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "youtube.create_playlist",
      title: "Create a playlist",
      description: "Create a playlist on the connected account's channel.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({
        title: z.string().min(1).max(150),
        description: z.string().max(5000).optional(),
        privacyStatus: z.enum(["public", "unlisted", "private"]).default("private"),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/playlists?part=snippet,status`, {
          body: {
            snippet: { title: input.title, description: input.description ?? "" },
            status: { privacyStatus: input.privacyStatus },
          },
        }),
    }),
    defineCapability({
      id: "youtube.update_playlist",
      title: "Update a playlist",
      description:
        "Change a playlist's title, description or privacy. Fields you omit keep their current value.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({
        playlistId: z.string().min(1),
        title: z.string().min(1).max(150).optional(),
        description: z.string().max(5000).optional(),
        privacyStatus: z.enum(["public", "unlisted", "private"]).optional(),
      }),
      run: async (ctx, input) => {
        const current = await getFirstItem(
          ctx,
          `${BASE}/playlists?part=snippet,status&id=${encodeURIComponent(input.playlistId)}`,
        );
        const snippet = current["snippet"] as Record<string, unknown>;
        const status = current["status"] as Record<string, unknown>;
        return ctx.api(`${BASE}/playlists?part=snippet,status`, {
          method: "PUT",
          body: {
            id: input.playlistId,
            snippet: {
              ...snippet,
              ...(input.title === undefined ? {} : { title: input.title }),
              ...(input.description === undefined ? {} : { description: input.description }),
            },
            status: {
              ...status,
              ...(input.privacyStatus === undefined ? {} : { privacyStatus: input.privacyStatus }),
            },
          },
        });
      },
    }),
    defineCapability({
      id: "youtube.delete_playlist",
      title: "Delete a playlist",
      description: "Delete a playlist owned by the connected account.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ playlistId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/playlists?id=${encodeURIComponent(input.playlistId)}`, {
          method: "DELETE",
        }),
    }),
    defineCapability({
      id: "youtube.add_playlist_item",
      title: "Add a video to a playlist",
      description: "Append a video to a playlist, optionally at a given position.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({
        playlistId: z.string().min(1),
        videoId: z.string().min(1),
        position: z.number().int().min(0).optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/playlistItems?part=snippet`, {
          body: {
            snippet: {
              playlistId: input.playlistId,
              resourceId: { kind: "youtube#video", videoId: input.videoId },
              ...(input.position === undefined ? {} : { position: input.position }),
            },
          },
        }),
    }),
    defineCapability({
      id: "youtube.update_playlist_item",
      title: "Move a playlist item",
      description: "Change the position of an item inside its playlist.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ playlistItemId: z.string().min(1), position: z.number().int().min(0) }),
      run: async (ctx, input) => {
        const current = await getFirstItem(
          ctx,
          `${BASE}/playlistItems?part=snippet&id=${encodeURIComponent(input.playlistItemId)}`,
        );
        return ctx.api(`${BASE}/playlistItems?part=snippet`, {
          method: "PUT",
          body: {
            id: input.playlistItemId,
            snippet: {
              ...(current["snippet"] as Record<string, unknown>),
              position: input.position,
            },
          },
        });
      },
    }),
    defineCapability({
      id: "youtube.remove_playlist_item",
      title: "Remove a playlist item",
      description:
        "Remove one item (by playlist item id) from a playlist. The video itself is not deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ playlistItemId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/playlistItems?id=${encodeURIComponent(input.playlistItemId)}`, {
          method: "DELETE",
        }),
    }),
    defineCapability({
      id: "youtube.comment_on_video",
      title: "Comment on a video",
      description: "Post a new top-level comment on a video.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ videoId: z.string().min(1), text: z.string().min(1).max(10000) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/commentThreads?part=snippet`, {
          body: {
            snippet: {
              videoId: input.videoId,
              topLevelComment: { snippet: { textOriginal: input.text } },
            },
          },
        }),
    }),
    defineCapability({
      id: "youtube.reply_to_comment",
      title: "Reply to a comment",
      description: "Reply to an existing comment thread by its parent comment id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ parentId: z.string().min(1), text: z.string().min(1).max(10000) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/comments?part=snippet`, {
          body: { snippet: { parentId: input.parentId, textOriginal: input.text } },
        }),
    }),
    defineCapability({
      id: "youtube.update_comment",
      title: "Edit a comment",
      description: "Change the text of one of your own comments.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ commentId: z.string().min(1), text: z.string().min(1).max(10000) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/comments?part=snippet`, {
          method: "PUT",
          body: { id: input.commentId, snippet: { textOriginal: input.text } },
        }),
    }),
    defineCapability({
      id: "youtube.delete_comment",
      title: "Delete a comment",
      description:
        "Delete one of your own comments (or a comment on your channel you may moderate).",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ commentId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/comments?id=${encodeURIComponent(input.commentId)}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "youtube.subscribe",
      title: "Subscribe to a channel",
      description: "Subscribe the connected account to a channel.",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ channelId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/subscriptions?part=snippet`, {
          body: {
            snippet: { resourceId: { kind: "youtube#channel", channelId: input.channelId } },
          },
        }),
    }),
    defineCapability({
      id: "youtube.unsubscribe",
      title: "Unsubscribe from a channel",
      description:
        "Remove a subscription by its subscription id (from youtube.list_subscriptions).",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ subscriptionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/subscriptions?id=${encodeURIComponent(input.subscriptionId)}`, {
          method: "DELETE",
        }),
    }),
    defineCapability({
      id: "youtube.delete_caption",
      title: "Delete a caption track",
      description: "Delete a caption track by its caption id (from youtube.list_captions).",
      implementation: "google-rest-api",
      scopes: [SCOPES.youtube],
      mutating: true,
      input: z.object({ captionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/captions?id=${encodeURIComponent(input.captionId)}`, { method: "DELETE" }),
    }),
  ],
});

/** Fetches a single resource from a list endpoint and fails loudly if it is missing. */
async function getFirstItem(ctx: AdapterContext, url: string): Promise<Record<string, unknown>> {
  const response = await ctx.api<{ items?: Record<string, unknown>[] }>(url);
  const item = response.items?.[0];
  if (!item) throw new Error(`YouTube resource not found for ${url}`);
  return item;
}

export default youtubeAdapter;
