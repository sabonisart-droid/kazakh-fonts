// Мәтінді шрифтпен PNG-ге салу (render_preview құралы): fontkit әріп пішіндерін береді, resvg суретке айналдырады.
import * as fontkit from "fontkit";
import { Resvg } from "@resvg/resvg-js";

const ARABIC = /[\u0600-\u06FF]/;
const MAX_SIDE = 4000;

/** Мәтіннің SVG суреті және шрифтте жоқ таңбалар. Жол ауысуы — \n; араб жазуы оңнан солға салынады. */
export function renderSvg(buffer, text, { size = 64, color = "#0a0a0a", background = "#ffffff", padding = 32 } = {}) {
  const parsed = fontkit.create(buffer);
  const font = parsed.fonts ? parsed.fonts[0] : parsed;
  const scale = size / font.unitsPerEm;
  const ascent = font.ascent * scale;
  const descent = -font.descent * scale;
  const lineGap = size * 0.3;
  const missing = [...new Set([...text.replace(/\s/g, "")].filter((ch) => !font.hasGlyphForCodePoint(ch.codePointAt(0))))];

  const lines = text.split("\n").map((line) => {
    const rtl = ARABIC.test(line);
    const run = font.layout(line, undefined, rtl ? "arab" : undefined, undefined, rtl ? "rtl" : "ltr");
    let x = 0;
    const glyphs = run.glyphs.map((g, i) => {
      const p = run.positions[i];
      const item = { d: g.path.toSVG(), x: x + p.xOffset, y: p.yOffset };
      x += p.xAdvance;
      return item;
    });
    return { glyphs, width: x * scale, rtl };
  });

  const width = Math.min(MAX_SIDE, Math.ceil(Math.max(...lines.map((l) => l.width)) + padding * 2));
  const lineHeight = ascent + descent + lineGap;
  const height = Math.min(MAX_SIDE, Math.ceil(padding * 2 + lines.length * lineHeight - lineGap));
  const paths = lines.flatMap((line, i) => {
    const baseline = padding + ascent + i * lineHeight;
    // Араб жолы оң жаққа тураланады
    const left = line.rtl ? width - padding - line.width : padding;
    return line.glyphs
      .filter((g) => g.d)
      .map((g) => `<path transform="translate(${(left + g.x * scale).toFixed(2)} ${(baseline - g.y * scale).toFixed(2)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${g.d}"/>`);
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${background}"/><g fill="${color}">${paths.join("")}</g></svg>`;
  return { svg, width, height, missing };
}

export function renderPng(buffer, text, options) {
  const { svg, width, height, missing } = renderSvg(buffer, text, options);
  return { png: new Resvg(svg).render().asPng(), width, height, missing };
}
