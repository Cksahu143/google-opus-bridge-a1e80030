import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";
import { unavailableCapability } from "@/lib/nexus/unsupported";

const BASE = "https://meet.googleapis.com/v2";

/** Meet REST API v2 — https://developers.google.com/workspace/meet/api/reference/rest/v2 */
export const meetAdapter = defineAdapter({
  service: "meet",
  label: "Google Meet",
  description: "Create and inspect Meet spaces with the official Meet REST API v2.",
  status: "partial",
  statusNote:
    "Meet REST API v2 covers spaces and (for eligible accounts) conference records. Live in-meeting control and captions are not part of the REST surface, so those stay extension points.",
  docsUrl: "https://developers.google.com/workspace/meet/api/reference/rest/v2",
  capabilities: [
    defineCapability({
      id: "meet.create_space",
      title: "Create a Meet space",
      description: "Create a Meet space and return its joinable meeting URI.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetings],
      mutating: true,
      input: z.object({}),
      run: (ctx) => ctx.api(`${BASE}/spaces`, { body: {} }),
    }),
    defineCapability({
      id: "meet.get_space",
      title: "Get a Meet space",
      description: "Read a Meet space by name (spaces/{id}) or meeting code.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({ space: z.string().min(1) }),
      run: (ctx, input) => {
        const name = input.space.startsWith("spaces/") ? input.space : `spaces/${input.space}`;
        return ctx.api(`${BASE}/${name}`);
      },
    }),
    unavailableCapability({
      id: "meet.live_control",
      title: "Live meeting control",
      description: "Mute, admit or caption participants during a live meeting.",
      reason:
        "Google exposes no documented REST interface for in-meeting control; the Meet Add-ons SDK only runs inside the Meet client.",
    }),
    defineCapability({
      id: "meet.update_space",
      title: "Update a Meet space",
      description:
        "Change who can join a Meet space (access type) or how people enter it. Only spaces created by this connector can be changed.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetings],
      mutating: true,
      input: z.object({
        space: z.string().min(1),
        accessType: z.enum(["OPEN", "TRUSTED", "RESTRICTED"]).optional(),
        entryPointAccess: z.enum(["ALL", "CREATOR_APP_ONLY"]).optional(),
      }),
      run: (ctx, input) => {
        const fields: string[] = [];
        const config: Record<string, string> = {};
        if (input.accessType !== undefined) {
          config["accessType"] = input.accessType;
          fields.push("config.accessType");
        }
        if (input.entryPointAccess !== undefined) {
          config["entryPointAccess"] = input.entryPointAccess;
          fields.push("config.entryPointAccess");
        }
        if (fields.length === 0) throw new Error("Provide accessType or entryPointAccess.");
        return ctx.api(`${BASE}/${spaceName(input.space)}?updateMask=${fields.join(",")}`, {
          method: "PATCH",
          body: { config },
        });
      },
    }),
    defineCapability({
      id: "meet.end_active_conference",
      title: "End the active meeting",
      description: "End the live conference in a Meet space that this connector created.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetings],
      mutating: true,
      input: z.object({ space: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${spaceName(input.space)}:endActiveConference`, { body: {} }),
    }),
    defineCapability({
      id: "meet.list_conference_records",
      title: "List conference records",
      description:
        "List past and current meetings (conference records) the account can see, optionally filtered (for example by space or start time).",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({
        filter: z.string().optional(),
        pageSize: z.number().int().min(1).max(100).default(25),
      }),
      run: (ctx, input) => {
        const params = new URLSearchParams({ pageSize: String(input.pageSize) });
        if (input.filter) params.set("filter", input.filter);
        return ctx.api(`${BASE}/conferenceRecords?${params.toString()}`);
      },
    }),
    defineCapability({
      id: "meet.get_conference_record",
      title: "Get a conference record",
      description: "Read one conference record (a single meeting instance) by id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({ conferenceRecordId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${conferenceName(input.conferenceRecordId)}`),
    }),
    defineCapability({
      id: "meet.list_participants",
      title: "List meeting participants",
      description: "List who joined a conference record.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({
        conferenceRecordId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(100),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${conferenceName(input.conferenceRecordId)}/participants?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "meet.list_participant_sessions",
      title: "List a participant's sessions",
      description: "List the join and leave sessions of one participant in a conference record.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({
        conferenceRecordId: z.string().min(1),
        participantId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(100),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${conferenceName(input.conferenceRecordId)}/participants/${encodeURIComponent(
            input.participantId,
          )}/participantSessions?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "meet.list_recordings",
      title: "List meeting recordings",
      description: "List the recordings produced for a conference record.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({ conferenceRecordId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${conferenceName(input.conferenceRecordId)}/recordings`),
    }),
    defineCapability({
      id: "meet.list_transcripts",
      title: "List meeting transcripts",
      description: "List the transcripts produced for a conference record.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({ conferenceRecordId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${conferenceName(input.conferenceRecordId)}/transcripts`),
    }),
    defineCapability({
      id: "meet.list_transcript_entries",
      title: "Read transcript text",
      description: "Read the spoken-text entries of one transcript, in order.",
      implementation: "google-rest-api",
      scopes: [SCOPES.meetingsReadonly],
      input: z.object({
        conferenceRecordId: z.string().min(1),
        transcriptId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(100),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${conferenceName(input.conferenceRecordId)}/transcripts/${encodeURIComponent(
            input.transcriptId,
          )}/entries?pageSize=${input.pageSize}`,
        ),
    }),
  ],
});

/** Accepts `spaces/{id}` or the bare id. */
function spaceName(value: string): string {
  return value.startsWith("spaces/") ? value : `spaces/${value}`;
}

/** Accepts `conferenceRecords/{id}` or the bare id. */
function conferenceName(value: string): string {
  return value.startsWith("conferenceRecords/") ? value : `conferenceRecords/${value}`;
}

export default meetAdapter;
