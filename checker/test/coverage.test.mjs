import test from "node:test";
import assert from "node:assert/strict";
import { SCRIPTS, coverage } from "../coverage.mjs";

const all = (id) => new Set([...SCRIPTS[id].letters].map((c) => c.codePointAt(0)));

test("alphabets have the documented sizes", () => {
  assert.equal([...SCRIPTS.cyrillic.letters].length, 84); // 42 letters, upper and lower case
  assert.equal([...SCRIPTS.latin2021.letters].length, 62); // 31 letters
  assert.equal([...SCRIPTS.arabic.letters].length, 34);
});

test("a font with every Cyrillic letter but no Ū gets 100 and 96", () => {
  const cyr = all("cyrillic");
  const lat = all("latin2021");
  lat.delete("Ū".codePointAt(0));
  lat.delete("ū".codePointAt(0));
  const c = coverage((cp) => cyr.has(cp) || lat.has(cp));
  assert.equal(c.cyrillic.percent, 100);
  assert.equal(c.latin2021.percent, 96);
  assert.deepEqual(c.latin2021.missing, ["Ū", "ū"]);
  assert.equal(c.arabic.percent, 0);
});
