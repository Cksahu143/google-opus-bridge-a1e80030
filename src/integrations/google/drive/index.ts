import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const FILES = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";

const FILE_FIELDS = "id,name,mimeType,modifiedTime,size,owners(emailAddress),webViewLink,parents";

const TEXT_TYPES = /^(text\/|application\/(json|xml|csv|x-yaml|javascript))/;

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

/** Returns text for text-like content, otherwise base64; enforces the size cap on text. */
async function encodeResponse(response: Response, mimeType: string, maxCharacters: number) {
  const bytes = Buffer.from(await response.arrayBuffer());
  if (TEXT_TYPES.test(mimeType)) {
    const text = bytes.toString("utf8");
    return {
      mimeType,
      encoding: "text",
      bytes: bytes.length,
      truncated: text.length > maxCharacters,
      content: text.slice(0, maxCharacters),
    };
  }
  return { mimeType, encoding: "base64", bytes: bytes.length, content: bytes.toString("base64") };
}

/** Drive API v3 — https://developers.google.com/workspace/drive/api/reference/rest/v3 */
export const driveAdapter = defineAdapter({
  service: "drive",
  label: "Google Drive",
  description: "Search, read, create and organise Drive files with the official Drive API.",
  status: "supported",
  statusNote: "Official Drive API v3, including Workspace-document text export.",
  docsUrl: "https://developers.google.com/workspace/drive/api/reference/rest/v3",
  healthCheck: async (ctx) => {
    const about = await ctx.api<{ user: { emailAddress: string } }>(
      "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)",
    );
    return { ok: true, detail: `Drive reachable as ${about.user.emailAddress}` };
  },
  capabilities: [
    defineCapability({
      id: "drive.search",
      title: "Search Drive",
      description:
        "Search Drive files by free text or a Drive query string, newest first. Returns file ids usable by the docs/sheets/slides capabilities.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        query: z.string().optional().describe("Free-text search terms"),
        driveQuery: z
          .string()
          .optional()
          .describe("Raw Drive query, e.g. \"mimeType='application/vnd.google-apps.document'\""),
        maxResults: z.number().int().min(1).max(100).default(20),
      }),
      run: async (ctx, input) => {
        const clauses: string[] = ["trashed = false"];
        if (input.query) clauses.push(`fullText contains '${input.query.replace(/'/g, "\\'")}'`);
        if (input.driveQuery) clauses.push(`(${input.driveQuery})`);
        const params = new URLSearchParams({
          q: clauses.join(" and "),
          pageSize: String(input.maxResults),
          orderBy: "modifiedTime desc",
          fields: `files(${FILE_FIELDS})`,
          supportsAllDrives: "true",
          includeItemsFromAllDrives: "true",
        });
        const res = await ctx.api<{ files?: unknown[] }>(`${FILES}?${params.toString()}`);
        return { files: res.files ?? [] };
      },
    }),
    defineCapability({
      id: "drive.get",
      title: "Get file metadata",
      description: "Fetch metadata for a single Drive file id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({ fileId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}?fields=${FILE_FIELDS}&supportsAllDrives=true`),
    }),
    defineCapability({
      id: "drive.read_text",
      title: "Read file as text",
      description:
        "Read a Drive file as plain text. Google Docs/Sheets/Slides are exported; plain-text and markdown files are downloaded directly.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        maxCharacters: z.number().int().min(500).max(200_000).default(50_000),
      }),
      run: async (ctx, input) => {
        const meta = await ctx.api<{ name: string; mimeType: string }>(
          `${FILES}/${input.fileId}?fields=name,mimeType&supportsAllDrives=true`,
        );
        const exportMap: Record<string, string> = {
          "application/vnd.google-apps.document": "text/plain",
          "application/vnd.google-apps.spreadsheet": "text/csv",
          "application/vnd.google-apps.presentation": "text/plain",
        };
        const exportMime = exportMap[meta.mimeType];
        const url = exportMime
          ? `${FILES}/${input.fileId}/export?mimeType=${encodeURIComponent(exportMime)}`
          : `${FILES}/${input.fileId}?alt=media&supportsAllDrives=true`;
        const response = await ctx.raw(url);
        if (!response.ok) {
          throw new Error(
            `Drive could not return text for ${meta.name} (${meta.mimeType}): ${response.status}`,
          );
        }
        const text = await response.text();
        return {
          name: meta.name,
          mimeType: meta.mimeType,
          truncated: text.length > input.maxCharacters,
          text: text.slice(0, input.maxCharacters),
        };
      },
    }),
    defineCapability({
      id: "drive.create_text_file",
      title: "Create a text file",
      description:
        "Create a new Drive file from text content (multipart upload). Use mimeType text/plain, text/markdown or text/csv.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        name: z.string().min(1),
        content: z.string().default(""),
        mimeType: z.string().default("text/plain"),
        parentFolderId: z.string().optional(),
      }),
      run: async (ctx, input) => {
        const boundary = `nexus-${Math.random().toString(36).slice(2)}`;
        const metadata = {
          name: input.name,
          mimeType: input.mimeType,
          ...(input.parentFolderId ? { parents: [input.parentFolderId] } : {}),
        };
        const body = [
          `--${boundary}`,
          "Content-Type: application/json; charset=UTF-8",
          "",
          JSON.stringify(metadata),
          `--${boundary}`,
          `Content-Type: ${input.mimeType}; charset=UTF-8`,
          "",
          input.content,
          `--${boundary}--`,
          "",
        ].join("\r\n");
        const response = await ctx.raw(
          `${UPLOAD}?uploadType=multipart&supportsAllDrives=true&fields=${FILE_FIELDS}`,
          {
            method: "POST",
            headers: { "content-type": `multipart/related; boundary=${boundary}` },
            body,
          },
        );
        if (!response.ok) throw new Error(`Drive upload failed: ${response.status}`);
        return await response.json();
      },
    }),
    defineCapability({
      id: "drive.create_folder",
      title: "Create a folder",
      description: "Create a Drive folder, optionally inside another folder.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ name: z.string().min(1), parentFolderId: z.string().optional() }),
      run: (ctx, input) =>
        ctx.api(`${FILES}?fields=${FILE_FIELDS}&supportsAllDrives=true`, {
          body: {
            name: input.name,
            mimeType: "application/vnd.google-apps.folder",
            ...(input.parentFolderId ? { parents: [input.parentFolderId] } : {}),
          },
        }),
    }),
    defineCapability({
      id: "drive.move",
      title: "Move a file",
      description: "Move a Drive file into a different folder.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1), targetFolderId: z.string().min(1) }),
      run: async (ctx, input) => {
        const current = await ctx.api<{ parents?: string[] }>(
          `${FILES}/${input.fileId}?fields=parents&supportsAllDrives=true`,
        );
        const params = new URLSearchParams({
          addParents: input.targetFolderId,
          removeParents: (current.parents ?? []).join(","),
          fields: FILE_FIELDS,
          supportsAllDrives: "true",
        });
        return ctx.api(`${FILES}/${input.fileId}?${params.toString()}`, { method: "PATCH", body: {} });
      },
    }),
    defineCapability({
      id: "drive.update_metadata",
      title: "Update file metadata",
      description:
        "Change a file's name, description, starred flag, custom properties or sharing options without changing its content. Only the given fields change.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        starred: z.boolean().optional(),
        properties: z.record(z.string(), z.string()).optional(),
        appProperties: z.record(z.string(), z.string()).optional(),
        folderColorRgb: z.string().optional(),
        copyRequiresWriterPermission: z.boolean().optional(),
        writersCanShare: z.boolean().optional(),
        viewersCanCopyContent: z.boolean().optional(),
        keepRevisionForever: z.boolean().optional(),
      }),
      run: (ctx, input) => {
        const { fileId, keepRevisionForever, ...fields } = input;
        const body = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
        return ctx.api(`${FILES}/${fileId}${query({ fields: FILE_FIELDS, supportsAllDrives: true, keepRevisionForever })}`, {
          method: "PATCH",
          body,
        });
      },
    }),
    defineCapability({
      id: "drive.copy",
      title: "Copy a file",
      description: "Make a copy of a Drive file, optionally with a new name and in another folder.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        name: z.string().optional(),
        parentFolderId: z.string().optional(),
        description: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/copy${query({ fields: FILE_FIELDS, supportsAllDrives: true })}`, {
          body: {
            ...(input.name ? { name: input.name } : {}),
            ...(input.parentFolderId ? { parents: [input.parentFolderId] } : {}),
            ...(input.description ? { description: input.description } : {}),
          },
        }),
    }),
    defineCapability({
      id: "drive.trash",
      title: "Move a file to trash",
      description: "Move a Drive file to the trash (reversible with drive.untrash).",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}${query({ fields: FILE_FIELDS, supportsAllDrives: true })}`, {
          method: "PATCH",
          body: { trashed: true },
        }),
    }),
    defineCapability({
      id: "drive.untrash",
      title: "Restore a file from trash",
      description: "Restore a Drive file from the trash.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}${query({ fields: FILE_FIELDS, supportsAllDrives: true })}`, {
          method: "PATCH",
          body: { trashed: false },
        }),
    }),
    defineCapability({
      id: "drive.delete",
      title: "Permanently delete a file",
      description:
        "Permanently delete a Drive file or folder, bypassing the trash. This cannot be undone; prefer drive.trash.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}${query({ supportsAllDrives: true })}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "drive.empty_trash",
      title: "Empty the trash",
      description:
        "Permanently delete every file in the trash. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({}),
      run: (ctx) => ctx.api(`${FILES}/trash`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "drive.get_about",
      title: "Get Drive account info",
      description: "Get the signed-in user, storage quota and supported import/export formats.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({}),
      run: (ctx) =>
        ctx.api(
          "https://www.googleapis.com/drive/v3/about?fields=user,storageQuota,maxImportSizes,maxUploadSize,importFormats,exportFormats",
        ),
    }),
    defineCapability({
      id: "drive.list_permissions",
      title: "List permissions",
      description: "List who has access to a Drive file or shared drive item, and their roles.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(100),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/permissions${query({
            supportsAllDrives: true,
            pageSize: input.pageSize,
            pageToken: input.pageToken,
            fields: "*",
          })}`,
        ),
    }),
    defineCapability({
      id: "drive.get_permission",
      title: "Get a permission",
      description: "Get one permission on a Drive file by its permission id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({ fileId: z.string().min(1), permissionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/permissions/${input.permissionId}${query({ supportsAllDrives: true, fields: "*" })}`,
        ),
    }),
    defineCapability({
      id: "drive.create_permission",
      title: "Share a file",
      description:
        "Grant access to a Drive file: a user, group, domain or anyone, with a role (owner, organizer, fileOrganizer, writer, commenter, reader). Can notify by email.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        role: z.enum(["owner", "organizer", "fileOrganizer", "writer", "commenter", "reader"]),
        type: z.enum(["user", "group", "domain", "anyone"]),
        emailAddress: z.string().email().optional(),
        domain: z.string().optional(),
        allowFileDiscovery: z.boolean().optional(),
        expirationTime: z.string().optional().describe("RFC3339 expiry for the grant"),
        sendNotificationEmail: z.boolean().default(true),
        emailMessage: z.string().optional(),
        transferOwnership: z.boolean().default(false),
      }),
      run: (ctx, input) => {
        const { fileId, sendNotificationEmail, emailMessage, transferOwnership, ...grant } = input;
        return ctx.api(
          `${FILES}/${fileId}/permissions${query({
            supportsAllDrives: true,
            sendNotificationEmail,
            emailMessage,
            transferOwnership,
            fields: "*",
          })}`,
          { body: Object.fromEntries(Object.entries(grant).filter(([, v]) => v !== undefined)) },
        );
      },
    }),
    defineCapability({
      id: "drive.update_permission",
      title: "Change a permission",
      description: "Change the role or expiry of an existing Drive permission.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        permissionId: z.string().min(1),
        role: z.enum(["owner", "organizer", "fileOrganizer", "writer", "commenter", "reader"]).optional(),
        expirationTime: z.string().optional().describe("RFC3339 expiry; set removeExpiration to clear it"),
        removeExpiration: z.boolean().default(false),
        transferOwnership: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/permissions/${input.permissionId}${query({
            supportsAllDrives: true,
            removeExpiration: input.removeExpiration,
            transferOwnership: input.transferOwnership,
            fields: "*",
          })}`,
          {
            method: "PATCH",
            body: {
              ...(input.role ? { role: input.role } : {}),
              ...(input.expirationTime ? { expirationTime: input.expirationTime } : {}),
            },
          },
        ),
    }),
    defineCapability({
      id: "drive.delete_permission",
      title: "Remove access",
      description: "Remove one permission from a Drive file, revoking that access.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1), permissionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/permissions/${input.permissionId}${query({ supportsAllDrives: true })}`,
          { method: "DELETE" },
        ),
    }),
    defineCapability({
      id: "drive.list_shared_drives",
      title: "List shared drives",
      description: "List the shared drives the account is a member of, with paging.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        query: z.string().optional().describe("Name search, e.g. \"name contains 'Team'\""),
        pageSize: z.number().int().min(1).max(100).default(50),
        pageToken: z.string().optional(),
        useDomainAdminAccess: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(
          `https://www.googleapis.com/drive/v3/drives${query({
            q: input.query,
            pageSize: input.pageSize,
            pageToken: input.pageToken,
            useDomainAdminAccess: input.useDomainAdminAccess,
          })}`,
        ),
    }),
    defineCapability({
      id: "drive.get_shared_drive",
      title: "Get a shared drive",
      description: "Get one shared drive's metadata, capabilities and restrictions.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({ driveId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`https://www.googleapis.com/drive/v3/drives/${input.driveId}`),
    }),
    defineCapability({
      id: "drive.create_shared_drive",
      title: "Create a shared drive",
      description: "Create a new shared drive with the given name.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ name: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `https://www.googleapis.com/drive/v3/drives${query({ requestId: `nexus-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}` })}`,
          { body: { name: input.name } },
        ),
    }),
    defineCapability({
      id: "drive.update_shared_drive",
      title: "Update a shared drive",
      description: "Rename a shared drive or change its restrictions.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        driveId: z.string().min(1),
        name: z.string().min(1).optional(),
        restrictions: z.record(z.string(), z.unknown()).optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`https://www.googleapis.com/drive/v3/drives/${input.driveId}`, {
          method: "PATCH",
          body: {
            ...(input.name ? { name: input.name } : {}),
            ...(input.restrictions ? { restrictions: input.restrictions } : {}),
          },
        }),
    }),
    defineCapability({
      id: "drive.delete_shared_drive",
      title: "Delete a shared drive",
      description: "Delete an empty shared drive. The drive must contain no files.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ driveId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`https://www.googleapis.com/drive/v3/drives/${input.driveId}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "drive.list_revisions",
      title: "List file revisions",
      description: "List the saved revisions (version history) of a Drive file, with paging.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        pageSize: z.number().int().min(1).max(1000).default(200),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/revisions${query({
            pageSize: input.pageSize,
            pageToken: input.pageToken,
            fields: "*",
          })}`,
        ),
    }),
    defineCapability({
      id: "drive.get_revision",
      title: "Get a file revision",
      description: "Get metadata for one revision of a Drive file.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({ fileId: z.string().min(1), revisionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/revisions/${input.revisionId}${query({ fields: "*" })}`),
    }),
    defineCapability({
      id: "drive.update_revision",
      title: "Update a file revision",
      description: "Keep a revision forever or change its publish settings.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        revisionId: z.string().min(1),
        keepForever: z.boolean().optional(),
        published: z.boolean().optional(),
        publishAuto: z.boolean().optional(),
        publishedOutsideDomain: z.boolean().optional(),
      }),
      run: (ctx, input) => {
        const { fileId, revisionId, ...fields } = input;
        return ctx.api(`${FILES}/${fileId}/revisions/${revisionId}${query({ fields: "*" })}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "drive.delete_revision",
      title: "Delete a file revision",
      description:
        "Delete an old revision of a Drive file. The current revision cannot be deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1), revisionId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/revisions/${input.revisionId}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "drive.export",
      title: "Export a Google file",
      description:
        "Export a Google Doc, Sheet, Slide or Drawing to any format Drive supports (e.g. application/pdf, text/csv, image/png, application/vnd.openxmlformats-officedocument.wordprocessingml.document). Text formats are returned as text; other formats as base64. Drive limits exports to 10 MB.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        mimeType: z.string().min(1),
        maxCharacters: z.number().int().min(500).max(200_000).default(50_000),
      }),
      run: async (ctx, input) => {
        const response = await ctx.raw(
          `${FILES}/${input.fileId}/export${query({ mimeType: input.mimeType })}`,
        );
        if (!response.ok) throw new Error(`Drive export failed: ${response.status}`);
        return encodeResponse(response, input.mimeType, input.maxCharacters);
      },
    }),
    defineCapability({
      id: "drive.download",
      title: "Download file content",
      description:
        "Download the content of a binary or non-Google Drive file (PDF, image, video, uploaded file). Text types are returned as text; other types as base64. Google Docs/Sheets/Slides must use drive.export.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        maxCharacters: z.number().int().min(500).max(200_000).default(50_000),
      }),
      run: async (ctx, input) => {
        const meta = await ctx.api<{ mimeType: string; size?: string }>(
          `${FILES}/${input.fileId}${query({ fields: "mimeType,size", supportsAllDrives: true })}`,
        );
        if (meta.mimeType.startsWith("application/vnd.google-apps.")) {
          throw new Error(`Google file type ${meta.mimeType} cannot be downloaded; use drive.export`);
        }
        const response = await ctx.raw(`${FILES}/${input.fileId}${query({ alt: "media", supportsAllDrives: true })}`);
        if (!response.ok) throw new Error(`Drive download failed: ${response.status}`);
        return encodeResponse(response, meta.mimeType, input.maxCharacters);
      },
    }),
    defineCapability({
      id: "drive.list_comments",
      title: "List comments",
      description: "List the comments on a Drive file, including resolved ones when asked.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      input: z.object({
        fileId: z.string().min(1),
        includeDeleted: z.boolean().default(false),
        pageSize: z.number().int().min(1).max(100).default(100),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${FILES}/${input.fileId}/comments${query({
            includeDeleted: input.includeDeleted,
            pageSize: input.pageSize,
            pageToken: input.pageToken,
            fields: "*",
          })}`,
        ),
    }),
    defineCapability({
      id: "drive.create_comment",
      title: "Comment on a file",
      description: "Add a comment to a Drive file.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1), content: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/comments${query({ fields: "*" })}`, {
          body: { content: input.content },
        }),
    }),
    defineCapability({
      id: "drive.update_comment",
      title: "Edit a comment",
      description: "Change the text of an existing Drive file comment.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({
        fileId: z.string().min(1),
        commentId: z.string().min(1),
        content: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/comments/${input.commentId}${query({ fields: "*" })}`, {
          method: "PATCH",
          body: { content: input.content },
        }),
    }),
    defineCapability({
      id: "drive.delete_comment",
      title: "Delete a comment",
      description: "Delete a comment on a Drive file.",
      implementation: "google-rest-api",
      scopes: [SCOPES.drive],
      mutating: true,
      input: z.object({ fileId: z.string().min(1), commentId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${FILES}/${input.fileId}/comments/${input.commentId}`, { method: "DELETE" }),
    }),
  ],
});

export default driveAdapter;