// Шрифттегі қазақ әріптерін санау (KZfont сайтындағы есеппен бірдей: src/lib/kazakh.ts)
import alphabets from "./alphabets.json" with { type: "json" };

export const SCRIPTS = alphabets.scripts;

/** has(codePoint) → әр жазу бойынша пайыз (төмен қарай дөңгелектенеді) және жоқ таңбалар. */
export function coverage(has) {
  const out = {};
  for (const [id, { letters }] of Object.entries(SCRIPTS)) {
    const chars = [...letters];
    const missing = chars.filter((ch) => !has(ch.codePointAt(0)));
    out[id] = { percent: Math.floor(((chars.length - missing.length) / chars.length) * 100), missing };
  }
  return out;
}
