#!/usr/bin/env node
// Қолданылуы: kazakh-font-check <файл...> [--require cyrillic,latin2021] [--json]
// Шығу коды: 0 — бәрі дұрыс, 1 — талап етілген жазуда әріп жетпейді, 2 — файл оқылмады.
import { readFile } from "node:fs/promises";
import * as fontkit from "fontkit";
import { SCRIPTS, coverage } from "./coverage.mjs";

const args = process.argv.slice(2);
const json = args.includes("--json");
const reqAt = args.indexOf("--require");
const required = reqAt >= 0 ? (args[reqAt + 1] ?? "").split(",").filter(Boolean) : [];
const files = args.filter((a, i) => !a.startsWith("--") && (reqAt < 0 || i !== reqAt + 1));

for (const id of required) {
  if (!SCRIPTS[id]) {
    console.error(`Unknown script "${id}". Use: ${Object.keys(SCRIPTS).join(", ")}`);
    process.exit(2);
  }
}
if (files.length === 0) {
  console.error("Usage: kazakh-font-check <font.ttf|otf|woff|woff2...> [--require cyrillic,latin2021,arabic] [--json]");
  process.exit(2);
}

let code = 0;
const results = [];
for (const file of files) {
  try {
    const parsed = fontkit.create(await readFile(file));
    const font = "fonts" in parsed ? parsed.fonts[0] : parsed; // .ttc жинағы — бірінші шрифт
    const set = new Set(font.characterSet);
    const cov = coverage((cp) => set.has(cp));
    const failed = required.filter((id) => cov[id].percent < 100);
    if (failed.length) code = Math.max(code, 1);
    results.push({ file, name: font.fullName, coverage: cov, failed });
  } catch (err) {
    code = 2;
    results.push({ file, error: err.message });
  }
}

if (json) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const r of results) {
    if (r.error) {
      console.log(`${r.file}: cannot read (${r.error})`);
      continue;
    }
    console.log(`${r.file} (${r.name})`);
    for (const [id, c] of Object.entries(r.coverage)) {
      const mark = r.failed.includes(id) ? "✗" : c.percent === 100 ? "✓" : " ";
      // 0%-да бүкіл әліпбиді тізу пайдасыз: жазу мүлде жоқ
      const miss = c.missing.length && c.percent > 0 ? `  missing: ${c.missing.join(" ")}` : "";
      console.log(`  ${mark} ${SCRIPTS[id].name.padEnd(10)} ${String(c.percent).padStart(3)}%${miss}`);
    }
  }
}
process.exit(code);
