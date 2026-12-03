import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { renderPng, renderSvg } from "../src/render.js";

// Сайттың жиналған шрифттері бар болса ғана (site/public/fonts): бөлек репозиторийде тест өткізіледі
const FIRAGO = new URL("../../public/fonts/firago/FiraGO-400.woff2", import.meta.url);
const JOST = new URL("../../public/fonts/jost/Jost-wght.woff2", import.meta.url);
const have = async (u) => access(u).then(() => true, () => false);

test("renders Kazakh Cyrillic, Latin and töte to a PNG", async (t) => {
  if (!(await have(FIRAGO))) return t.skip("site fonts not built");
  const { png, width, height, missing } = renderPng(await readFile(FIRAGO), "Қазақстан\nQazaqstan\nقازاقستان", { size: 48 });
  assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.ok(width > 200 && height > 150, `${width}×${height}`);
  assert.deepEqual(missing, []);
});

test("reports letters the font lacks", async (t) => {
  if (!(await have(JOST))) return t.skip("site fonts not built");
  const { missing, svg } = renderSvg(await readFile(JOST), "Әке мен Қала", { size: 32 });
  assert.deepEqual(missing, ["Ә", "Қ"]);
  assert.match(svg, /^<svg /);
});
