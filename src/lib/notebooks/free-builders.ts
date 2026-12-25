/**
 * Free, self-contained builders for a comic and a site made from a notebook's
 * sources. The outline comes from NotebookLM's own grounded chat, and the HTML
 * is rendered here with no image, site or other paid API.
 */

export interface ComicPanel {
  scene: string;
  caption?: string;
  dialogue: { speaker: string; text: string }[];
}

export interface SiteSection {
  heading: string;
  body: string[];
}

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const PALETTE = ["#fde68a", "#bfdbfe", "#fbcfe8", "#bbf7d0", "#fed7aa", "#ddd6fe"];

/** Pull the first JSON object out of a chat answer and check its shape. */
export function extractJson(answer: string): unknown {
  const start = answer.indexOf("{");
  const end = answer.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Answer did not contain a JSON object.");
  return JSON.parse(answer.slice(start, end + 1));
}

export function parseComicOutline(value: unknown): { title: string; panels: ComicPanel[] } {
  const v = value as { title?: unknown; panels?: unknown };
  if (!v || typeof v.title !== "string" || !Array.isArray(v.panels)) {
    throw new Error('Comic outline must be {"title": string, "panels": [...]}.');
  }
  const panels = v.panels.slice(0, 8).map((p, i) => {
    const panel = p as Partial<ComicPanel>;
    if (typeof panel.scene !== "string") throw new Error(`Panel ${i + 1} is missing "scene".`);
    const dialogue = Array.isArray(panel.dialogue)
      ? panel.dialogue
          .filter((d) => d && typeof d.speaker === "string" && typeof d.text === "string")
          .slice(0, 4)
      : [];
    return {
      scene: panel.scene,
      ...(typeof panel.caption === "string" ? { caption: panel.caption } : {}),
      dialogue,
    };
  });
  if (panels.length === 0) throw new Error("Comic outline has no panels.");
  return { title: v.title, panels };
}

export function parseSiteOutline(value: unknown): { title: string; sections: SiteSection[] } {
  const v = value as { title?: unknown; sections?: unknown };
  if (!v || typeof v.title !== "string" || !Array.isArray(v.sections)) {
    throw new Error('Site outline must be {"title": string, "sections": [...]}.');
  }
  const sections = v.sections.slice(0, 12).map((s, i) => {
    const section = s as Partial<SiteSection>;
    if (typeof section.heading !== "string") throw new Error(`Section ${i + 1} is missing "heading".`);
    const body = Array.isArray(section.body) ? section.body.filter((b) => typeof b === "string") : [];
    return { heading: section.heading, body };
  });
  return { title: v.title, sections };
}

export function buildComicHtml(title: string, panels: ComicPanel[]): string {
  const cells = panels
    .map((panel, i) => {
      const bubbles = panel.dialogue
        .map(
          (d) =>
            `<div class="bubble"><span class="who">${esc(d.speaker)}</span>${esc(d.text)}</div>`,
        )
        .join("");
      const caption = panel.caption ? `<div class="caption">${esc(panel.caption)}</div>` : "";
      return `<figure class="panel" style="background:${PALETTE[i % PALETTE.length]}">
  <div class="num">${i + 1}</div>
  <div class="scene">${esc(panel.scene)}</div>
  ${caption}${bubbles}
</figure>`;
    })
    .join("\n");
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
body{margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#111827;padding:24px}
h1{text-align:center;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;max-width:1100px;margin:0 auto}
.panel{position:relative;border:4px solid #111827;border-radius:10px;padding:36px 14px 14px;margin:0;min-height:220px;display:flex;flex-direction:column;gap:10px}
.num{position:absolute;top:8px;left:10px;font-weight:700}
.scene{font-style:italic;color:#374151}
.caption{background:#111827;color:#fff;padding:6px 8px;font-size:14px}
.bubble{background:#fff;border:2px solid #111827;border-radius:14px;padding:8px 10px;font-size:15px;align-self:flex-start;max-width:90%}
.who{display:block;font-weight:700;font-size:12px;text-transform:uppercase;color:#4b5563}
</style></head>
<body><h1>${esc(title)}</h1><main class="grid">
${cells}
</main></body></html>`;
}

export function buildSiteHtml(title: string, sections: SiteSection[]): string {
  const nav = sections
    .map((s, i) => `<a href="#s${i}">${esc(s.heading)}</a>`)
    .join("");
  const body = sections
    .map(
      (s, i) =>
        `<section id="s${i}"><h2>${esc(s.heading)}</h2>${s.body.map((p) => `<p>${esc(p)}</p>`).join("")}</section>`,
    )
    .join("\n");
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
body{margin:0;font-family:system-ui,sans-serif;line-height:1.6;color:#111827;background:#fff}
header{background:#1e3a8a;color:#fff;padding:32px 24px}
header h1{margin:0 0 12px}
nav a{color:#bfdbfe;margin-right:16px;text-decoration:none}
main{max-width:820px;margin:0 auto;padding:24px}
section{margin-bottom:32px}
h2{border-bottom:2px solid #e5e7eb;padding-bottom:6px}
</style></head>
<body><header><h1>${esc(title)}</h1><nav>${nav}</nav></header>
<main>
${body}
</main></body></html>`;
}

export const COMIC_PROMPT = `Using only this notebook's sources, write a short comic about its topic. Reply with ONLY a JSON object, no prose, in this shape: {"title": string, "panels": [{"scene": string, "caption": string, "dialogue": [{"speaker": string, "text": string}]}]}. Use 4 to 6 panels. Keep each line short.`;

export const SITE_PROMPT = `Using only this notebook's sources, write a short one-page website about its topic. Reply with ONLY a JSON object, no prose, in this shape: {"title": string, "sections": [{"heading": string, "body": [string]}]}. Use 3 to 6 sections.`;
