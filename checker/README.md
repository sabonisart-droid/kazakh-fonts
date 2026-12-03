# kazakh-font-check

Reports which Kazakh letters a font file has, in all three scripts: Cyrillic (42 letters), Latin 2021 (31) and the Arabic-based töte script (34). The same rules as [kzfont.com](https://kzfont.com/en/checker/).

```sh
npm install
node check.mjs MyFont-Regular.ttf MyFont-Bold.otf
```

```
MyFont-Regular.ttf (MyFont Regular)
  ✓ Cyrillic   100%
    Latin 2021  96%  missing: Ū ū
    Töte         0%
```

## In CI

`--require` makes the command fail (exit code 1) when a script is not complete, so a font release cannot lose a Kazakh letter:

```sh
node check.mjs fonts/*.ttf --require cyrillic,latin2021
```

Scripts: `cyrillic`, `latin2021`, `arabic`. Add `--json` for machine-readable output. Exit code 2 means a file could not be read.

Supports `.ttf`, `.otf`, `.woff`, `.woff2` and `.ttc` (first font). License: MIT.
