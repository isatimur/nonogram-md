# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `nonogram-md` for Claude Code, Cursor, Codex and other agents. The skill drafts pictures as text grids, validates them, shows theme previews and renders the book.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- A line solver with backtracking. Every puzzle must have exactly one solution; validate names the rows and columns of any second solution.
- Colour nonograms with a palette of up to six colours, grids up to 30x30, and clue areas that grow to fit the longest clue.
- Print-ready HTML for A4, US Letter and A5, with a cover, contents, solutions at the end or after each puzzle, and guide lines every five cells.
- Five themes: `mint`, `gazette`, `arcade`, `indigo` and `playroom`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu, translatable labels, and escaped user text.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/nonogram-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/nonogram-md/releases/tag/v0.1.0
