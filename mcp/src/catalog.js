// KZfont каталогына қатынас: ашық JSON API-ден оқиды, жадта сақтайды.
import { readFile } from "node:fs/promises";
import * as fontkit from "fontkit";
import { coverage } from "./kazakh.js";

// KZFONT_API — сынақ үшін басқа мекенжай (мысалы, жергілікті http://127.0.0.1:3211/api/v1)
export const API = (process.env.KZFONT_API ?? "https://kzfont.com/api/v1").replace(/\/$/, "");
const SITE = API.replace(/\/api\/v1$/, "");
const CACHE_MS = 60 * 60 * 1000;

let listCache = { at: 0, data: null };
const detailCache = new Map();

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`KZfont API ${res.status} for ${url}`);
  return (await res.json()).data;
}

export async function listFonts() {
  if (!listCache.data || Date.now() - listCache.at > CACHE_MS) {
    listCache = { at: Date.now(), data: await getJson(`${API}/fonts.json`) };
  }
  return listCache.data;
}

/** «Montserrat», «montserrat» не «PT Sans» → slug. */
export const slugOf = (nameOrSlug) => String(nameOrSlug).toLowerCase().replace(/[^a-z0-9]/g, "");

export async function getFont(nameOrSlug) {
  const slug = slugOf(nameOrSlug);
  if (!/^[a-z0-9]{1,64}$/.test(slug)) return null;
  if (!detailCache.has(slug)) detailCache.set(slug, await getJson(`${API}/fonts/${slug}.json`));
  return detailCache.get(slug);
}

const SCRIPT_KEYS = ["cyrillic", "latin2021", "arabic"];

/** Каталогтан шрифт іздеу: керекті жазуларды толық (не minCoverage) қолдайтындар, танымалдығы бойынша. */
export async function searchFonts({ scripts = ["cyrillic"], category, query, minCoverage = 100, limit = 10 } = {}) {
  const needle = query ? slugOf(query) : "";
  return (await listFonts())
    .filter((f) => scripts.every((s) => f.coverage[s] >= minCoverage))
    .filter((f) => !category || f.category === category)
    .filter((f) => !needle || slugOf(f.name).includes(needle) || slugOf(f.designer ?? "").includes(needle))
    .slice(0, limit)
    .map((f) => ({ name: f.name, slug: f.slug, category: f.category, license: f.license, variable: f.variable, coverage: f.coverage, css: f.css, page: f.page }));
}

/** Жергілікті шрифт файлын тексеру (ttf, otf, woff, woff2). Файл ешқайда жіберілмейді. */
export async function checkFile(path) {
  const parsed = fontkit.create(await readFile(path));
  const font = parsed.fonts ? parsed.fonts[0] : parsed;
  const result = coverage(new Set(font.characterSet));
  // preferredFamily (name ID 16): айнымалы шрифтте familyName әдепкі стильді қосып жібереді («Manrope ExtraLight»)
  return { name: font.getName?.("preferredFamily") || font.familyName || font.fullName, coverage: result };
}

/** CSS-тегі қосалқы жалпы шрифт: санатқа сай. */
export const genericOf = (category) =>
  category === "serif" ? "serif" : category === "mono" ? "monospace" : category === "hand" ? "cursive" : "sans-serif";

/** Жауапты қысқарту: 0% — «қолдамайды», 100% — тізімсіз, аралығы — жоқ таңбалармен. */
export const compactCoverage = (coverage) =>
  Object.fromEntries(
    Object.entries(coverage).map(([key, c]) => [
      key,
      c.percent === 0 ? { percent: 0, supported: false } : c.percent === 100 ? { percent: 100 } : { percent: c.percent, missing: c.missing },
    ]),
  );

const CONTRAST = { sans: ["serif"], serif: ["sans"], display: ["sans", "serif"], hand: ["sans"], mono: ["sans"] };

/** Жұптау: тақырып шрифтіне мәтін шрифтін ұсыну — басқа санаттан, сол жазуларды толық қолдайтын, танымалдары. */
export async function suggestPairing(nameOrSlug, scripts = ["cyrillic"]) {
  const head = await getFont(nameOrSlug);
  if (!head) return null;
  const wanted = CONTRAST[head.category] ?? ["sans"];
  const bodies = (await listFonts())
    .filter((f) => f.slug !== head.slug && wanted.includes(f.category) && scripts.every((s) => f.coverage[s] === 100))
    .slice(0, 3);
  return {
    heading: { name: head.name, category: head.category, css: head.css },
    body: bodies.map((f) => ({ name: f.name, category: f.category, css: f.css })),
    css: bodies[0]
      ? `@import url("${head.css}");\n@import url("${bodies[0].css}");\n\nh1, h2, h3 { font-family: "${head.name}", ${genericOf(head.category)}; }\nbody { font-family: "${bodies[0].name}", ${genericOf(bodies[0].category)}; }`
      : null,
  };
}

/** Фреймворкке арналған қосу коды. */
export function embedCode(font, framework = "html") {
  const token = font.slug.replace(/[^a-z0-9]/g, "");
  const generic = genericOf(font.category);
  const use = `font-family: "${font.name}", ${generic};`;
  const variable = font.styles.find((s) => s.weight.includes(" "));
  const main = variable ?? font.styles.find((s) => s.style === "normal") ?? font.styles[0];
  const file = main.woff2.split("/").pop();
  switch (framework) {
    case "css":
      return `@import url("${font.css}");\n\nbody { ${use} }`;
    case "tailwind":
      return `@import url("${font.css}");\n@import "tailwindcss";\n\n@theme {\n  --font-${token}: "${font.name}", ${generic};\n}\n\n/* <p class="font-${token}">…</p> */`;
    case "nextjs":
      return `// Download ${main.woff2} into app/fonts/\n// app/layout.tsx\nimport localFont from "next/font/local";\n\nconst ${token} = localFont({ src: "./fonts/${file}", weight: "${main.weight}", display: "swap" });\n\n// <html className={${token}.className}>`;
    case "self-host":
      return `/* Download ${main.woff2} into /fonts/ */\n@font-face {\n  font-family: "${font.name}";\n  src: url("/fonts/${file}") format("woff2");\n  font-weight: ${main.weight};\n  font-display: swap;\n}\n\nbody { ${use} }`;
    default:
      return `<link rel="stylesheet" href="${font.css}">\n\n<style>\n  body { ${use} }\n</style>`;
  }
}

export { SCRIPT_KEYS, SITE };
