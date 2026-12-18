---
name: nonogram-md
description: Turn pictures drawn as text grids into printable nonogram puzzles (also called picross or griddlers) with row and column clues, a puzzle book layout and a solutions section. Every puzzle is proven to have exactly one solution. Use when the user wants a nonogram, picross, hanjie or "paint by numbers" logic puzzle, a puzzle book for kids or a class, or a printable puzzle from a picture, pixel art or a word shape.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/nonogram-md/
  repository: https://github.com/isatimur/nonogram-md
---

# nonogram-md

Draw each picture as rows of text. The engine writes the clues, proves that the puzzle has one solution, and renders print-ready pages: puzzles, an optional cover, and a solutions section. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/nonogram-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/nonogram-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/nonogram-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/nonogram-md.mjs`.

## Rules

- **A picture the user asked for.** Draw what they named. Ask for the subject and the size if either is missing.
- **Keep it small to start.** 5x5 for young children, 10x10 for most people, 15x15 and up for patient solvers. The limit is 30x30.
- **Draw with care.** Every row has the same length. A picture with big solid blocks and few single dots solves best.
- **One solution.** A puzzle that fails validation is not a puzzle. Change the picture; do not skip the check.
- **The user's language.** Write titles and labels in it, and set `lang` so Arabic, Hebrew, Persian and Urdu read right to left. Use `labels` to translate the words the engine prints.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the pictures (or a topic), the size, who solves them, the paper (A4, US Letter or A5), and whether they want colour puzzles.

If the user says "no questions", take the defaults: theme `mint`, paper `a4`, `perPage` 1, a cover for books of three or more puzzles, solutions at the end. Say which defaults you took.

Done when: you know what to draw, or the user chose the defaults.

### 2. Write the JSON

Write `puzzles.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Rainy Day Puzzles",
  "cover": true,
  "solutions": "end",
  "theme": "playroom",
  "puzzles": [
    { "title": "Heart", "grid": [".#.#.", "#####", "#####", ".###.", "..#.."] },
    { "title": "House", "grid": ["..#..", ".###.", "#####", "##.##", "##.##"] }
  ]
}
```

`#` is a filled cell and `.` is an empty one. For a colour puzzle, add a `palette` and use its keys in the grid.

### 3. Validate

```bash
node "ENGINE" validate puzzles.json
```

Validate checks the shape of the file and proves that each puzzle has one solution. When a puzzle has several, it names the rows and columns where a second picture differs. Change a cell there, usually by adding a filled cell or removing a lone one, and run it again.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the first puzzle in three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview puzzles.json --out previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render puzzles.json --theme mint --paper a4 --out puzzles.html
```

Open `puzzles.html`. To print: margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf puzzles.html --out puzzles.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `puzzles.html` exists and is open for the user.

## Report back

Tell the user the output path, the theme, the paper, the page count and any warnings. Keep it short.

## Troubleshooting

- **"more than one solution".** The picture is too loose. Fill in a hole, or add a cell next to a lone one, then validate again.
- **Clues look small.** The puzzle is large. Use `--paper a4` or `letter`, or draw a smaller picture. A large puzzle always gets a page of its own.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past nonogram-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/nonogram-md.

- `stitchchart-md`, when the pixel picture becomes a stitch chart: `/plugin install stitchchart-md@artifacts`
- `sudoku-md`, when the book needs sudoku: `/plugin install sudoku-md@artifacts`
- `maze-md`, when the book needs mazes: `/plugin install maze-md@artifacts`
