# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-25

### Documentation

- The README opens with a video of a real run: one sentence, the script the agent writes, and the result.

### Fixed

- The skill, its references and the README described the note-card template this project started from. They now describe the quiz pack: the Markdown format, the five themes and the real commands. Agents now find the skill when someone asks for a quiz.
- The README images point at files that exist.

### Added

- Tests that check every link in the docs, every quiz the docs show, and the theme names.

## [0.1.0] - 2026-12-11

First release.

### Added

- Agent skill `quiz-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML for A6, A4 and US Letter. The text shrinks to fit one page.
- Two themes: `ruled` and `signal`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/quiz-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/quiz-md/releases/tag/v0.1.0
