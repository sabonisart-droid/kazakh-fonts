# @kzfont/mcp

MCP server for [KZfont](https://kzfont.com): lets Claude, Cursor, VS Code and other AI assistants find, check and embed fonts that fully support the Kazakh language — Cyrillic (42 letters), Latin 2021 (31 letters) and the Arabic-based töte script (34 characters).

Coverage is computed from each font file, letter by letter. All fonts are open-license.

## Tools

| Tool | What it does |
| --- | --- |
| `search_fonts` | Find fonts by script coverage, category and name |
| `get_font` | Styles, woff2 URLs, variable axes, OpenType features, license, coverage |
| `check_kazakh_support` | Which Kazakh letters a catalog font — or a local `.ttf/.otf/.woff/.woff2` file — has. Local files are read on your machine and never uploaded |
| `get_embed_code` | Ready code for HTML, CSS, Tailwind v4, Next.js (`next/font/local`) or self-hosting |
| `suggest_pairing` | Body fonts that pair with a heading font, with ready CSS |
| `transliterate` | Kazakh Cyrillic → Latin 2021 |
| `render_preview` | Draws text in a catalog font as a PNG image (social post, logo); töte lines right to left; lists missing letters |

## Setup

Claude Code:

```sh
claude mcp add kzfont -- npx -y @kzfont/mcp
```

Claude Desktop (`claude_desktop_config.json`) and Cursor (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "kzfont": { "command": "npx", "args": ["-y", "@kzfont/mcp"] }
  }
}
```

VS Code (`.vscode/mcp.json`):

```json
{
  "servers": {
    "kzfont": { "type": "stdio", "command": "npx", "args": ["-y", "@kzfont/mcp"] }
  }
}
```

## Example requests

- "Add a geometric sans font that supports Kazakh Cyrillic and Latin 2021 to my Next.js project."
- "Does `./fonts/Brand.otf` have every Kazakh letter?"
- "Suggest a body font for Playfair Display, Kazakh Cyrillic."

## Configuration

`KZFONT_API` overrides the data source (default `https://kzfont.com/api/v1`), for example to test against a local build.

Data comes from the public KZfont JSON API: `https://kzfont.com/api/v1/fonts.json`. No key, no account.
