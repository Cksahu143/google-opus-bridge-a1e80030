import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://sheets.googleapis.com/v4/spreadsheets";

/** Builds a query string, repeating keys for array values and skipping undefined ones. */
function query(entries: [string, string | number | boolean | string[] | undefined][]): string {
  const params = new URLSearchParams();
  for (const [key, value] of entries) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) params.append(key, String(item));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

const ValueRenderOption = z.enum(["FORMATTED_VALUE", "UNFORMATTED_VALUE", "FORMULA"]);
const DateTimeRenderOption = z.enum(["SERIAL_NUMBER", "FORMATTED_STRING"]);
const MajorDimension = z.enum(["ROWS", "COLUMNS"]);
const ValueInputOption = z.enum(["USER_ENTERED", "RAW"]);

/** Sheets API v4 — https://developers.google.com/workspace/sheets/api/reference/rest */
export const sheetsAdapter = defineAdapter({
  service: "sheets",
  label: "Google Sheets",
  description: "Read, write, clear and format spreadsheets with the official Sheets API.",
  status: "supported",
  statusNote:
    "Official Sheets API v4 (spreadsheets, values, batchUpdate, data filters, developer metadata).",
  docsUrl: "https://developers.google.com/workspace/sheets/api/reference/rest",
  capabilities: [
    defineCapability({
      id: "sheets.create",
      title: "Create a spreadsheet",
      description: "Create a spreadsheet with an optional first sheet title.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({ title: z.string().min(1), sheetTitle: z.string().optional() }),
      run: async (ctx, input) => {
        const created = await ctx.api<{ spreadsheetId: string; spreadsheetUrl: string }>(BASE, {
          body: {
            properties: { title: input.title },
            ...(input.sheetTitle ? { sheets: [{ properties: { title: input.sheetTitle } }] } : {}),
          },
        });
        return { spreadsheetId: created.spreadsheetId, url: created.spreadsheetUrl };
      },
    }),
    defineCapability({
      id: "sheets.describe",
      title: "Describe a spreadsheet",
      description: "List the tabs (sheet names, ids and grid sizes) of a spreadsheet.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({ spreadsheetId: z.string().min(1) }),
      run: async (ctx, input) => {
        const res = await ctx.api<{
          properties: { title: string };
          sheets: { properties: { sheetId: number; title: string; gridProperties?: unknown } }[];
        }>(`${BASE}/${input.spreadsheetId}?fields=properties(title),sheets(properties)`);
        return {
          title: res.properties.title,
          sheets: res.sheets.map((sheet) => sheet.properties),
        };
      },
    }),
    defineCapability({
      id: "sheets.read_range",
      title: "Read a range",
      description: "Read cell values from an A1 range such as 'Sheet1!A1:D50'.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({ spreadsheetId: z.string().min(1), range: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values/${encodeURIComponent(input.range)}`),
    }),
    defineCapability({
      id: "sheets.write_range",
      title: "Write a range",
      description: "Overwrite cell values in an A1 range with a 2D array of values.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        range: z.string().min(1),
        values: z.array(z.array(z.union([z.string(), z.number(), z.boolean(), z.null()]))),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.spreadsheetId}/values/${encodeURIComponent(input.range)}?valueInputOption=USER_ENTERED`,
          { method: "PUT", body: { values: input.values } },
        ),
    }),
    defineCapability({
      id: "sheets.append_rows",
      title: "Append rows",
      description: "Append rows after the last row of a range or table.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        range: z.string().min(1),
        values: z.array(z.array(z.union([z.string(), z.number(), z.boolean(), z.null()]))),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.spreadsheetId}/values/${encodeURIComponent(input.range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
          { body: { values: input.values } },
        ),
    }),
    defineCapability({
      id: "sheets.get",
      title: "Get full spreadsheet",
      description:
        "Get the full spreadsheet resource (named ranges, sheets, charts, formatting metadata). Optionally include cell data for specific ranges.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        ranges: z.array(z.string().min(1)).optional(),
        includeGridData: z.boolean().default(false),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.spreadsheetId}${query([
            ["ranges", input.ranges],
            ["includeGridData", input.includeGridData],
          ])}`,
        ),
    }),
    defineCapability({
      id: "sheets.batch_get_values",
      title: "Read several ranges",
      description:
        "Read cell values from several A1 ranges in one request, with optional render and dimension settings.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        ranges: z.array(z.string().min(1)).min(1),
        majorDimension: MajorDimension.optional(),
        valueRenderOption: ValueRenderOption.optional(),
        dateTimeRenderOption: DateTimeRenderOption.optional(),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/${input.spreadsheetId}/values:batchGet${query([
            ["ranges", input.ranges],
            ["majorDimension", input.majorDimension],
            ["valueRenderOption", input.valueRenderOption],
            ["dateTimeRenderOption", input.dateTimeRenderOption],
          ])}`,
        ),
    }),
    defineCapability({
      id: "sheets.clear_range",
      title: "Clear a range",
      description:
        "Clear the values of an A1 range while keeping its formatting and any data validation.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({ spreadsheetId: z.string().min(1), range: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values/${encodeURIComponent(input.range)}:clear`, {
          method: "POST",
          body: {},
        }),
    }),
    defineCapability({
      id: "sheets.batch_clear_values",
      title: "Clear several ranges",
      description: "Clear the values of several A1 ranges in one request.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        ranges: z.array(z.string().min(1)).min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values:batchClear`, {
          method: "POST",
          body: { ranges: input.ranges },
        }),
    }),
    defineCapability({
      id: "sheets.batch_update_values",
      title: "Write several ranges",
      description:
        "Write values to several A1 ranges in one request. Each entry needs a 'range' and a 'values' 2D array (plus optional 'majorDimension').",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        valueInputOption: ValueInputOption.default("USER_ENTERED"),
        data: z.array(z.object({ range: z.string().min(1) }).passthrough()).min(1),
        includeValuesInResponse: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values:batchUpdate`, {
          method: "POST",
          body: {
            valueInputOption: input.valueInputOption,
            data: input.data,
            includeValuesInResponse: input.includeValuesInResponse,
          },
        }),
    }),
    defineCapability({
      id: "sheets.batch_update",
      title: "Edit spreadsheet structure and formatting",
      description:
        "Run a batchUpdate on a spreadsheet with a full 'requests' array. Covers adding, deleting, renaming, duplicating and moving sheets; cell formatting; merges; conditional formatting; data validation; named and protected ranges; filters; charts; pivot tables; and more. Pass each request exactly as the Sheets API describes it (e.g. { addSheet: { properties: { title: 'Data' } } }).",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        requests: z.array(z.record(z.unknown())).min(1),
        includeSpreadsheetInResponse: z.boolean().optional(),
        responseRanges: z.array(z.string().min(1)).optional(),
        responseIncludeGridData: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}:batchUpdate`, {
          method: "POST",
          body: {
            requests: input.requests,
            includeSpreadsheetInResponse: input.includeSpreadsheetInResponse,
            responseRanges: input.responseRanges,
            responseIncludeGridData: input.responseIncludeGridData,
          },
        }),
    }),
    defineCapability({
      id: "sheets.copy_sheet_to",
      title: "Copy a sheet to another spreadsheet",
      description:
        "Copy one tab (by its numeric sheetId) into another spreadsheet. Returns the copied sheet's properties.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        sheetId: z.number().int(),
        destinationSpreadsheetId: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/sheets/${input.sheetId}:copyTo`, {
          method: "POST",
          body: { destinationSpreadsheetId: input.destinationSpreadsheetId },
        }),
    }),
    defineCapability({
      id: "sheets.get_by_data_filter",
      title: "Get spreadsheet by data filter",
      description:
        "Get only the parts of a spreadsheet that match developer metadata or A1/grid data filters. Pass 'dataFilters' as the Sheets API DataFilter objects.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        dataFilters: z.array(z.record(z.unknown())).min(1),
        includeGridData: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}:getByDataFilter`, {
          method: "POST",
          body: { dataFilters: input.dataFilters, includeGridData: input.includeGridData },
        }),
    }),
    defineCapability({
      id: "sheets.values_batch_get_by_data_filter",
      title: "Read values by data filter",
      description:
        "Read cell values for every range matched by one or more data filters (A1 ranges, grid ranges or developer metadata).",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        dataFilters: z.array(z.record(z.unknown())).min(1),
        majorDimension: MajorDimension.optional(),
        valueRenderOption: ValueRenderOption.optional(),
        dateTimeRenderOption: DateTimeRenderOption.optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values:batchGetByDataFilter`, {
          method: "POST",
          body: {
            dataFilters: input.dataFilters,
            majorDimension: input.majorDimension,
            valueRenderOption: input.valueRenderOption,
            dateTimeRenderOption: input.dateTimeRenderOption,
          },
        }),
    }),
    defineCapability({
      id: "sheets.values_batch_update_by_data_filter",
      title: "Write values by data filter",
      description:
        "Write values to every range matched by data filters. Each entry needs a 'dataFilter' and a 'values' 2D array (plus optional 'majorDimension').",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        valueInputOption: ValueInputOption.default("USER_ENTERED"),
        data: z.array(z.object({ dataFilter: z.record(z.unknown()) }).passthrough()).min(1),
        includeValuesInResponse: z.boolean().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values:batchUpdateByDataFilter`, {
          method: "POST",
          body: {
            valueInputOption: input.valueInputOption,
            data: input.data,
            includeValuesInResponse: input.includeValuesInResponse,
          },
        }),
    }),
    defineCapability({
      id: "sheets.values_batch_clear_by_data_filter",
      title: "Clear values by data filter",
      description: "Clear the values of every range matched by one or more data filters.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      mutating: true,
      input: z.object({
        spreadsheetId: z.string().min(1),
        dataFilters: z.array(z.record(z.unknown())).min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/values:batchClearByDataFilter`, {
          method: "POST",
          body: { dataFilters: input.dataFilters },
        }),
    }),
    defineCapability({
      id: "sheets.developer_metadata_get",
      title: "Get developer metadata",
      description: "Get one piece of developer metadata (hidden key/value tag) by its numeric id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        metadataId: z.number().int(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/developerMetadata/${input.metadataId}`),
    }),
    defineCapability({
      id: "sheets.developer_metadata_search",
      title: "Search developer metadata",
      description:
        "Find developer metadata (hidden key/value tags on rows, columns, sheets or the spreadsheet) that match data filters.",
      implementation: "google-rest-api",
      scopes: [SCOPES.spreadsheets],
      input: z.object({
        spreadsheetId: z.string().min(1),
        dataFilters: z.array(z.record(z.unknown())).min(1),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/${input.spreadsheetId}/developerMetadata:search`, {
          method: "POST",
          body: { dataFilters: input.dataFilters },
        }),
    }),
  ],
});

export default sheetsAdapter;
