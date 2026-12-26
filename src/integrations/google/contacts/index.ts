import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://people.googleapis.com/v1";
const PERSON_FIELDS = "names,emailAddresses,phoneNumbers,organizations";

/** People API v1 — https://developers.google.com/people/api/rest */
export const contactsAdapter = defineAdapter({
  service: "contacts",
  label: "Google Contacts",
  description: "List, search and create contacts with the official People API.",
  status: "supported",
  statusNote: "Official People API v1 (connections list, warm search, create contact).",
  docsUrl: "https://developers.google.com/people/api/rest",
  capabilities: [
    defineCapability({
      id: "contacts.list",
      title: "List contacts",
      description: "List the account's contacts.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(200).default(50) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/people/me/connections?pageSize=${input.maxResults}&personFields=${PERSON_FIELDS}`,
        ),
    }),
    defineCapability({
      id: "contacts.search",
      title: "Search contacts",
      description: "Search contacts by name, email or phone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({ query: z.string().min(1) }),
      run: async (ctx, input) => {
        // The People API requires a warm-up request with an empty query.
        await ctx.api(`${BASE}/people:searchContacts?query=&readMask=names`).catch(() => undefined);
        return ctx.api(
          `${BASE}/people:searchContacts?query=${encodeURIComponent(input.query)}&readMask=${PERSON_FIELDS}`,
        );
      },
    }),
    defineCapability({
      id: "contacts.create",
      title: "Create a contact",
      description: "Create a contact with a name and optional email and phone number.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({
        givenName: z.string().min(1),
        familyName: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/people:createContact`, {
          body: {
            names: [
              {
                givenName: input.givenName,
                ...(input.familyName ? { familyName: input.familyName } : {}),
              },
            ],
            ...(input.email ? { emailAddresses: [{ value: input.email }] } : {}),
            ...(input.phone ? { phoneNumbers: [{ value: input.phone }] } : {}),
          },
        }),
    }),
    defineCapability({
      id: "contacts.list_other",
      title: "List other contacts",
      description: "List 'Other contacts' (people you interacted with but did not save).",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsOtherReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(1000).default(50) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/otherContacts?pageSize=${input.maxResults}&readMask=${PERSON_FIELDS}`,
        ),
    }),
    defineCapability({
      id: "contacts.list_directory",
      title: "List directory people",
      description:
        "List people in the signed-in Google Workspace domain directory (requires a Workspace account).",
      implementation: "google-rest-api",
      scopes: [SCOPES.directoryReadonly],
      input: z.object({ maxResults: z.number().int().min(1).max(200).default(50) }),
      run: (ctx, input) => {
        const params = new URLSearchParams({
          readMask: PERSON_FIELDS,
          pageSize: String(input.maxResults),
        });
        params.append("sources", "DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE");
        params.append("sources", "DIRECTORY_SOURCE_TYPE_DOMAIN_CONTACT");
        return ctx.api(`${BASE}/people:listDirectoryPeople?${params.toString()}`);
      },
    }),
    defineCapability({
      id: "contacts.get",
      title: "Get a contact",
      description: "Read one contact by resource name (people/{id}).",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({ resourceName: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${personName(input.resourceName)}?personFields=${PERSON_FIELDS}`),
    }),
    defineCapability({
      id: "contacts.batch_get",
      title: "Get several contacts",
      description: "Read up to 50 contacts by resource name in one call.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({ resourceNames: z.array(z.string().min(1)).min(1).max(50) }),
      run: (ctx, input) => {
        const params = new URLSearchParams({ personFields: PERSON_FIELDS });
        for (const name of input.resourceNames) params.append("resourceNames", personName(name));
        return ctx.api(`${BASE}/people:batchGet?${params.toString()}`);
      },
    }),
    defineCapability({
      id: "contacts.update",
      title: "Update a contact",
      description:
        "Change a contact's name, email or phone. Fields you omit are left unchanged; a provided list replaces that field.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({
        resourceName: z.string().min(1),
        givenName: z.string().min(1).optional(),
        familyName: z.string().optional(),
        emails: z.array(z.string().email()).optional(),
        phones: z.array(z.string().min(1)).optional(),
      }),
      run: async (ctx, input) => {
        const name = personName(input.resourceName);
        // updateContact needs the current etag, so read the person first.
        const current = await ctx.api<{ etag: string; names?: Record<string, unknown>[] }>(
          `${BASE}/${name}?personFields=names`,
        );
        const updateFields: string[] = [];
        const body: Record<string, unknown> = { etag: current.etag };
        if (input.givenName !== undefined || input.familyName !== undefined) {
          const existing = current.names?.[0] ?? {};
          body["names"] = [
            {
              ...existing,
              ...(input.givenName === undefined ? {} : { givenName: input.givenName }),
              ...(input.familyName === undefined ? {} : { familyName: input.familyName }),
            },
          ];
          updateFields.push("names");
        }
        if (input.emails !== undefined) {
          body["emailAddresses"] = input.emails.map((value) => ({ value }));
          updateFields.push("emailAddresses");
        }
        if (input.phones !== undefined) {
          body["phoneNumbers"] = input.phones.map((value) => ({ value }));
          updateFields.push("phoneNumbers");
        }
        if (updateFields.length === 0) throw new Error("Provide at least one field to update.");
        return ctx.api(
          `${BASE}/${name}:updateContact?updatePersonFields=${updateFields.join(",")}`,
          {
            method: "PATCH",
            body,
          },
        );
      },
    }),
    defineCapability({
      id: "contacts.delete",
      title: "Delete a contact",
      description:
        "Delete a contact by resource name (people/{id}). Only contacts you created or own can be deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({ resourceName: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${personName(input.resourceName)}:deleteContact`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "contacts.list_groups",
      title: "List contact groups",
      description: "List the account's contact groups (labels) with member counts.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({ pageSize: z.number().int().min(1).max(1000).default(100) }),
      run: (ctx, input) => ctx.api(`${BASE}/contactGroups?pageSize=${input.pageSize}`),
    }),
    defineCapability({
      id: "contacts.get_group",
      title: "Get a contact group",
      description: "Read one contact group and its member resource names.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contactsReadonly],
      input: z.object({
        resourceName: z.string().min(1),
        maxMembers: z.number().int().min(1).max(1000).default(100),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${groupName(input.resourceName)}?maxMembers=${input.maxMembers}`),
    }),
    defineCapability({
      id: "contacts.create_group",
      title: "Create a contact group",
      description: "Create a contact group (label) by name.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({ name: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/contactGroups`, { body: { contactGroup: { name: input.name } } }),
    }),
    defineCapability({
      id: "contacts.modify_group_members",
      title: "Add or remove contacts in a group",
      description: "Add and/or remove contacts (people/{id} names) from a contact group.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({
        resourceName: z.string().min(1),
        add: z.array(z.string().min(1)).default([]),
        remove: z.array(z.string().min(1)).default([]),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${groupName(input.resourceName)}/members:modify`, {
          body: {
            resourceNamesToAdd: input.add.map(personName),
            resourceNamesToRemove: input.remove.map(personName),
          },
        }),
    }),
    defineCapability({
      id: "contacts.delete_group",
      title: "Delete a contact group",
      description: "Delete a contact group. The contacts in it are kept.",
      implementation: "google-rest-api",
      scopes: [SCOPES.contacts],
      mutating: true,
      input: z.object({ resourceName: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${groupName(input.resourceName)}?deleteContacts=false`, {
          method: "DELETE",
        }),
    }),
  ],
});

/** Accepts `people/{id}` or the bare id. */
function personName(value: string): string {
  return value.startsWith("people/") ? value : `people/${value}`;
}

/** Accepts `contactGroups/{id}` or the bare id. */
function groupName(value: string): string {
  return value.startsWith("contactGroups/") ? value : `contactGroups/${value}`;
}

export default contactsAdapter;
