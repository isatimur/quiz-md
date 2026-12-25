# quiz-md

[![CI](https://github.com/isatimur/quiz-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/quiz-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/quiz-md)](https://github.com/isatimur/quiz-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/quiz-md/)

Write your questions, get a pub-quiz pack to print.

![A sentence asks an agent for a space quiz; the agent writes quiz.md, and answer sheets, cue cards, an answer key and a scoreboard appear](docs/demo.gif)

One sentence in, a six-page quiz pack out. The video shows a real run, sped up.

```bash
npx skills add isatimur/quiz-md
```

| Answer sheet, for the teams | Cue card, for the host | Scoreboard |
| --- | --- | --- |
| ![A team answer sheet in the gameshow theme: a yellow Round 1 header, a team name box and ten numbered lines](site/shots/gameshow-sheet.jpg) | ![A host cue card in the tavern theme: questions with their answers in green on parchment](site/shots/tavern-cue.jpg) | ![A scoreboard in the ticket theme with a row for each team and a column for each round](site/shots/ticket-board.jpg) |

quiz-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/quiz-md/

## What it does

- Turns a Markdown list of questions into the whole pack: one answer sheet per round, host cue cards, an answer key and a scoreboard.
- Keeps the answers on the host pages. The team sheets never show them.
- Handles picture rounds, points per question, notes for the host and a tie-breaker.
- Ships five themes, on A4 or US Letter.
- Prints in your language, with right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/quiz-md
/plugin install quiz-md@quiz-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/quiz-md
```

## Ask your agent

> Make a ten-question pub quiz about space for a family night, ready to print.

The skill will:

1. Ask for the details it does not have yet, such as the number of teams.
2. Write the quiz as a Markdown file you can edit.
3. Validate it and fix every problem it finds.
4. Show the pack in every theme, so you can pick one.
5. Render the pack and open it for you to print.

Your questions keep your wording. When the agent writes the questions, it says so, and you check the answers before the night.

## Write it yourself

```markdown
---
title: The Lantern Arms Quiz Night
teams: 8
theme: tavern
---

## Round 1: Around the World

1. Which is the largest ocean on Earth?
   A: The Pacific Ocean
2. Name the two countries that share the Iberian Peninsula. (2 points)
   A: Spain and Portugal

## Tie-breaker

How many keys does a standard piano have?
A: 88
```

The full format is in [skills/quiz-md/references/schema.md](skills/quiz-md/references/schema.md). The quizzes in [examples/](examples/) are ready to print; their venues and hosts are fictional.

If quiz-md saves you an evening, a star helps other people find it.

## Themes

| | | |
| --- | --- | --- |
| ![Tavern theme answer sheet](site/shots/tavern-sheet.jpg) **tavern**: bottle green on parchment | ![Chalk theme answer sheet](site/shots/chalk-sheet.jpg) **chalk**: blackboard bands on white paper | ![Gameshow theme answer sheet](site/shots/gameshow-sheet.jpg) **gameshow**: navy and buzzer yellow |
| ![Gazette theme answer sheet](site/shots/gazette-sheet.jpg) **gazette**: broadsheet, black ink only | ![Ticket theme answer sheet](site/shots/ticket-sheet.jpg) **ticket**: admit-one stub in signal red | |

More in [skills/quiz-md/references/themes.md](skills/quiz-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/quiz-md.mjs <command>`.

```text
quiz-md validate <quiz.md>
quiz-md render   <quiz.md> [--theme <id>] [--paper a4|letter] [--teams <n>] [--part all|teams|host] [--out quiz.html]
quiz-md preview  <quiz.md> [--themes a,b,c] [--paper a4|letter] [--out quiz-previews.html]
quiz-md pdf      <quiz.html> [--out quiz.pdf]    # only when Playwright is installed
quiz-md themes
```

Print one set of answer sheets per team and one copy of the host pages. `--part teams` and `--part host` write them as separate files.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[scoresheet-md](https://github.com/isatimur/scoresheet-md) (score sheets), [bingo-md](https://github.com/isatimur/bingo-md) (bingo cards), [certificate-md](https://github.com/isatimur/certificate-md) (certificates) and [presentation-md](https://github.com/isatimur/presentation-md) (slide decks).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
