import test from "node:test";
import assert from "node:assert/strict";
import { SCRIPTS, coverage, toLatin } from "../src/kazakh.js";
import { compactCoverage, embedCode, slugOf } from "../src/catalog.js";
import * as site from "../../src/lib/kazakh.ts";

test("alphabets match the site's source of truth", () => {
  assert.equal(SCRIPTS.cyrillic, site.SCRIPTS.cyrl);
  assert.equal(SCRIPTS.latin2021, site.SCRIPTS.latn);
  assert.equal(SCRIPTS.arabic, site.SCRIPTS.arab);
});

test("transliteration matches the site", () => {
  const sample = "Білекті бірді жығады, ЧАЙ, Щетка, Юля, Ине, Қазақстан";
  assert.equal(toLatin(sample), site.toLatin(sample));
});

test("coverage lists missing letters and never rounds up", () => {
  const all = new Set([...SCRIPTS.cyrillic].map((c) => c.codePointAt(0)));
  all.delete("Ң".codePointAt(0));
  const result = coverage(all);
  assert.deepEqual(result.cyrillic.missing, ["Ң"]);
  assert.equal(result.cyrillic.percent, 98);
  assert.equal(result.arabic.percent, 0);
});

test("compact coverage hides noise for full and unsupported scripts", () => {
  const c = compactCoverage({
    cyrillic: { percent: 100, missing: [] },
    latin2021: { percent: 96, missing: ["Ñ", "ñ"] },
    arabic: { percent: 0, missing: ["ا"] },
  });
  assert.deepEqual(c, { cyrillic: { percent: 100 }, latin2021: { percent: 96, missing: ["Ñ", "ñ"] }, arabic: { percent: 0, supported: false } });
});

test("font names normalise to slugs", () => {
  assert.equal(slugOf("PT Sans"), "ptsans");
  assert.equal(slugOf("Source Sans 3"), "sourcesans3");
});

test("embed code uses the CSS URL and the font's own name", () => {
  const font = {
    category: "sans",
    slug: "onest",
    name: "Onest",
    css: "https://kzfont.com/css/onest.css",
    styles: [{ weight: "100 900", style: "normal", woff2: "https://kzfont.com/fonts/onest/Onest-wght.woff2" }],
  };
  assert.match(embedCode(font, "html"), /<link rel="stylesheet" href="https:\/\/kzfont.com\/css\/onest.css">/);
  assert.match(embedCode(font, "nextjs"), /src: "\.\/fonts\/Onest-wght\.woff2", weight: "100 900"/);
  assert.match(embedCode(font, "tailwind"), /--font-onest: "Onest"/);
});
