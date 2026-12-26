import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://gmail.googleapis.com/gmail/v1/users/me";

interface GmailMessage {
  id: string;
  threadId: string;
  snippet?: string;
  labelIds?: string[];
  internalDate?: string;
  payload?: GmailPart;
}

interface GmailPart {
  mimeType?: string;
  filename?: string;
  headers?: { name: string; value: string }[];
  body?: { data?: string; size?: number };
  parts?: GmailPart[];
}

function decodeBase64Url(data: string): string {
  return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

function extractBody(part: GmailPart | undefined, depth = 0): string {
  if (!part || depth > 8) return "";
  if (part.mimeType === "text/plain" && part.body?.data) return decodeBase64Url(part.body.data);
  for (const child of part.parts ?? []) {
    const text = extractBody(child, depth + 1);
    if (text) return text;
  }
  if (part.mimeType === "text/html" && part.body?.data) {
    return decodeBase64Url(part.body.data).replace(/<[^>]+>/g, " ");
  }
  return "";
}

function header(message: GmailMessage, name: string): string {
  return (
    message.payload?.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? ""
  );
}

/** Builds a query string, skipping undefined values and repeating array values. */
function query(params: Record<string, string | number | boolean | string[] | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) search.append(key, String(item));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

/** Gmail API v1 — https://developers.google.com/workspace/gmail/api/reference/rest */
export const gmailAdapter = defineAdapter({
  service: "gmail",
  label: "Gmail",
  description: "Search, read, send and label mail through the official Gmail API.",
  status: "supported",
  statusNote: "Official Gmail API v1 with Gmail search syntax.",
  docsUrl: "https://developers.google.com/workspace/gmail/api/reference/rest",
  healthCheck: async (ctx) => {
    const profile = await ctx.api<{ emailAddress: string; messagesTotal: number }>(
      `${BASE}/profile`,
    );
    return { ok: true, detail: `Mailbox ${profile.emailAddress} reachable` };
  },
  capabilities: [
    defineCapability({
      id: "gmail.search",
      title: "Search mail",
      description:
        "Search the mailbox using Gmail search syntax (e.g. 'from:alice has:attachment newer_than:7d') and return message summaries.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        query: z.string().min(1),
        maxResults: z.number().int().min(1).max(50).default(10),
      }),
      run: async (ctx, input) => {
        const list = await ctx.api<{ messages?: { id: string }[] }>(
          `${BASE}/messages?q=${encodeURIComponent(input.query)}&maxResults=${input.maxResults}`,
        );
        const ids = (list.messages ?? []).map((m) => m.id);
        const messages = await Promise.all(
          ids.map((id) =>
            ctx.api<GmailMessage>(
              `${BASE}/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date`,
            ),
          ),
        );
        return {
          messages: messages.map((message) => ({
            id: message.id,
            threadId: message.threadId,
            from: header(message, "From"),
            to: header(message, "To"),
            subject: header(message, "Subject"),
            date: header(message, "Date"),
            snippet: message.snippet ?? "",
            labels: message.labelIds ?? [],
          })),
        };
      },
    }),
    defineCapability({
      id: "gmail.read",
      title: "Read a message",
      description: "Read one Gmail message including its plain-text body.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        messageId: z.string().min(1),
        maxCharacters: z.number().int().min(500).max(100_000).default(20_000),
      }),
      run: async (ctx, input) => {
        const message = await ctx.api<GmailMessage>(
          `${BASE}/messages/${input.messageId}?format=full`,
        );
        const body = extractBody(message.payload);
        return {
          id: message.id,
          threadId: message.threadId,
          from: header(message, "From"),
          to: header(message, "To"),
          cc: header(message, "Cc"),
          subject: header(message, "Subject"),
          date: header(message, "Date"),
          labels: message.labelIds ?? [],
          truncated: body.length > input.maxCharacters,
          body: body.slice(0, input.maxCharacters),
        };
      },
    }),
    defineCapability({
      id: "gmail.list_labels",
      title: "List labels",
      description: "List the mailbox labels.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/labels`),
    }),
    defineCapability({
      id: "gmail.send",
      title: "Send mail",
      description: "Send a plain-text email from the connected account.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailSend],
      mutating: true,
      input: z.object({
        to: z.string().min(3),
        subject: z.string().default(""),
        body: z.string().default(""),
        cc: z.string().optional(),
        replyToMessageId: z.string().optional(),
      }),
      run: async (ctx, input) => {
        const lines = [
          `To: ${input.to}`,
          ...(input.cc ? [`Cc: ${input.cc}`] : []),
          `Subject: ${input.subject}`,
          "MIME-Version: 1.0",
          'Content-Type: text/plain; charset="UTF-8"',
          "",
          input.body,
        ];
        const rawMessage = Buffer.from(lines.join("\r\n"), "utf8").toString("base64url");
        return ctx.api(`${BASE}/messages/send`, {
          body: {
            raw: rawMessage,
            ...(input.replyToMessageId ? { threadId: input.replyToMessageId } : {}),
          },
        });
      },
    }),
    defineCapability({
      id: "gmail.create_draft",
      title: "Create a draft",
      description:
        "Create a Gmail draft without sending it — safe for test/preview flows that shouldn't risk a real send.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      mutating: true,
      input: z.object({
        to: z.string().min(3),
        subject: z.string().default(""),
        body: z.string().default(""),
        cc: z.string().optional(),
        replyToMessageId: z.string().optional(),
      }),
      run: async (ctx, input) => {
        const lines = [
          `To: ${input.to}`,
          ...(input.cc ? [`Cc: ${input.cc}`] : []),
          `Subject: ${input.subject}`,
          "MIME-Version: 1.0",
          'Content-Type: text/plain; charset="UTF-8"',
          "",
          input.body,
        ];
        const rawMessage = Buffer.from(lines.join("\r\n"), "utf8").toString("base64url");
        return ctx.api(`${BASE}/drafts`, {
          body: {
            message: {
              raw: rawMessage,
              ...(input.replyToMessageId ? { threadId: input.replyToMessageId } : {}),
            },
          },
        });
      },
    }),
    defineCapability({
      id: "gmail.modify_labels",
      title: "Add or remove labels",
      description: "Add or remove labels on a message (archive with removeLabelIds: ['INBOX']).",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({
        messageId: z.string().min(1),
        addLabelIds: z.array(z.string()).default([]),
        removeLabelIds: z.array(z.string()).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/messages/${input.messageId}/modify`, {
          body: { addLabelIds: input.addLabelIds, removeLabelIds: input.removeLabelIds },
        }),
    }),
    defineCapability({
      id: "gmail.get_profile",
      title: "Get mailbox profile",
      description: "Get the account's email address, message and thread totals, and history id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/profile`),
    }),
    defineCapability({
      id: "gmail.list_messages",
      title: "List messages",
      description:
        "List raw message ids and thread ids matching a Gmail search query or label filter, with paging. Use gmail.get_message for details.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        query: z.string().optional(),
        labelIds: z.array(z.string()).default([]),
        includeSpamTrash: z.boolean().default(false),
        maxResults: z.number().int().min(1).max(500).default(100),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/messages${query({
            q: input.query,
            labelIds: input.labelIds,
            includeSpamTrash: input.includeSpamTrash,
            maxResults: input.maxResults,
            pageToken: input.pageToken,
          })}`,
        ),
    }),
    defineCapability({
      id: "gmail.get_message",
      title: "Get a message (full API)",
      description:
        "Get one message in any Gmail API format (minimal, metadata, full or raw) with the complete payload, headers and part tree.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        messageId: z.string().min(1),
        format: z.enum(["minimal", "metadata", "full", "raw"]).default("full"),
        metadataHeaders: z.array(z.string()).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/messages/${input.messageId}${query({
            format: input.format,
            metadataHeaders: input.metadataHeaders,
          })}`,
        ),
    }),
    defineCapability({
      id: "gmail.get_attachment",
      title: "Get an attachment",
      description:
        "Download one attachment of a message. Returns its size and base64url-encoded data; use the attachmentId from the message payload.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        messageId: z.string().min(1),
        attachmentId: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/messages/${input.messageId}/attachments/${input.attachmentId}`),
    }),
    defineCapability({
      id: "gmail.send_raw_message",
      title: "Send a raw message",
      description:
        "Send an RFC 2822 message you have already built (HTML, attachments, custom headers). Pass the whole message base64url-encoded in raw.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailSend],
      mutating: true,
      input: z.object({
        raw: z.string().min(1),
        threadId: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/messages/send`, {
          body: { raw: input.raw, ...(input.threadId ? { threadId: input.threadId } : {}) },
        }),
    }),
    defineCapability({
      id: "gmail.trash_message",
      title: "Move a message to trash",
      description: "Move a message to the trash (reversible with gmail.untrash_message).",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({ messageId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/messages/${input.messageId}/trash`, { body: {} }),
    }),
    defineCapability({
      id: "gmail.untrash_message",
      title: "Restore a message from trash",
      description: "Remove a message from the trash.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({ messageId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/messages/${input.messageId}/untrash`, { body: {} }),
    }),
    defineCapability({
      id: "gmail.delete_message",
      title: "Permanently delete a message",
      description:
        "Permanently delete a message, bypassing the trash. This cannot be undone; prefer gmail.trash_message.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailFull],
      mutating: true,
      input: z.object({ messageId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/messages/${input.messageId}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "gmail.batch_modify_messages",
      title: "Modify many messages",
      description: "Add or remove labels on up to 1000 messages in one request.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({
        messageIds: z.array(z.string().min(1)).min(1).max(1000),
        addLabelIds: z.array(z.string()).default([]),
        removeLabelIds: z.array(z.string()).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/messages/batchModify`, {
          body: {
            ids: input.messageIds,
            addLabelIds: input.addLabelIds,
            removeLabelIds: input.removeLabelIds,
          },
        }),
    }),
    defineCapability({
      id: "gmail.batch_delete_messages",
      title: "Permanently delete many messages",
      description:
        "Permanently delete up to 1000 messages in one request, bypassing the trash. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailFull],
      mutating: true,
      input: z.object({ messageIds: z.array(z.string().min(1)).min(1).max(1000) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/messages/batchDelete`, { body: { ids: input.messageIds } }),
    }),
    defineCapability({
      id: "gmail.list_threads",
      title: "List threads",
      description: "List conversation threads matching a Gmail search query or label filter, with paging.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        query: z.string().optional(),
        labelIds: z.array(z.string()).default([]),
        includeSpamTrash: z.boolean().default(false),
        maxResults: z.number().int().min(1).max(500).default(100),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/threads${query({
            q: input.query,
            labelIds: input.labelIds,
            includeSpamTrash: input.includeSpamTrash,
            maxResults: input.maxResults,
            pageToken: input.pageToken,
          })}`,
        ),
    }),
    defineCapability({
      id: "gmail.get_thread",
      title: "Get a thread",
      description: "Get all messages in a conversation thread in one of the Gmail API formats.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({
        threadId: z.string().min(1),
        format: z.enum(["minimal", "metadata", "full"]).default("full"),
        metadataHeaders: z.array(z.string()).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/threads/${input.threadId}${query({
            format: input.format,
            metadataHeaders: input.metadataHeaders,
          })}`,
        ),
    }),
    defineCapability({
      id: "gmail.modify_thread",
      title: "Add or remove thread labels",
      description: "Add or remove labels on every message in a thread.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({
        threadId: z.string().min(1),
        addLabelIds: z.array(z.string()).default([]),
        removeLabelIds: z.array(z.string()).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/threads/${input.threadId}/modify`, {
          body: { addLabelIds: input.addLabelIds, removeLabelIds: input.removeLabelIds },
        }),
    }),
    defineCapability({
      id: "gmail.trash_thread",
      title: "Move a thread to trash",
      description: "Move every message in a thread to the trash.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({ threadId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/threads/${input.threadId}/trash`, { body: {} }),
    }),
    defineCapability({
      id: "gmail.untrash_thread",
      title: "Restore a thread from trash",
      description: "Remove every message in a thread from the trash.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({ threadId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/threads/${input.threadId}/untrash`, { body: {} }),
    }),
    defineCapability({
      id: "gmail.delete_thread",
      title: "Permanently delete a thread",
      description:
        "Permanently delete a thread and all its messages, bypassing the trash. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailFull],
      mutating: true,
      input: z.object({ threadId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/threads/${input.threadId}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "gmail.get_label",
      title: "Get a label",
      description: "Get one label with its message and thread counts.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailReadonly],
      input: z.object({ labelId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/labels/${input.labelId}`),
    }),
    defineCapability({
      id: "gmail.create_label",
      title: "Create a label",
      description: "Create a new mailbox label with optional visibility and colour settings.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({
        name: z.string().min(1),
        labelListVisibility: z.enum(["labelShow", "labelShowIfUnread", "labelHide"]).optional(),
        messageListVisibility: z.enum(["show", "hide"]).optional(),
        backgroundColor: z.string().optional(),
        textColor: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/labels`, {
          body: {
            name: input.name,
            ...(input.labelListVisibility ? { labelListVisibility: input.labelListVisibility } : {}),
            ...(input.messageListVisibility ? { messageListVisibility: input.messageListVisibility } : {}),
            ...(input.backgroundColor || input.textColor
              ? {
                  color: {
                    ...(input.backgroundColor ? { backgroundColor: input.backgroundColor } : {}),
                    ...(input.textColor ? { textColor: input.textColor } : {}),
                  },
                }
              : {}),
          },
        }),
    }),
    defineCapability({
      id: "gmail.update_label",
      title: "Update a label",
      description: "Rename a label or change its visibility or colour. Only the given fields change.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({
        labelId: z.string().min(1),
        name: z.string().optional(),
        labelListVisibility: z.enum(["labelShow", "labelShowIfUnread", "labelHide"]).optional(),
        messageListVisibility: z.enum(["show", "hide"]).optional(),
        backgroundColor: z.string().optional(),
        textColor: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/labels/${input.labelId}`, {
          method: "PATCH",
          body: {
            ...(input.name ? { name: input.name } : {}),
            ...(input.labelListVisibility ? { labelListVisibility: input.labelListVisibility } : {}),
            ...(input.messageListVisibility ? { messageListVisibility: input.messageListVisibility } : {}),
            ...(input.backgroundColor || input.textColor
              ? {
                  color: {
                    ...(input.backgroundColor ? { backgroundColor: input.backgroundColor } : {}),
                    ...(input.textColor ? { textColor: input.textColor } : {}),
                  },
                }
              : {}),
          },
        }),
    }),
    defineCapability({
      id: "gmail.delete_label",
      title: "Delete a label",
      description:
        "Delete a user label. Messages keep their other labels; system labels cannot be deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailModify],
      mutating: true,
      input: z.object({ labelId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/labels/${input.labelId}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "gmail.list_drafts",
      title: "List drafts",
      description: "List drafts with ids, with an optional search query and paging.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      input: z.object({
        query: z.string().optional(),
        includeSpamTrash: z.boolean().default(false),
        maxResults: z.number().int().min(1).max(500).default(100),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/drafts${query({
            q: input.query,
            includeSpamTrash: input.includeSpamTrash,
            maxResults: input.maxResults,
            pageToken: input.pageToken,
          })}`,
        ),
    }),
    defineCapability({
      id: "gmail.get_draft",
      title: "Get a draft",
      description: "Get one draft with its message in the chosen Gmail API format.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      input: z.object({
        draftId: z.string().min(1),
        format: z.enum(["minimal", "metadata", "full", "raw"]).default("full"),
      }),
      run: (ctx, input) => ctx.api(`${BASE}/drafts/${input.draftId}${query({ format: input.format })}`),
    }),
    defineCapability({
      id: "gmail.update_draft",
      title: "Replace a draft",
      description:
        "Replace the full content of an existing draft with a new RFC 2822 message, base64url-encoded in raw.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      mutating: true,
      input: z.object({
        draftId: z.string().min(1),
        raw: z.string().min(1),
        threadId: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/drafts/${input.draftId}`, {
          method: "PUT",
          body: {
            message: {
              raw: input.raw,
              ...(input.threadId ? { threadId: input.threadId } : {}),
            },
          },
        }),
    }),
    defineCapability({
      id: "gmail.send_draft",
      title: "Send a draft",
      description: "Send an existing draft. The draft is removed once sent.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      mutating: true,
      input: z.object({ draftId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/drafts/send`, { body: { id: input.draftId } }),
    }),
    defineCapability({
      id: "gmail.delete_draft",
      title: "Delete a draft",
      description: "Delete a draft without sending it.",
      implementation: "google-rest-api",
      scopes: [SCOPES.gmailCompose],
      mutating: true,
      input: z.object({ draftId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/drafts/${input.draftId}`, { method: "DELETE" }),
    }),
  ],
});

export default gmailAdapter;
