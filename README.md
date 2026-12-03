# Kazakh fonts — KZfont

Open-license fonts checked letter by letter for the Kazakh language in all three scripts: **Cyrillic** (42 letters), **Latin 2021** (31 letters) and the Arabic-based **töte** script (34 characters).

**225 font families**, 206 with every Kazakh Cyrillic letter, 201 with full Cyrillic and Latin 2021. Browse and test them at **[kzfont.com](https://kzfont.com)**.

> Қазақ тілін үш жазуда (кирилл, латын 2021, төте) әріп-әріппен тексерілген ашық лицензиялы шрифттер. Каталог: [kzfont.com/kk](https://kzfont.com/kk/).
> Шрифты с открытой лицензией, проверенные по всем казахским буквам. Каталог: [kzfont.com/ru](https://kzfont.com/ru/).

## Why

Many popular fonts have Cyrillic but lack **Ә Ғ Қ Ң Ө Ұ Ү Һ І**. Browsers then draw those letters with another font, and Kazakh words look broken. Every percentage here is computed from the font file itself.

## Use a font on a website

One line, no sign-up, no API key. The files hold only the Kazakh scripts and basic Latin, so they are small.

```html
<link rel="stylesheet" href="https://kzfont.com/css/montserrat.css">
<style>
  body { font-family: "Montserrat", sans-serif; }
</style>
```

Replace `montserrat` with any slug from [FONTS.md](FONTS.md) or [data/fonts.json](data/fonts.json).

## Popular fonts with full Cyrillic and Latin 2021

| Font | Category | Cyrillic | Latin 2021 | Töte | License |
| --- | --- | ---: | ---: | ---: | --- |
| [Roboto](https://kzfont.com/en/fonts/roboto/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Open Sans](https://kzfont.com/en/fonts/opensans/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Google Sans](https://kzfont.com/en/fonts/googlesans/) | sans | **100%** | **100%** | **100%** | OFL-1.1 |
| [Inter](https://kzfont.com/en/fonts/inter/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Montserrat](https://kzfont.com/en/fonts/montserrat/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Oswald](https://kzfont.com/en/fonts/oswald/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Roboto Condensed](https://kzfont.com/en/fonts/robotocondensed/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Arimo](https://kzfont.com/en/fonts/arimo/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Roboto Mono](https://kzfont.com/en/fonts/robotomono/) | mono | **100%** | **100%** | — | OFL-1.1 |
| [Noto Sans](https://kzfont.com/en/fonts/notosans/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Playfair Display](https://kzfont.com/en/fonts/playfairdisplay/) | serif | **100%** | **100%** | — | OFL-1.1 |
| [Nunito Sans](https://kzfont.com/en/fonts/nunitosans/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Raleway](https://kzfont.com/en/fonts/raleway/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Nunito](https://kzfont.com/en/fonts/nunito/) | sans | **100%** | **100%** | — | OFL-1.1 |
| [Roboto Slab](https://kzfont.com/en/fonts/robotoslab/) | serif | **100%** | **100%** | — | Apache-2.0 |
| [Rubik](https://kzfont.com/en/fonts/rubik/) | sans | **100%** | **100%** | 70% | OFL-1.1 |
| [Ubuntu](https://kzfont.com/en/fonts/ubuntu/) | sans | **100%** | **100%** | — | UFL-1.0 |
| [Lora](https://kzfont.com/en/fonts/lora/) | serif | **100%** | **100%** | — | OFL-1.1 |
| [Merriweather](https://kzfont.com/en/fonts/merriweather/) | serif | **100%** | **100%** | — | OFL-1.1 |
| [Mulish](https://kzfont.com/en/fonts/mulish/) | sans | **100%** | **100%** | — | OFL-1.1 |

The full list of 225 families: **[FONTS.md](FONTS.md)**.

## Data

| File | What it is |
| --- | --- |
| [data/fonts.json](data/fonts.json) | Every family: coverage per script, missing letters, license, CSS URL |
| [data/fonts.csv](data/fonts.csv) | The same as a spreadsheet |
| [data/kazakh-alphabets.json](data/kazakh-alphabets.json) | The exact letter sets used for checking |

Live JSON API: `https://kzfont.com/api/v1/fonts.json` and `https://kzfont.com/api/v1/fonts/<slug>.json`.

## Check your own font

[checker/](checker/) is a command-line tool that reports which Kazakh letters a font file has. Use it in CI to make sure a font release keeps every letter:

```sh
cd checker && npm install
node check.mjs MyFont.ttf --require cyrillic,latin2021
```

In the browser: [kzfont.com/en/checker](https://kzfont.com/en/checker/) (files are never uploaded).

## For AI assistants

- [mcp/](mcp/) — MCP server: search fonts, check Kazakh support, get embed code, transliterate.
- [https://kzfont.com/llms.txt](https://kzfont.com/llms.txt) — short guide for AI tools.
- [https://kzfont.com/en/ai/](https://kzfont.com/en/ai/) — rules for AGENTS.md, CLAUDE.md, Cursor and Copilot so the AI always picks fonts with every Kazakh letter.

## Licenses

- Code (checker, MCP server): MIT, see [LICENSE](LICENSE).
- Data (`data/`): CC BY 4.0 — credit “KZfont (kzfont.com)”, see [data/LICENSE](data/LICENSE).
- The fonts themselves keep their own open licenses (SIL OFL, Apache 2.0, UFL, CC BY-SA), listed per font.

Found a font with a mistake, or want to add one? Open an issue.
