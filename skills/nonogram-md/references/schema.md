# Puzzle JSON

One book is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The title of the book. It runs in the head of every page. |
| `puzzles` | yes | list | 1 to 60 | The pictures. See below. |
| `subtitle` | no | text | 120 characters | A line under the title on the cover. |
| `author` | no | text | 80 characters | Who made the puzzles. |
| `intro` | no | text | 500 characters | Text for the cover, such as how to solve. A line break starts a new line. |
| `theme` | no | `mint`, `gazette`, `arcade`, `indigo` or `playroom` | | Default `mint`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `letter` or `a5` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `cover` | no | true or false | | Default false. Adds a cover with the title, the intro and a contents list. |
| `perPage` | no | 1, 2 or 4 | | Default 1. The most puzzles on one page. A large puzzle still gets its own page. |
| `solutions` | no | `end`, `back` or `none` | | Default `end`. `back` puts each solutions page after its puzzle page. |
| `labels` | no | object | 30 characters each | The words the engine prints: `puzzle`, `solution`, `solutions`, `contents`, `colours`. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## A puzzle

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The name of the picture, up to 60 characters. |
| `grid` | yes | The picture: up to 30 text rows of up to 30 characters. Every row has the same length. |
| `palette` | no | For a colour puzzle: up to 6 colours. The key is the character used in the grid. |

In `grid`, `#` is a filled cell. `.` (or a space) is an empty cell. With a `palette`, use the palette keys in place of `#`.

A palette value is a hex colour, or an object with `colour` and an optional `name` (up to 20 characters):

```json
"palette": { "o": { "colour": "#f47b20", "name": "Orange" }, "k": "#22272b" }
```

## What validate proves

`validate` checks the shape of the file, then solves every puzzle from its clues alone. It uses a line solver and backtracking. A puzzle passes only when it has exactly one solution. Otherwise validate fails and names the rows and columns where a second picture differs. It warns when a clue would print smaller than the paper allows.

## Example

```json
{
  "title": "Rainy Day Puzzles",
  "author": "Made for Class 3",
  "theme": "playroom",
  "cover": true,
  "perPage": 4,
  "solutions": "end",
  "puzzles": [
    { "title": "Heart", "grid": [".#.#.", "#####", "#####", ".###.", "..#.."] }
  ]
}
```
