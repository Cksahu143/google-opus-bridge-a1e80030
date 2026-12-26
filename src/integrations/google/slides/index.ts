import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://slides.googleapis.com/v1/presentations";

interface Presentation {
  presentationId: string;
  title: string;
  slides?: {
    objectId: string;
    pageElements?: { shape?: { text?: { textElements?: { textRun?: { content?: string } }[] } } }[];
  }[];
}

/** Slides API v1 — https://developers.google.com/workspace/slides/api/reference/rest */
export const slidesAdapter = defineAdapter({
  service: "slides",
  label: "Google Slides",
  description: "Create presentations, add slides and read slide text with the official Slides API.",
  status: "supported",
  statusNote:
    "Official Slides API v1 (create, get presentation and pages, thumbnails, batchUpdate for slides, shapes, text, images and other page elements).",
  docsUrl: "https://developers.google.com/workspace/slides/api/reference/rest",
  capabilities: [
    defineCapability({
      id: "slides.create",
      title: "Create a presentation",
      description: "Create an empty Google Slides presentation.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      mutating: true,
      input: z.object({ title: z.string().min(1) }),
      run: async (ctx, input) => {
        const created = await ctx.api<Presentation>(BASE, { body: { title: input.title } });
        return {
          presentationId: created.presentationId,
          url: `https://docs.google.com/presentation/d/${created.presentationId}/edit`,
        };
      },
    }),
    defineCapability({
      id: "slides.read",
      title: "Read a presentation",
      description: "Read slide ids and their text content.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      input: z.object({ presentationId: z.string().min(1) }),
      run: async (ctx, input) => {
        const presentation = await ctx.api<Presentation>(`${BASE}/${input.presentationId}`);
        return {
          title: presentation.title,
          slides: (presentation.slides ?? []).map((slide, index) => ({
            index,
            objectId: slide.objectId,
            text: (slide.pageElements ?? [])
              .flatMap((element) => element.shape?.text?.textElements ?? [])
              .map((element) => element.textRun?.content ?? "")
              .join("")
              .trim(),
          })),
        };
      },
    }),
    defineCapability({
      id: "slides.add_slide",
      title: "Add a slide",
      description:
        "Append a slide using the TITLE_AND_BODY layout and fill in its title and body text.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      mutating: true,
      input: z.object({
        presentationId: z.string().min(1),
        title: z.string().default(""),
        body: z.string().default(""),
      }),
      run: async (ctx, input) => {
        const slideId = `nexus_${Date.now().toString(36)}`;
        const titleId = `${slideId}_title`;
        const bodyId = `${slideId}_body`;
        await ctx.api(`${BASE}/${input.presentationId}:batchUpdate`, {
          body: {
            requests: [
              {
                createSlide: {
                  objectId: slideId,
                  slideLayoutReference: { predefinedLayout: "TITLE_AND_BODY" },
                  placeholderIdMappings: [
                    { layoutPlaceholder: { type: "TITLE" }, objectId: titleId },
                    { layoutPlaceholder: { type: "BODY" }, objectId: bodyId },
                  ],
                },
              },
              ...(input.title ? [{ insertText: { objectId: titleId, text: input.title } }] : []),
              ...(input.body ? [{ insertText: { objectId: bodyId, text: input.body } }] : []),
            ],
          },
        });
        return { slideObjectId: slideId };
      },
    }),
    defineCapability({
      id: "slides.replace_text",
      title: "Find and replace",
      description: "Replace every occurrence of a string across the presentation.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      mutating: true,
      input: z.object({
        presentationId: z.string().min(1),
        find: z.string().min(1),
        replace: z.string(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.presentationId}:batchUpdate`, {
          body: {
            requests: [
              {
                replaceAllText: {
                  containsText: { text: input.find, matchCase: true },
                  replaceText: input.replace,
                },
              },
            ],
          },
        }),
    }),
    defineCapability({
      id: "slides.get_presentation",
      title: "Get full presentation",
      description:
        "Get the full Slides API presentation resource: page size, masters, layouts, slides and every page element with its objectId. Use it to find ids before calling slides.batch_update. Optionally pass a 'fields' mask to limit the response.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      input: z.object({
        presentationId: z.string().min(1),
        fields: z.string().min(1).optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.presentationId}${
            input.fields ? `?fields=${encodeURIComponent(input.fields)}` : ""
          }`,
        ),
    }),
    defineCapability({
      id: "slides.get_page",
      title: "Get a slide or page",
      description:
        "Get one page (slide, layout, master or notes page) by its objectId, including all of its page elements with their positions and styles.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      input: z.object({ presentationId: z.string().min(1), pageObjectId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.presentationId}/pages/${encodeURIComponent(input.pageObjectId)}`),
    }),
    defineCapability({
      id: "slides.get_thumbnail",
      title: "Get a slide thumbnail",
      description:
        "Get a rendered thumbnail image of one page. Returns a short-lived contentUrl to the image (PNG by default).",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      input: z.object({
        presentationId: z.string().min(1),
        pageObjectId: z.string().min(1),
        mimeType: z.enum(["PNG"]).default("PNG"),
        thumbnailSize: z.enum(["SMALL", "MEDIUM", "LARGE"]).default("MEDIUM"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.presentationId}/pages/${encodeURIComponent(input.pageObjectId)}/thumbnail?${new URLSearchParams(
            {
              "thumbnailProperties.mimeType": input.mimeType,
              "thumbnailProperties.thumbnailSize": input.thumbnailSize,
            },
          ).toString()}`,
        ),
    }),
    defineCapability({
      id: "slides.batch_update",
      title: "Edit presentation (batchUpdate)",
      description:
        "Apply a batchUpdate to a Google Slides presentation with a full 'requests' array. Covers creating and duplicating slides (createSlide, duplicateObject), shapes and text boxes (createShape, insertText, deleteText, updateTextStyle, updateParagraphStyle), images (createImage), tables (createTable), lines (createLine), videos, speaker notes, page background and properties (updatePageProperties), reordering (updateSlidesPosition), and deleting any object (deleteObject). Pass each request exactly as the Slides API describes it, e.g. { createSlide: { slideLayoutReference: { predefinedLayout: 'BLANK' } } }. Use slides.get_presentation or slides.get_page first to read objectIds.",
      implementation: "google-rest-api",
      scopes: [SCOPES.presentations],
      mutating: true,
      input: z.object({
        presentationId: z.string().min(1),
        requests: z.array(z.record(z.unknown())).min(1),
        writeControl: z
          .object({ requiredRevisionId: z.string().min(1) })
          .passthrough()
          .optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.presentationId}:batchUpdate`, {
          method: "POST",
          body: { requests: input.requests, writeControl: input.writeControl },
        }),
    }),
  ],
});

export default slidesAdapter;
