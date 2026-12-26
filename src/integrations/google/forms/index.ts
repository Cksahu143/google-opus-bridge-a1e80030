import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://forms.googleapis.com/v1/forms";

/** Forms API v1 — https://developers.google.com/workspace/forms/api/reference/rest */
export const formsAdapter = defineAdapter({
  service: "forms",
  label: "Google Forms",
  description: "Create forms, add questions and read responses with the official Forms API.",
  status: "supported",
  statusNote:
    "Official Forms API v1 (create, get, batchUpdate for questions, sections and settings, publish settings, list and get responses).",
  docsUrl: "https://developers.google.com/workspace/forms/api/reference/rest",
  capabilities: [
    defineCapability({
      id: "forms.create",
      title: "Create a form",
      description: "Create a Google Form with a title.",
      implementation: "google-rest-api",
      scopes: [SCOPES.forms, SCOPES.drive],
      mutating: true,
      input: z.object({ title: z.string().min(1), documentTitle: z.string().optional() }),
      run: async (ctx, input) => {
        const created = await ctx.api<{ formId: string; responderUri?: string }>(BASE, {
          body: {
            info: {
              title: input.title,
              ...(input.documentTitle ? { documentTitle: input.documentTitle } : {}),
            },
          },
        });
        return {
          formId: created.formId,
          editUrl: `https://docs.google.com/forms/d/${created.formId}/edit`,
          responderUri: created.responderUri ?? null,
        };
      },
    }),
    defineCapability({
      id: "forms.get",
      title: "Get a form",
      description: "Read a form's structure and questions.",
      implementation: "google-rest-api",
      scopes: [SCOPES.forms],
      input: z.object({ formId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${input.formId}`),
    }),
    defineCapability({
      id: "forms.add_question",
      title: "Add a text question",
      description: "Append a short-answer or paragraph question to a form.",
      implementation: "google-rest-api",
      scopes: [SCOPES.forms],
      mutating: true,
      input: z.object({
        formId: z.string().min(1),
        title: z.string().min(1),
        paragraph: z.boolean().default(false),
        required: z.boolean().default(false),
        index: z.number().int().min(0).default(0),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.formId}:batchUpdate`, {
          body: {
            requests: [
              {
                createItem: {
                  item: {
                    title: input.title,
                    questionItem: {
                      question: {
                        required: input.required,
                        textQuestion: { paragraph: input.paragraph },
                      },
                    },
                  },
                  location: { index: input.index },
                },
              },
            ],
          },
        }),
    }),
    defineCapability({
      id: "forms.list_responses",
      title: "List responses",
      description: "List submitted responses for a form.",
      implementation: "google-rest-api",
      scopes: [SCOPES.formsResponses],
      input: z.object({ formId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/${input.formId}/responses`),
    }),
    defineCapability({
      id: "forms.batch_update",
      title: "Edit form (batchUpdate)",
      description:
        "Apply a batchUpdate to a Google Form with a full 'requests' array. Covers creating, updating, deleting, moving items (createItem, updateItem, deleteItem, moveItem) for every question type (multiple choice, checkboxes, dropdown, scale, date, time, file upload, grid, text, rating), section and image items, and updating the form title, description and settings (updateFormInfo, updateSettings such as quiz mode and response collection). Pass each request exactly as the Forms API describes it. Use forms.get first to read item ids and indexes.",
      implementation: "google-rest-api",
      scopes: [SCOPES.forms],
      mutating: true,
      input: z.object({
        formId: z.string().min(1),
        requests: z.array(z.record(z.unknown())).min(1),
        includeFormInResponse: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.formId}:batchUpdate`, {
          method: "POST",
          body: {
            requests: input.requests,
            includeFormInResponse: input.includeFormInResponse,
          },
        }),
    }),
    defineCapability({
      id: "forms.set_publish_settings",
      title: "Set publish settings",
      description:
        "Publish or unpublish a form and turn response acceptance on or off. Only the fields you pass are changed.",
      implementation: "google-rest-api",
      scopes: [SCOPES.forms],
      mutating: true,
      input: z
        .object({
          formId: z.string().min(1),
          isPublished: z.boolean().optional(),
          isAcceptingResponses: z.boolean().optional(),
        })
        .refine(
          (value) => value.isPublished !== undefined || value.isAcceptingResponses !== undefined,
          {
            message: "Pass isPublished, isAcceptingResponses or both.",
          },
        ),
      run: (ctx, input) => {
        const { formId, isPublished, isAcceptingResponses } = input;
        const publishState: { isPublished?: boolean; isAcceptingResponses?: boolean } = {};
        const mask: string[] = [];
        if (isPublished !== undefined) {
          publishState.isPublished = isPublished;
          mask.push("publishState.isPublished");
        }
        if (isAcceptingResponses !== undefined) {
          publishState.isAcceptingResponses = isAcceptingResponses;
          mask.push("publishState.isAcceptingResponses");
        }
        return ctx.api(`${BASE}/${formId}:setPublishSettings`, {
          method: "POST",
          body: { publishSettings: { publishState }, updateMask: mask.join(",") },
        });
      },
    }),
    defineCapability({
      id: "forms.get_response",
      title: "Get one response",
      description:
        "Get a single form response by its responseId, with every answer and the submission time.",
      implementation: "google-rest-api",
      scopes: [SCOPES.formsResponses],
      input: z.object({ formId: z.string().min(1), responseId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.formId}/responses/${encodeURIComponent(input.responseId)}`),
    }),
  ],
});

export default formsAdapter;
