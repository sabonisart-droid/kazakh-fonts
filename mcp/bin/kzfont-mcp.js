#!/usr/bin/env node
// KZfont MCP сервері (stdio): AI-ассистент қазақша шрифтті тауып, тексеріп, жобаға қоса алады.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { SCRIPT_KEYS, SITE, checkFile, compactCoverage, embedCode, getFont, searchFonts, suggestPairing } from "../src/catalog.js";
import { toLatin } from "../src/kazakh.js";
import { renderPng } from "../src/render.js";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const server = new McpServer({ name: "kzfont", version });

const text = (value) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] });
const fail = (message) => ({ isError: true, content: [{ type: "text", text: message }] });
const notFound = (name) => fail(`Font "${name}" is not in the KZfont catalog. Use search_fonts to find one.`);

const scriptsSchema = z
  .array(z.enum(SCRIPT_KEYS))
  .min(1)
  .default(["cyrillic"])
  .describe("Kazakh scripts the text uses: cyrillic, latin2021, arabic (töte)");

server.registerTool(
  "search_fonts",
  {
    title: "Search Kazakh fonts",
    description:
      "Find fonts in the KZfont catalog that support the Kazakh scripts you need. Results are sorted by popularity and include a one-line CSS URL.",
    inputSchema: {
      scripts: scriptsSchema,
      category: z.enum(["sans", "serif", "display", "hand", "mono"]).optional().describe("Font category"),
      query: z.string().max(80).optional().describe("Part of the font or designer name"),
      minCoverage: z.number().int().min(1).max(100).default(100).describe("Minimum coverage percent for every requested script"),
      limit: z.number().int().min(1).max(50).default(10),
    },
  },
  async (args) => text(await searchFonts(args)),
);

server.registerTool(
  "get_font",
  {
    title: "Get font details",
    description: "Full details of a KZfont font: styles and woff2 URLs, variable axes, OpenType features, license, and Kazakh coverage per script.",
    inputSchema: { font: z.string().min(1).max(80).describe("Font name or slug, e.g. Montserrat or ptsans") },
  },
  async ({ font }) => {
    const data = await getFont(font);
    return data ? text(data) : notFound(font);
  },
);

server.registerTool(
  "check_kazakh_support",
  {
    title: "Check Kazakh letter support",
    description:
      "Check which Kazakh letters a font has. Give either a catalog font name, or a path to a local .ttf/.otf/.woff/.woff2 file (read locally, never uploaded). Optionally pass letters to check, e.g. \"ҢҚ\".",
    inputSchema: {
      font: z.string().min(1).max(80).optional().describe("Catalog font name or slug"),
      path: z.string().min(1).optional().describe("Absolute path to a local font file"),
      letters: z.string().max(200).optional().describe("Specific characters to check"),
    },
  },
  async ({ font, path, letters }) => {
    if (!font && !path) return fail("Pass either font (catalog name) or path (local font file).");
    let name;
    let coverage;
    if (path) {
      try {
        ({ name, coverage } = await checkFile(path));
      } catch (err) {
        return fail(`Could not read the font file: ${err.message}`);
      }
    } else {
      const data = await getFont(font);
      if (!data) return notFound(font);
      name = data.name;
      coverage = Object.fromEntries(Object.keys(data.coverage).map((k) => [k, { percent: data.coverage[k], missing: data.missing[k] }]));
    }
    const result = { font: name, coverage: compactCoverage(coverage) };
    if (letters) {
      const missing = new Set(Object.values(coverage).flatMap((c) => c.missing));
      result.letters = Object.fromEntries([...new Set(letters)].map((ch) => [ch, missing.has(ch) ? "missing" : "present or not a Kazakh letter"]));
    }
    return text(result);
  },
);

server.registerTool(
  "get_embed_code",
  {
    title: "Get embed code",
    description: "Ready code to add a KZfont font to a project: plain HTML, CSS @import, Tailwind v4, Next.js (next/font/local) or self-hosted @font-face.",
    inputSchema: {
      font: z.string().min(1).max(80).describe("Font name or slug"),
      framework: z.enum(["html", "css", "tailwind", "nextjs", "self-host"]).default("html"),
    },
  },
  async ({ font, framework }) => {
    const data = await getFont(font);
    return data ? text(embedCode(data, framework)) : notFound(font);
  },
);

server.registerTool(
  "suggest_pairing",
  {
    title: "Suggest a body font",
    description: "Suggest body-text fonts to pair with a heading font, from a contrasting category, fully supporting the requested Kazakh scripts. Returns ready CSS.",
    inputSchema: { font: z.string().min(1).max(80).describe("Heading font name or slug"), scripts: scriptsSchema },
  },
  async ({ font, scripts }) => {
    const data = await suggestPairing(font, scripts);
    return data ? text(data) : notFound(font);
  },
);

server.registerTool(
  "transliterate",
  {
    title: "Kazakh Cyrillic to Latin 2021",
    description: "Convert Kazakh Cyrillic text to the 2021 Kazakh Latin alphabet (31 letters).",
    inputSchema: { text: z.string().min(1).max(10000) },
  },
  async ({ text: input }) => text(toLatin(input)),
);

const COLOR = /^#[0-9a-fA-F]{6}$/;
const fontFiles = new Map();

/** Шрифттің негізгі стилінің woff2 файлы (жадта сақталады). */
async function fontBuffer(data) {
  const style = data.styles.find((s) => s.style === "normal" && String(s.weight).split(" ").includes("400")) ?? data.styles.find((s) => s.style === "normal") ?? data.styles[0];
  // Сынақта (KZFONT_API басқа мекенжай) файл да сол жерден алынады
  const url = style.woff2.replace(/^https:\/\/kzfont\.com/, SITE);
  if (!fontFiles.has(url)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font file ${res.status}`);
    fontFiles.set(url, Buffer.from(await res.arrayBuffer()));
  }
  return fontFiles.get(url);
}

server.registerTool(
  "render_preview",
  {
    title: "Render text as an image",
    description:
      "Render text in a KZfont font as a PNG image, e.g. to preview a social media post or a logo. Use \n for new lines; Arabic-script (töte) lines are drawn right to left. Reports characters the font lacks.",
    inputSchema: {
      font: z.string().min(1).max(80).describe("Font name or slug"),
      text: z.string().min(1).max(300).describe("Text to draw"),
      size: z.number().int().min(12).max(200).default(72).describe("Font size in pixels"),
      color: z.string().regex(COLOR).default("#0a0a0a").describe("Text color, #rrggbb"),
      background: z.string().regex(COLOR).default("#ffffff").describe("Background color, #rrggbb"),
    },
  },
  async ({ font, text: input, size, color, background }) => {
    const data = await getFont(font);
    if (!data) return notFound(font);
    const { png, width, height, missing } = renderPng(await fontBuffer(data), input, { size, color, background });
    const note = missing.length
      ? `Rendered with ${data.name} (${width}×${height}). Missing in this font, shown empty: ${missing.join(" ")}. Pick a font with 100% coverage via search_fonts.`
      : `Rendered with ${data.name} (${width}×${height}). Page: ${data.page ?? ""}`;
    return { content: [{ type: "image", data: png.toString("base64"), mimeType: "image/png" }, { type: "text", text: note }] };
  },
);

await server.connect(new StdioServerTransport());
