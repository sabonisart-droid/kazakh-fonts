// Қазақ тілінің үш жазуы және кирилл → латын 2021 аудармасы.
// Түпнұсқасы: site/src/lib/kazakh.ts. Пакет бөлек жарияланатындықтан көшірме; сәйкестігін test/kazakh.test.js тексереді.
const CYRL_UPPER = "АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ";
const LATN_UPPER = "AÄBDEFGĞHIİJKLMNÑOÖPQRSŞTUŪÜVYZ";
const LATN_LOWER = "aäbdefgğhıijklmnñoöpqrsştuūüvyz";

/** API кілттері бойынша жазулар: cyrillic, latin2021, arabic. */
export const SCRIPTS = {
  cyrillic: CYRL_UPPER + CYRL_UPPER.toLowerCase(),
  latin2021: LATN_UPPER + LATN_LOWER,
  arabic: "اٵبۆگعدەجزيكقلمنڭوٶپرستۋۇٷفحھچشىٸء",
};

export function coverage(codePoints) {
  return Object.fromEntries(
    Object.entries(SCRIPTS).map(([key, chars]) => {
      const list = [...chars];
      const missing = list.filter((ch) => !codePoints.has(ch.codePointAt(0)));
      // floor: 100% тек бәрі түгел болғанда ғана шығады
      return [key, { percent: Math.floor(((list.length - missing.length) / list.length) * 100), missing }];
    }),
  );
}

// shortcut: ё ц ч щ ъ ь э ю я әліпбиде жоқ — кірме сөздердің әдеттегі ережесі; ресми емле бекігенде түзету
const TO_LATIN = {
  а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "ğ", д: "d", е: "e", ё: "io", ж: "j", з: "z",
  и: "i", й: "i", к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ñ", о: "o", ө: "ö", п: "p",
  р: "r", с: "s", т: "t", у: "u", ұ: "ū", ү: "ü", ф: "f", х: "h", һ: "h", ц: "ts", ч: "ch",
  ш: "ş", щ: "şş", ъ: "", ы: "y", і: "ı", ь: "", э: "e", ю: "iu", я: "ia",
};
const LATIN_UPPER = { ı: "I", i: "İ" };
const isUpper = (ch) => !!ch && ch !== ch.toLowerCase();
const upper = (s) => [...s].map((c) => LATIN_UPPER[c] ?? c.toUpperCase()).join("");

export function toLatin(text) {
  const chars = [...text];
  return chars
    .map((ch, i) => {
      const lower = ch.toLowerCase();
      const out = TO_LATIN[lower];
      if (out === undefined) return ch;
      if (ch === lower || !out) return out;
      const allCaps = isUpper(chars[i + 1]) || isUpper(chars[i - 1]);
      return allCaps ? upper(out) : upper(out[0]) + out.slice(1);
    })
    .join("");
}
