import { z } from "zod";

import {
  getLinks,
  getMarkdown,
  getRenderedHtml,
  getScreenshot,
  isDisallowedByRobots,
  runBrowserScript,
  scrapeSelectors,
} from "@/lib/nexus/browser.server";
import { NexusError } from "@/lib/nexus/errors";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

/** Cloudflare Browser Rendering PDF render, returned base64-encoded. */
async function renderPdf(body: Record<string, unknown>): Promise<{ mimeType: string; base64: string }> {
  const accountId = process.env["CLOUDFLARE_ACCOUNT_ID"]?.trim();
  const token = process.env["CLOUDFLARE_BROWSER_TOKEN"]?.trim();
  if (!accountId || !token) {
    throw new NexusError(
      "browser_not_configured",
      "PDF rendering needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_BROWSER_TOKEN in the deployment's environment secrets.",
      503,
    );
  }
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/browser-rendering/pdf`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new NexusError("browser_error", text || `Browser Rendering API HTTP ${response.status}`, 502);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return { mimeType: response.headers.get("content-type") ?? "application/pdf", base64: buffer.toString("base64") };
}

async function requireRobotsAllowed(url: string, ignoreRobotsTxt: boolean): Promise<void> {
  if (ignoreRobotsTxt) return;
  if (await isDisallowedByRobots(url)) {
    throw new NexusError(
      "robots_disallowed",
      `${new URL(url).origin} disallows automated access to this path in robots.txt. Pass ignoreRobotsTxt: true to override this check.`,
      403,
    );
  }
}

/**
 * A real browser tool, built for this app's actual deployment target
 * (Cloudflare Workers) rather than assuming a local Playwright/Puppeteer
 * process is available — it isn't; Workers isolates cannot spawn a browser
 * binary. Two real, HTTP-based backends instead:
 *   - Cloudflare Browser Rendering: reading pages (rendered HTML, markdown,
 *     screenshots, CSS-selector DOM scraping, links) — fast, single action.
 *   - Browserless /function: genuine multi-step interaction (click, fill,
 *     wait, then read the result) via a real Puppeteer script run
 *     server-side in one request.
 *
 * robots.txt is respected by default on every capability here. A site's
 * robots.txt is the owner's explicit signal about what they want automated
 * — ignoreRobotsTxt exists as a visible, per-call override, not a default
 * bypass, and this tool should not be used to defeat CAPTCHAs, bot
 * detection, paywalls, or login walls.
 */
export const browserAdapter = defineAdapter({
  service: "browser",
  label: "Browser",
  description:
    "Read any page's rendered content/DOM, screenshot it, or interact with it (click/fill) via a real headless browser.",
  status: "requires-configuration",
  statusNote:
    "Content/screenshot/scrape/links/markdown need CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_BROWSER_TOKEN (a Cloudflare API token with 'Browser Rendering - Edit' permission). Click/fill interaction additionally needs BROWSERLESS_API_TOKEN (free tier at browserless.io). robots.txt is respected by default.",
  docsUrl: "https://developers.cloudflare.com/browser-rendering/rest-api/",
  requiresGoogleAuth: false,
  capabilities: [
    defineCapability({
      id: "browser.get_content",
      title: "Get rendered page HTML",
      description:
        "Load a page with a real browser (runs JavaScript) and return the fully rendered HTML — unlike a plain fetch, this sees content that JS added after load.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        waitForSelector: z
          .string()
          .optional()
          .describe("CSS selector to wait for before capturing, for slow-loading content."),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: (_ctx, input) => getRenderedHtml(input).then((html) => ({ html })),
    }),
    defineCapability({
      id: "browser.get_markdown",
      title: "Get page as readable markdown",
      description:
        "Load a page and return its main content converted to markdown — good for reading an article without HTML noise.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: (_ctx, input) => getMarkdown(input).then((markdown) => ({ markdown })),
    }),
    defineCapability({
      id: "browser.screenshot",
      title: "Screenshot a page",
      description: "Render a page and capture a real screenshot (visible viewport or full page).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        fullPage: z.boolean().default(false),
        waitForSelector: z.string().optional(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: (_ctx, input) => getScreenshot(input).then((screenshot) => ({ screenshot })),
    }),
    defineCapability({
      id: "browser.inspect_dom",
      title: "Inspect the DOM",
      description:
        "Query a rendered page with CSS selectors and get back each matching element's text, inner HTML, and attributes — real DOM inspection, not a guess from raw markup.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        selectors: z.array(z.string().min(1)).min(1).max(10),
        waitForSelector: z.string().optional(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: (_ctx, input) => scrapeSelectors(input).then((elements) => ({ elements })),
    }),
    defineCapability({
      id: "browser.get_links",
      title: "Get all links on a page",
      description: "Load a page and return every link found on it after JavaScript runs.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: (_ctx, input) => getLinks(input).then((links) => ({ links })),
    }),
    defineCapability({
      id: "browser.interact",
      title: "Click, fill, and interact with a page",
      description:
        "Run a real multi-step interaction: click buttons, fill forms, wait for navigation, then read the result — everything a REST content/screenshot call can't do because those are single-action only. Provide the full Browserless function body as a string, e.g. `export default async ({ page, context }) => { await page.goto(context.url); await page.click('#accept'); await page.type('#search', 'query'); await page.waitForSelector('.results'); return { data: await page.$eval('.results', el => el.textContent) }; }`. `context.url` is set to the url you pass in.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        url: z.string().url(),
        script: z.string().min(1),
        context: z.record(z.string(), z.unknown()).optional(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: async (_ctx, input) => {
        const result = await runBrowserScript({
          url: input.url,
          script: input.script,
          context: { ...(input.context ?? {}), url: input.url },
          ignoreRobotsTxt: input.ignoreRobotsTxt,
        });
        return { result };
      },
    }),
    defineCapability({
      id: "browser.get_pdf",
      title: "Render a page as PDF",
      description:
        "Load a page with a real browser and return it as a PDF file, base64-encoded.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: async (_ctx, input) => {
        await requireRobotsAllowed(input.url, input.ignoreRobotsTxt);
        return renderPdf({ url: input.url });
      },
    }),
    defineCapability({
      id: "browser.get_cookies",
      title: "Read a page's cookies",
      description:
        "Load a page in a fresh browser and return the cookies it sets. Cookies belong to that one browser run and are not saved anywhere.",
      implementation: "browser-automation",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: async (_ctx, input) => {
        const cookies = await runBrowserScript({
          url: input.url,
          script:
            "export default async ({ page, context }) => { await page.goto(context.url, { waitUntil: 'networkidle2' }); return { data: await page.cookies() }; }",
          ignoreRobotsTxt: input.ignoreRobotsTxt,
        });
        return { cookies };
      },
    }),
    defineCapability({
      id: "browser.set_cookies",
      title: "Set cookies, then load a page",
      description:
        "Set the given cookies in a fresh browser, load the page, and return the cookies in place afterward. Used to test pages as a signed-in user with cookies you provide. The cookies are not stored.",
      implementation: "browser-automation",
      scopes: [],
      mutating: true,
      input: z.object({
        url: z.string().url(),
        cookies: z
          .array(
            z.object({
              name: z.string().min(1),
              value: z.string(),
              domain: z.string().optional(),
              path: z.string().optional(),
            }),
          )
          .min(1),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: async (_ctx, input) => {
        const result = await runBrowserScript({
          url: input.url,
          script:
            "export default async ({ page, context }) => { await page.setCookie(...context.cookies); await page.goto(context.url, { waitUntil: 'networkidle2' }); return { data: await page.cookies() }; }",
          context: { cookies: input.cookies },
          ignoreRobotsTxt: input.ignoreRobotsTxt,
        });
        return { cookies: result };
      },
    }),
    defineCapability({
      id: "browser.scroll_and_read",
      title: "Scroll a page and read its text",
      description:
        "Load a page, scroll down a set number of times (waiting between scrolls for lazy-loaded content), and return the visible text.",
      implementation: "browser-automation",
      scopes: [],
      input: z.object({
        url: z.string().url(),
        scrolls: z.number().int().min(0).max(20).default(3),
        pauseMs: z.number().int().min(0).max(5000).default(800),
        ignoreRobotsTxt: z.boolean().default(false),
      }),
      run: async (_ctx, input) => {
        const text = await runBrowserScript({
          url: input.url,
          script:
            "export default async ({ page, context }) => { await page.goto(context.url, { waitUntil: 'networkidle2' }); for (let i = 0; i < context.scrolls; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await new Promise((r) => setTimeout(r, context.pauseMs)); } return { data: await page.evaluate(() => document.body.innerText) }; }",
          context: { scrolls: input.scrolls, pauseMs: input.pauseMs },
          ignoreRobotsTxt: input.ignoreRobotsTxt,
        });
        return { text };
      },
    }),
  ],
});

export default browserAdapter;
