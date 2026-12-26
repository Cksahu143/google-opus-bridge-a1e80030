import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://script.googleapis.com/v1/projects";

/**
 * Apps Script API — https://developers.google.com/apps-script/api/reference/rest
 * This is the escape hatch for Google surfaces that have no REST API but do
 * have Apps Script services (for example Google Keep via the Keep Apps Script
 * advanced service in Workspace domains).
 */
export const appsScriptAdapter = defineAdapter({
  service: "appsscript",
  label: "Google Apps Script",
  description: "Manage Apps Script projects — the escape hatch for APIs Google only exposes there.",
  status: "partial",
  statusNote:
    "Project create/read/update and deployment management work with the Apps Script API. Executing a function (scripts.run) requires the script to be deployed as an API executable in a Cloud project that shares the OAuth client; otherwise the call fails with a Google error.",
  docsUrl: "https://developers.google.com/apps-script/api/reference/rest",
  capabilities: [
    defineCapability({
      id: "appsscript.create_project",
      title: "Create a script project",
      description: "Create a standalone Apps Script project.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({ title: z.string().min(1), parentId: z.string().optional() }),
      run: (ctx, input) =>
        ctx.api(BASE, {
          body: { title: input.title, ...(input.parentId ? { parentId: input.parentId } : {}) },
        }),
    }),
    defineCapability({
      id: "appsscript.get_content",
      title: "Read script content",
      description: "Read the files of an Apps Script project.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({ scriptId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${input.scriptId}/content`),
    }),
    defineCapability({
      id: "appsscript.update_content",
      title: "Write script content",
      description:
        "Replace the files of an Apps Script project. Provide files as {name, type: SERVER_JS|HTML|JSON, source}.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({
        scriptId: z.string().min(1),
        files: z
          .array(
            z.object({
              name: z.string().min(1),
              type: z.enum(["SERVER_JS", "HTML", "JSON"]),
              source: z.string(),
            }),
          )
          .min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.scriptId}/content`, {
          method: "PUT",
          body: { files: input.files },
        }),
    }),
    defineCapability({
      id: "appsscript.run",
      title: "Execute a script function",
      description:
        "Run a function of a script deployed as an API executable and return its result. The script must share this connector's Cloud project.",
      implementation: "google-apps-script",
      scopes: [SCOPES.scriptApp],
      mutating: true,
      input: z.object({
        scriptId: z.string().min(1),
        functionName: z.string().min(1),
        parameters: z.array(z.unknown()).optional(),
        devMode: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(`https://script.googleapis.com/v1/scripts/${encodeURIComponent(input.scriptId)}:run`, {
          body: {
            function: input.functionName,
            devMode: input.devMode,
            ...(input.parameters === undefined ? {} : { parameters: input.parameters }),
          },
        }),
    }),
    defineCapability({
      id: "appsscript.get_project",
      title: "Get script project metadata",
      description: "Read an Apps Script project's title, parent and timestamps (not its files).",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({ scriptId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${encodeURIComponent(input.scriptId)}`),
    }),
    defineCapability({
      id: "appsscript.update_project",
      title: "Rename a script project",
      description: "Change an Apps Script project's title.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({ scriptId: z.string().min(1), title: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${encodeURIComponent(input.scriptId)}?updateMask=title`, {
          method: "PATCH",
          body: { title: input.title },
        }),
    }),
    defineCapability({
      id: "appsscript.list_versions",
      title: "List script versions",
      description: "List the immutable saved versions of an Apps Script project.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({
        scriptId: z.string().min(1),
        pageSize: z.number().int().min(1).max(50).default(50),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${encodeURIComponent(input.scriptId)}/versions?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "appsscript.create_version",
      title: "Save a script version",
      description: "Freeze the project's current files as a new numbered version.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({ scriptId: z.string().min(1), description: z.string().optional() }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${encodeURIComponent(input.scriptId)}/versions`, {
          body: { ...(input.description ? { description: input.description } : {}) },
        }),
    }),
    defineCapability({
      id: "appsscript.get_version",
      title: "Get a script version",
      description: "Read one saved version's metadata by version number.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({ scriptId: z.string().min(1), versionNumber: z.number().int().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${encodeURIComponent(input.scriptId)}/versions/${input.versionNumber}`),
    }),
    defineCapability({
      id: "appsscript.list_deployments",
      title: "List deployments",
      description: "List the deployments (web apps, add-ons, API executables) of a project.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({
        scriptId: z.string().min(1),
        pageSize: z.number().int().min(1).max(50).default(50),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${encodeURIComponent(input.scriptId)}/deployments?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "appsscript.get_deployment",
      title: "Get a deployment",
      description: "Read one deployment of a project by deployment id.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      input: z.object({ scriptId: z.string().min(1), deploymentId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${encodeURIComponent(input.scriptId)}/deployments/${encodeURIComponent(input.deploymentId)}`,
        ),
    }),
    defineCapability({
      id: "appsscript.create_deployment",
      title: "Create a deployment",
      description: "Create a deployment pinned to a saved version number.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({
        scriptId: z.string().min(1),
        versionNumber: z.number().int().min(1),
        description: z.string().optional(),
        manifestFileName: z.string().default("appsscript"),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${encodeURIComponent(input.scriptId)}/deployments`, {
          body: {
            versionNumber: input.versionNumber,
            manifestFileName: input.manifestFileName,
            ...(input.description ? { description: input.description } : {}),
          },
        }),
    }),
    defineCapability({
      id: "appsscript.update_deployment",
      title: "Update a deployment",
      description:
        "Point an existing deployment at another saved version or change its description.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({
        scriptId: z.string().min(1),
        deploymentId: z.string().min(1),
        versionNumber: z.number().int().min(1),
        description: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${encodeURIComponent(input.scriptId)}/deployments/${encodeURIComponent(input.deploymentId)}`,
          {
            method: "PUT",
            body: {
              deploymentConfig: {
                versionNumber: input.versionNumber,
                ...(input.description === undefined ? {} : { description: input.description }),
              },
            },
          },
        ),
    }),
    defineCapability({
      id: "appsscript.delete_deployment",
      title: "Delete a deployment",
      description: "Delete one deployment of a project. The script's versions and files are kept.",
      implementation: "google-apps-script",
      scopes: [SCOPES.script],
      mutating: true,
      input: z.object({ scriptId: z.string().min(1), deploymentId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${encodeURIComponent(input.scriptId)}/deployments/${encodeURIComponent(input.deploymentId)}`,
          { method: "DELETE" },
        ),
    }),
  ],
});

export default appsScriptAdapter;
