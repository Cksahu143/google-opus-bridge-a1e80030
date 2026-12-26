import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://tasks.googleapis.com/tasks/v1";

/** Builds a query string, skipping undefined values. */
function query(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, value);
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

/** Tasks API v1 — https://developers.google.com/workspace/tasks/reference/rest */
export const tasksAdapter = defineAdapter({
  service: "tasks",
  label: "Google Tasks",
  description: "Read and manage task lists and tasks with the official Tasks API.",
  status: "supported",
  statusNote: "Official Tasks API v1.",
  docsUrl: "https://developers.google.com/workspace/tasks/reference/rest",
  healthCheck: async (ctx) => {
    await ctx.api(`${BASE}/users/@me/lists?maxResults=1`);
    return { ok: true, detail: "Task lists reachable" };
  },
  capabilities: [
    defineCapability({
      id: "tasks.list_lists",
      title: "List task lists",
      description: "List the account's task lists.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/users/@me/lists`),
    }),
    defineCapability({
      id: "tasks.create_tasklist",
      title: "Create a task list",
      description: "Create a new, named task list (as opposed to using the existing default list).",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ title: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/users/@me/lists`, {
          body: { title: input.title },
        }),
    }),
    defineCapability({
      id: "tasks.list_tasks",
      title: "List tasks",
      description: "List tasks in a task list (use '@default' for the default list).",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      input: z.object({
        taskListId: z.string().default("@default"),
        showCompleted: z.boolean().default(false),
        maxResults: z.number().int().min(1).max(100).default(50),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks?showCompleted=${input.showCompleted}&maxResults=${input.maxResults}`,
        ),
    }),
    defineCapability({
      id: "tasks.create_task",
      title: "Create a task",
      description: "Create a task with an optional note and RFC3339 due date.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({
        taskListId: z.string().default("@default"),
        title: z.string().min(1),
        notes: z.string().optional(),
        due: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks`, {
          body: {
            title: input.title,
            ...(input.notes ? { notes: input.notes } : {}),
            ...(input.due ? { due: input.due } : {}),
          },
        }),
    }),
    defineCapability({
      id: "tasks.complete_task",
      title: "Complete a task",
      description: "Mark a task as completed.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ taskListId: z.string().default("@default"), taskId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks/${input.taskId}`, {
          method: "PATCH",
          body: { status: "completed" },
        }),
    }),
    defineCapability({
      id: "tasks.get_tasklist",
      title: "Get a task list",
      description: "Get one task list's id, title and last update time.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      input: z.object({ taskListId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/users/@me/lists/${encodeURIComponent(input.taskListId)}`),
    }),
    defineCapability({
      id: "tasks.update_tasklist",
      title: "Rename a task list",
      description: "Change the title of an existing task list.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ taskListId: z.string().min(1), title: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/users/@me/lists/${encodeURIComponent(input.taskListId)}`, {
          method: "PATCH",
          body: { title: input.title },
        }),
    }),
    defineCapability({
      id: "tasks.delete_tasklist",
      title: "Delete a task list",
      description: "Delete a task list and all tasks in it. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ taskListId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/users/@me/lists/${encodeURIComponent(input.taskListId)}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "tasks.get_task",
      title: "Get a task",
      description: "Get one task with its status, notes, due date, parent and links.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      input: z.object({ taskListId: z.string().default("@default"), taskId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks/${input.taskId}`),
    }),
    defineCapability({
      id: "tasks.insert_task",
      title: "Create a task (full options)",
      description:
        "Create a task with full options: status, completion, parent task and position among siblings (previous task). Use tasks.create_task for simple tasks.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({
        taskListId: z.string().default("@default"),
        title: z.string().min(1),
        notes: z.string().optional(),
        due: z.string().optional().describe("RFC3339 due date"),
        status: z.enum(["needsAction", "completed"]).optional(),
        parent: z.string().optional().describe("Id of the parent task, to create a subtask"),
        previous: z.string().optional().describe("Id of the sibling to insert after"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks${query({
            parent: input.parent,
            previous: input.previous,
          })}`,
          {
            body: {
              title: input.title,
              ...(input.notes ? { notes: input.notes } : {}),
              ...(input.due ? { due: input.due } : {}),
              ...(input.status ? { status: input.status } : {}),
            },
          },
        ),
    }),
    defineCapability({
      id: "tasks.update_task",
      title: "Update a task",
      description:
        "Change a task's title, notes, due date, status (needsAction or completed) or hidden flag. Only the given fields change; set status to needsAction to reopen a completed task.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({
        taskListId: z.string().default("@default"),
        taskId: z.string().min(1),
        title: z.string().min(1).optional(),
        notes: z.string().optional(),
        due: z.string().optional(),
        status: z.enum(["needsAction", "completed"]).optional(),
        hidden: z.boolean().optional(),
      }),
      run: (ctx, input) => {
        const { taskListId, taskId, ...fields } = input;
        return ctx.api(`${BASE}/lists/${encodeURIComponent(taskListId)}/tasks/${taskId}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "tasks.delete_task",
      title: "Delete a task",
      description: "Delete a task from a task list. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ taskListId: z.string().default("@default"), taskId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks/${input.taskId}`, {
          method: "DELETE",
        }),
    }),
    defineCapability({
      id: "tasks.move_task",
      title: "Move a task",
      description:
        "Reposition a task within its list, under a new parent or after a sibling, or move it to another task list.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({
        taskListId: z.string().default("@default"),
        taskId: z.string().min(1),
        parent: z.string().optional(),
        previous: z.string().optional(),
        destinationTaskListId: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/lists/${encodeURIComponent(input.taskListId)}/tasks/${input.taskId}/move${query({
            parent: input.parent,
            previous: input.previous,
            destinationTasklist: input.destinationTaskListId,
          })}`,
          { method: "POST", body: {} },
        ),
    }),
    defineCapability({
      id: "tasks.clear_completed",
      title: "Clear completed tasks",
      description:
        "Hide all completed tasks in a task list. They remain retrievable with showHidden; they are not deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.tasks],
      mutating: true,
      input: z.object({ taskListId: z.string().default("@default") }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/lists/${encodeURIComponent(input.taskListId)}/clear`, { method: "POST", body: {} }),
    }),
  ],
});

export default tasksAdapter;
