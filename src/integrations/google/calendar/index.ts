import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://www.googleapis.com/calendar/v3";

/** Builds a query string, skipping undefined values. */
function query(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

/** Calendar API v3 — https://developers.google.com/workspace/calendar/api/v3/reference */
export const calendarAdapter = defineAdapter({
  service: "calendar",
  label: "Google Calendar",
  description: "List, create, update and delete calendar events with the official Calendar API.",
  status: "supported",
  statusNote: "Official Calendar API v3, including Meet link creation on new events.",
  docsUrl: "https://developers.google.com/workspace/calendar/api/v3/reference",
  healthCheck: async (ctx) => {
    await ctx.api(`${BASE}/users/me/calendarList?maxResults=1`);
    return { ok: true, detail: "Calendar list reachable" };
  },
  capabilities: [
    defineCapability({
      id: "calendar.list_calendars",
      title: "List calendars",
      description: "List the calendars the account can access.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/users/me/calendarList`),
    }),
    defineCapability({
      id: "calendar.list_events",
      title: "List events",
      description:
        "List events in a time window (RFC3339 timestamps). Defaults to the next 7 days of the primary calendar.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({
        calendarId: z.string().default("primary"),
        timeMin: z.string().optional(),
        timeMax: z.string().optional(),
        query: z.string().optional(),
        maxResults: z.number().int().min(1).max(100).default(25),
      }),
      run: async (ctx, input) => {
        const params = new URLSearchParams({
          singleEvents: "true",
          orderBy: "startTime",
          maxResults: String(input.maxResults),
          timeMin: input.timeMin ?? new Date().toISOString(),
          timeMax:
            input.timeMax ?? new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
        });
        if (input.query) params.set("q", input.query);
        const res = await ctx.api<{ items?: unknown[] }>(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events?${params.toString()}`,
        );
        return { events: res.items ?? [] };
      },
    }),
    defineCapability({
      id: "calendar.create_event",
      title: "Create an event",
      description:
        "Create a calendar event. Set addMeetLink to attach a Google Meet conference to the event.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        summary: z.string().min(1),
        description: z.string().optional(),
        location: z.string().optional(),
        start: z.string().describe("RFC3339 start, e.g. 2026-09-01T10:00:00Z"),
        end: z.string().describe("RFC3339 end"),
        timeZone: z.string().optional(),
        attendees: z.array(z.string().email()).default([]),
        addMeetLink: z.boolean().default(false),
      }),
      run: async (ctx, input) => {
        const params = new URLSearchParams({ conferenceDataVersion: input.addMeetLink ? "1" : "0" });
        return ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events?${params.toString()}`,
          {
            body: {
              summary: input.summary,
              ...(input.description ? { description: input.description } : {}),
              ...(input.location ? { location: input.location } : {}),
              start: { dateTime: input.start, ...(input.timeZone ? { timeZone: input.timeZone } : {}) },
              end: { dateTime: input.end, ...(input.timeZone ? { timeZone: input.timeZone } : {}) },
              attendees: input.attendees.map((email) => ({ email })),
              ...(input.addMeetLink
                ? {
                    conferenceData: {
                      createRequest: {
                        requestId: `nexus-${Date.now().toString(36)}`,
                        conferenceSolutionKey: { type: "hangoutsMeet" },
                      },
                    },
                  }
                : {}),
            },
          },
        );
      },
    }),
    defineCapability({
      id: "calendar.update_event",
      title: "Update an event",
      description: "Patch fields of an existing event.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        summary: z.string().optional(),
        description: z.string().optional(),
        start: z.string().optional(),
        end: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}`,
          {
            method: "PATCH",
            body: {
              ...(input.summary ? { summary: input.summary } : {}),
              ...(input.description ? { description: input.description } : {}),
              ...(input.start ? { start: { dateTime: input.start } } : {}),
              ...(input.end ? { end: { dateTime: input.end } } : {}),
            },
          },
        ),
    }),
    defineCapability({
      id: "calendar.delete_event",
      title: "Delete an event",
      description: "Delete an event from a calendar.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({ calendarId: z.string().default("primary"), eventId: z.string().min(1) }),
      run: async (ctx, input) => {
        const response = await ctx.raw(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}`,
          { method: "DELETE" },
        );
        if (!response.ok && response.status !== 410) {
          throw new Error(`Calendar delete failed: ${response.status}`);
        }
        return { deleted: true };
      },
    }),
    defineCapability({
      id: "calendar.get_event",
      title: "Get an event",
      description: "Get one event with its full resource (attendees, reminders, recurrence, conference data).",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        timeZone: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}${query({ timeZone: input.timeZone })}`,
        ),
    }),
    defineCapability({
      id: "calendar.insert_event",
      title: "Create an event (full resource)",
      description:
        "Create an event from a complete Calendar API event resource (any field: recurrence, reminders, attendees with optional flags, conferenceData, visibility, colorId, transparency). Use calendar.create_event for simple events.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        event: z.record(z.string(), z.unknown()),
        conferenceDataVersion: z.number().int().min(0).max(1).default(0),
        sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none"),
        supportsAttachments: z.boolean().default(false),
        maxAttendees: z.number().int().min(1).optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events${query({
            conferenceDataVersion: input.conferenceDataVersion,
            sendUpdates: input.sendUpdates,
            supportsAttachments: input.supportsAttachments,
            maxAttendees: input.maxAttendees,
          })}`,
          { body: input.event },
        ),
    }),
    defineCapability({
      id: "calendar.patch_event",
      title: "Patch an event (full resource)",
      description:
        "Change any fields of an event by sending a partial Calendar API event resource. Fields you omit are unchanged. Use calendar.update_event for simple edits.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        event: z.record(z.string(), z.unknown()),
        conferenceDataVersion: z.number().int().min(0).max(1).default(0),
        sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none"),
        supportsAttachments: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}${query({
            conferenceDataVersion: input.conferenceDataVersion,
            sendUpdates: input.sendUpdates,
            supportsAttachments: input.supportsAttachments,
          })}`,
          { method: "PATCH", body: input.event },
        ),
    }),
    defineCapability({
      id: "calendar.replace_event",
      title: "Replace an event (full resource)",
      description:
        "Overwrite an event with a complete Calendar API event resource. Any field left out is cleared.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        event: z.record(z.string(), z.unknown()),
        conferenceDataVersion: z.number().int().min(0).max(1).default(0),
        sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none"),
        supportsAttachments: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}${query({
            conferenceDataVersion: input.conferenceDataVersion,
            sendUpdates: input.sendUpdates,
            supportsAttachments: input.supportsAttachments,
          })}`,
          { method: "PUT", body: input.event },
        ),
    }),
    defineCapability({
      id: "calendar.move_event",
      title: "Move an event to another calendar",
      description: "Move an event from one calendar to another calendar the account can write to.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        destinationCalendarId: z.string().min(1),
        sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}/move${query({
            destination: input.destinationCalendarId,
            sendUpdates: input.sendUpdates,
          })}`,
          { method: "POST", body: {} },
        ),
    }),
    defineCapability({
      id: "calendar.quick_add_event",
      title: "Quick add an event",
      description:
        "Create an event from a natural-language sentence such as 'Lunch with Sam Friday at noon'. Google parses the time and title.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        text: z.string().min(1),
        sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/quickAdd${query({
            text: input.text,
            sendUpdates: input.sendUpdates,
          })}`,
          { method: "POST", body: {} },
        ),
    }),
    defineCapability({
      id: "calendar.list_event_instances",
      title: "List recurring event instances",
      description: "List the individual occurrences of a recurring event within an optional time window.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({
        calendarId: z.string().default("primary"),
        eventId: z.string().min(1),
        timeMin: z.string().optional(),
        timeMax: z.string().optional(),
        maxResults: z.number().int().min(1).max(2500).default(250),
        pageToken: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/events/${input.eventId}/instances${query({
            timeMin: input.timeMin,
            timeMax: input.timeMax,
            maxResults: input.maxResults,
            pageToken: input.pageToken,
          })}`,
        ),
    }),
    defineCapability({
      id: "calendar.query_freebusy",
      title: "Check free/busy",
      description:
        "Return busy time ranges for one or more calendars within a time window (RFC3339 timestamps), without revealing event details.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({
        timeMin: z.string().describe("RFC3339 window start"),
        timeMax: z.string().describe("RFC3339 window end"),
        calendarIds: z.array(z.string().min(1)).min(1).default(["primary"]),
        timeZone: z.string().optional(),
        groupExpansionMax: z.number().int().min(1).max(100).optional(),
        calendarExpansionMax: z.number().int().min(1).max(50).optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/freeBusy`, {
          body: {
            timeMin: input.timeMin,
            timeMax: input.timeMax,
            items: input.calendarIds.map((id) => ({ id })),
            ...(input.timeZone ? { timeZone: input.timeZone } : {}),
            ...(input.groupExpansionMax ? { groupExpansionMax: input.groupExpansionMax } : {}),
            ...(input.calendarExpansionMax ? { calendarExpansionMax: input.calendarExpansionMax } : {}),
          },
        }),
    }),
    defineCapability({
      id: "calendar.get_calendar_list_entry",
      title: "Get a calendar list entry",
      description: "Get the account's own settings for one calendar (colour, visibility, name override).",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({ calendarId: z.string().default("primary") }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/users/me/calendarList/${encodeURIComponent(input.calendarId)}`),
    }),
    defineCapability({
      id: "calendar.update_calendar_list_entry",
      title: "Update calendar list entry",
      description:
        "Change how one calendar appears to the account: colour, colorId, hidden, selected, summaryOverride or notifications. Only the given fields change.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        fields: z.record(z.string(), z.unknown()),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/users/me/calendarList/${encodeURIComponent(input.calendarId)}`, {
          method: "PATCH",
          body: input.fields,
        }),
    }),
    defineCapability({
      id: "calendar.get_calendar",
      title: "Get a calendar",
      description: "Get metadata (name, description, time zone) for one calendar.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({ calendarId: z.string().default("primary") }),
      run: (ctx, input) => ctx.api(`${BASE}/calendars/${encodeURIComponent(input.calendarId)}`),
    }),
    defineCapability({
      id: "calendar.create_calendar",
      title: "Create a calendar",
      description: "Create a new secondary calendar owned by the account.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        summary: z.string().min(1),
        description: z.string().optional(),
        location: z.string().optional(),
        timeZone: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/calendars`, {
          body: {
            summary: input.summary,
            ...(input.description ? { description: input.description } : {}),
            ...(input.location ? { location: input.location } : {}),
            ...(input.timeZone ? { timeZone: input.timeZone } : {}),
          },
        }),
    }),
    defineCapability({
      id: "calendar.update_calendar",
      title: "Update a calendar",
      description: "Change a calendar's name, description, location or time zone. Only the given fields change.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().min(1),
        summary: z.string().optional(),
        description: z.string().optional(),
        location: z.string().optional(),
        timeZone: z.string().optional(),
      }),
      run: (ctx, input) => {
        const { calendarId, ...fields } = input;
        return ctx.api(`${BASE}/calendars/${encodeURIComponent(calendarId)}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "calendar.delete_calendar",
      title: "Delete a secondary calendar",
      description: "Delete a secondary calendar owned by the account. The primary calendar cannot be deleted.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({ calendarId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/calendars/${encodeURIComponent(input.calendarId)}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "calendar.clear_calendar",
      title: "Clear a calendar",
      description: "Delete every event on a primary calendar. This cannot be undone.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({ calendarId: z.string().default("primary") }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/calendars/${encodeURIComponent(input.calendarId)}/clear`, { method: "POST", body: {} }),
    }),
    defineCapability({
      id: "calendar.list_colors",
      title: "List colour definitions",
      description: "List the event and calendar colour ids and their hex values.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/colors`),
    }),
    defineCapability({
      id: "calendar.list_settings",
      title: "List account settings",
      description: "List the account's Calendar settings (time zone, week start, date format and so on).",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/users/me/settings`),
    }),
    defineCapability({
      id: "calendar.list_acl_rules",
      title: "List calendar sharing rules",
      description: "List who a calendar is shared with and their access roles.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      input: z.object({ calendarId: z.string().default("primary") }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/calendars/${encodeURIComponent(input.calendarId)}/acl`),
    }),
    defineCapability({
      id: "calendar.create_acl_rule",
      title: "Share a calendar",
      description:
        "Share a calendar with a user, group, domain or everyone, at a given role (none, freeBusyReader, reader, writer, owner).",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        role: z.enum(["none", "freeBusyReader", "reader", "writer", "owner"]),
        type: z.enum(["default", "user", "group", "domain"]),
        value: z.string().optional().describe("Email address or domain; omit for type default"),
        sendNotifications: z.boolean().default(true),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/acl${query({
            sendNotifications: input.sendNotifications,
          })}`,
          {
            body: {
              role: input.role,
              scope: {
                type: input.type,
                ...(input.value ? { value: input.value } : {}),
              },
            },
          },
        ),
    }),
    defineCapability({
      id: "calendar.update_acl_rule",
      title: "Change a calendar sharing role",
      description: "Change the role of an existing calendar sharing rule.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        ruleId: z.string().min(1),
        role: z.enum(["none", "freeBusyReader", "reader", "writer", "owner"]),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/acl/${encodeURIComponent(input.ruleId)}`,
          { method: "PATCH", body: { role: input.role } },
        ),
    }),
    defineCapability({
      id: "calendar.delete_acl_rule",
      title: "Remove calendar sharing",
      description: "Remove one sharing rule from a calendar, revoking that access.",
      implementation: "google-rest-api",
      scopes: [SCOPES.calendar],
      mutating: true,
      input: z.object({
        calendarId: z.string().default("primary"),
        ruleId: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/calendars/${encodeURIComponent(input.calendarId)}/acl/${encodeURIComponent(input.ruleId)}`,
          { method: "DELETE" },
        ),
    }),
  ],
});

export default calendarAdapter;