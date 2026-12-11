# nonogram-md

[![CI](https://github.com/isatimur/nonogram-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/nonogram-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/nonogram-md)](https://github.com/isatimur/nonogram-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-22272b)](https://isatimur.github.io/nonogram-md/)

Draw a picture in text, get a nonogram puzzle that reveals it.

![A nonogram puzzle page and its solved page on a desk](site/og.png)

nonogram-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/nonogram-md/

## What it does

- Reads pictures drawn as text grids: `#` is a filled cell, `.` is an empty one. Up to 30x30, with an optional colour palette.
- Writes the row and column clues, sizes the clue area to fit the longest clue, and draws guide lines every five cells.
- Proves that every puzzle has exactly one solution, with a line solver and backtracking. When it has several, validate fails and names the rows and columns that differ.
- Renders puzzle pages, a puzzle book with a cover and contents, and a solutions section that shows the revealed picture.
- Ships five themes, each with its own typefaces and palette, on A4, US Letter or A5.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/nonogram-md
/plugin install nonogram-md@nonogram-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/nonogram-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/nonogram-md render book.json --out book.html
```

## Ask your agent

> Make a puzzle book for my daughter's class: ten small pictures of animals and fruit, 5x5 and 10x10, with the solutions at the back.

The skill will:

1. Ask for the details it does not have yet.
2. Draw each picture as a text grid in a small JSON file.
3. Validate it, and fix every puzzle that has more than one solution.
4. Show the first puzzle in three themes, so you can pick one.
5. Render the book and open it for you to print.

## The input

```json
{
  "title": "Rainy Day Puzzles",
  "cover": true,
  "theme": "playroom",
  "puzzles": [
    { "title": "Heart", "grid": [".#.#.", "#####", "#####", ".###.", "..#.."] }
  ]
}
```

For a colour puzzle, add a `palette` and use its keys in the grid. See [examples/fox.json](examples/fox.json).

## Themes

| Theme | Look |
| --- | --- |
| `mint` | JetBrains Mono, mint row bands, graphite ink. The default. |
| `gazette` | Broadsheet serif on newsprint, with fine rules. |
| `arcade` | Pixel headings, cobalt ink and a yellow highlight. |
| `indigo` | A quiet Mincho serif in indigo ink, with a vermilion seal. |
| `playroom` | Round letters and bright blocks, made for children. |

See them rendered on the [website](https://isatimur.github.io/nonogram-md/#themes). More in [skills/nonogram-md/references/themes.md](skills/nonogram-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/nonogram-md.mjs <command>`.

```text
nonogram-md validate <book.json>
nonogram-md render   <book.json> [--theme mint|gazette|arcade|indigo|playroom] [--paper a4|letter|a5] [--out book.html]
nonogram-md preview  <book.json> [--themes a,b,c] [--out previews.html]
nonogram-md pdf      <book.html> [--out book.pdf]    # only when Playwright is installed
nonogram-md themes
```

The input format is in [skills/nonogram-md/references/schema.md](skills/nonogram-md/references/schema.md) and [schema/nonogram-md.schema.json](schema/nonogram-md.schema.json). The examples in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, solver, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on its pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
