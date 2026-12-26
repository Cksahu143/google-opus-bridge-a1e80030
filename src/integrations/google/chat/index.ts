import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://chat.googleapis.com/v1";

function spaceName(space: string): string {
  return space.startsWith("spaces/") ? space : `spaces/${space}`;
}

/** Accepts `spaces/{s}/messages/{m}` or the bare `{s}/messages/{m}` form. */
function messageName(message: string): string {
  return message.startsWith("spaces/") ? message : `spaces/${message}`;
}

/** Google Chat API — https://developers.google.com/workspace/chat/api/reference/rest */
export const chatAdapter = defineAdapter({
  service: "chat",
  label: "Google Chat",
  description: "List spaces, read and post messages with the official Chat API (user auth).",
  status: "partial",
  statusNote:
    "Chat API works with user credentials for spaces the user is a member of. Some admin and app-only features require a Chat app or Workspace admin, which is out of scope for a user-authorised connector.",
  docsUrl: "https://developers.google.com/workspace/chat/api/reference/rest",
  capabilities: [
    defineCapability({
      id: "chat.list_spaces",
      title: "List Chat spaces",
      description: "List Chat spaces and DMs the user belongs to.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatSpaces],
      input: z.object({ maxResults: z.number().int().min(1).max(100).default(50) }),
      run: (ctx, input) => ctx.api(`${BASE}/spaces?pageSize=${input.maxResults}`),
    }),
    defineCapability({
      id: "chat.list_messages",
      title: "List messages in a space",
      description: "Read recent messages from a Chat space (spaces/{id}).",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMessages],
      input: z.object({
        space: z.string().min(1),
        maxResults: z.number().int().min(1).max(100).default(25),
      }),
      run: (ctx, input) => {
        const name = input.space.startsWith("spaces/") ? input.space : `spaces/${input.space}`;
        return ctx.api(`${BASE}/${name}/messages?pageSize=${input.maxResults}`);
      },
    }),
    defineCapability({
      id: "chat.send_message",
      title: "Post a message",
      description: "Post a text message into a Chat space the user is a member of.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMessages],
      mutating: true,
      input: z.object({ space: z.string().min(1), text: z.string().min(1) }),
      run: (ctx, input) => {
        const name = input.space.startsWith("spaces/") ? input.space : `spaces/${input.space}`;
        return ctx.api(`${BASE}/${name}/messages`, { body: { text: input.text } });
      },
    }),
    defineCapability({
      id: "chat.create_space",
      title: "Create a Chat space",
      description: "Create a named Chat space (SPACE type) for the connected user.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatSpacesWrite],
      mutating: true,
      input: z.object({
        displayName: z.string().min(1).max(128),
        externalUserAllowed: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/spaces`, {
          body: {
            spaceType: "SPACE",
            displayName: input.displayName,
            ...(input.externalUserAllowed === undefined
              ? {}
              : { externalUserAllowed: input.externalUserAllowed }),
          },
        }),
    }),
    defineCapability({
      id: "chat.list_memberships",
      title: "List space members",
      description: "List the memberships of a Chat space (spaces/{id}).",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMembershipsReadonly],
      input: z.object({
        space: z.string().min(1),
        maxResults: z.number().int().min(1).max(100).default(50),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${spaceName(input.space)}/members?pageSize=${input.maxResults}`),
    }),
    defineCapability({
      id: "chat.create_membership",
      title: "Add a member to a space",
      description: "Add a human user (users/{id} or email) to a Chat space.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMemberships],
      mutating: true,
      input: z.object({ space: z.string().min(1), user: z.string().min(1) }),
      run: (ctx, input) => {
        const user = input.user.startsWith("users/") ? input.user : `users/${input.user}`;
        return ctx.api(`${BASE}/${spaceName(input.space)}/members`, {
          body: { member: { name: user, type: "HUMAN" } },
        });
      },
    }),
    defineCapability({
      id: "chat.delete_membership",
      title: "Remove a member from a space",
      description: "Delete one membership (spaces/{id}/members/{id}) from a Chat space.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMemberships],
      mutating: true,
      input: z.object({ membership: z.string().min(1) }),
      run: (ctx, input) => {
        const name = input.membership.startsWith("spaces/")
          ? input.membership
          : `spaces/${input.membership}`;
        return ctx.api(`${BASE}/${name}`, { method: "DELETE" });
      },
    }),
    defineCapability({
      id: "chat.get_space",
      title: "Get a Chat space",
      description: "Read one Chat space or DM by id (spaces/{id}).",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatSpaces],
      input: z.object({ space: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${spaceName(input.space)}`),
    }),
    defineCapability({
      id: "chat.get_message",
      title: "Get a Chat message",
      description: "Read one message by its full resource name (spaces/{id}/messages/{id}).",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMessages],
      input: z.object({ message: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${messageName(input.message)}`),
    }),
    defineCapability({
      id: "chat.update_message",
      title: "Edit a Chat message",
      description: "Change the text of a message the connected account posted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMessages],
      mutating: true,
      input: z.object({ message: z.string().min(1), text: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${messageName(input.message)}?updateMask=text`, {
          method: "PATCH",
          body: { text: input.text },
        }),
    }),
    defineCapability({
      id: "chat.delete_message",
      title: "Delete a Chat message",
      description: "Delete a message the connected account posted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.chatMessages],
      mutating: true,
      input: z.object({ message: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${messageName(input.message)}`, { method: "DELETE" }),
    }),
  ],
});

export default chatAdapter;
