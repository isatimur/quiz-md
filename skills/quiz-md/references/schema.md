# Quiz format

A quiz is one Markdown file. The same data can be JSON; the schema is in [../schema.json](../schema.json).

## Front matter

| Key | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 80 characters | The name of the quiz. It heads every page. |
| `venue` | no | 60 characters | Where the quiz takes place. |
| `date` | no | 40 characters | The date, written as it should print. |
| `host` | no | 60 characters | The host line on the running-order card. |
| `teams` | no | 2 to 40 | The rows of the scoreboard. Default 8. |
| `theme` | no | | `tavern`, `chalk`, `gameshow`, `gazette` or `ticket`. Default `tavern`. See [themes.md](themes.md). |
| `paper` | no | | `a4` or `letter`. Default `a4`. |
| `lang` | no | | Language tag. Default `en`. `ar`, `he`, `fa` and `ur` set the pages right to left. |
| `labels` | no | 40 characters each | The fixed words the engine prints, for a quiz in another language. |

Any other key is an error.

## Rounds and questions

| Line | Result |
| --- | --- |
| `## Round 1: Around the World` | Starts a round. The engine numbers the rounds; the title is up to 60 characters. |
| `> Read each question twice.` | A note for the host, up to 240 characters. It prints on the cue card only. |
| `1. Which is the largest ocean?` | A question, up to 300 characters. |
| `A: The Pacific Ocean` | Its answer, up to 160 characters. It prints on host pages only. |
| `1. Name both. (2 points)` | Points for one question, 1 to 20. Default 1. |
| `1. ![A red disc on white](pictures/flag.svg)` | A picture question. The text in brackets describes the picture for the host; do not name the answer in it. |
| `## Tie-breaker` | One question and one `A:` line, without a number. Text only. |

- A quiz has up to 12 rounds. A round has up to 20 questions.
- In a picture round every question has a picture, and the limit is 12.
- A picture is a PNG, JPEG, GIF, WebP or SVG file, with its path relative to the quiz file. The engine embeds it. An `https://` picture works too, but needs a network to print.
- A line with no label continues the line above.
- All text is escaped. HTML in a question shows as text; it never runs.

## Labels

Put the words under `labels:` in the front matter, indented by two spaces. The keys are `round`, `roundShort`, `teamName`, `team`, `score`, `total`, `scoreboard`, `answerKey`, `hostOnly`, `runningOrder`, `tiebreaker`, `tiebreakerShort`, `picture`, `questions`, `points`, `teams` and `answer`.

```markdown
---
title: Noite de Quiz
lang: pt
labels:
  round: Ronda
  teamName: Nome da equipa
  scoreboard: Classificação
---
```

## Example

```markdown
---
title: The Lantern Arms Quiz Night
venue: The Lantern Arms, Fernhill
date: Thursday 14 January
teams: 8
theme: tavern
---

## Round 1: Around the World

> Warm-up round. Read each question twice.

1. Which is the largest ocean on Earth?
   A: The Pacific Ocean
2. What is the capital of Australia?
   A: Canberra

## Tie-breaker

How many keys does a standard piano have?
A: 88
```
