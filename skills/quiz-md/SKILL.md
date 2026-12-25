---
name: quiz-md
description: Turn a list of questions or a topic into a print-ready pub-quiz pack, with team answer sheets, host cue cards, an answer key and a scoreboard, as one HTML file the user prints or saves as PDF. Use when the user wants a pub quiz, trivia night, family quiz, office quiz, classroom quiz, picture round or tie-breaker, or asks for quiz answer sheets or a quiz scoreboard to print.
license: MIT
metadata:
  author: isatimur
  version: "0.1.1"
  homepage: https://isatimur.github.io/quiz-md/
  repository: https://github.com/isatimur/quiz-md
---

# quiz-md

Turn the user's questions into a pub-quiz pack. You write a Markdown quiz file. The engine prints one answer sheet per round for the teams, then the host's cue cards, the answer key and the scoreboard. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/quiz-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/quiz-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/quiz-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/quiz-md.mjs`.

## Rules

- **The user's questions stay theirs.** Keep their wording and their answers. Fix only spelling. If an answer looks wrong, say so and let the user decide.
- **Questions you write have one clear answer.** Choose facts that are settled and easy to check. Tell the user that you wrote them, and name any answer you are not sure of.
- **The user's event facts only.** The venue, date and host come from the user. Leave out what they did not give.
- **New files beside theirs.** Write the quiz and the HTML as new files next to the user's notes; their own files stay as they are.
- **The user's language.** Write the quiz in it and set `lang`, so Arabic, Hebrew, Persian and Urdu read right to left. Translate the printed words with `labels`.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the topic or the questions, the number of rounds and questions, the players (family, pub, office, class), and the number of teams.

If the user says "no questions", take the defaults: rounds of 5 to 10 questions, 8 teams, theme `tavern`, paper `a4`. Say which defaults you took.

Done when: you have the questions, or a topic and a size to write them for.

### 2. Write the quiz

Write `quiz.md` next to the user's notes. The full format is in [references/schema.md](references/schema.md).

```markdown
---
title: Hazelbrook Family Quiz
teams: 8
theme: gameshow
---

## Round 1: Space

> Warm-up round. Read each question twice.

1. Which planet is famous for its rings?
   A: Saturn
2. Name the first person to walk on the Moon. (2 points)
   A: Neil Armstrong

## Tie-breaker

How many people walked on the Moon in total?
A: 12
```

Start easy and end hard. Mix the subjects inside a round, so no team sits out.

Done when: every question has a number and an `A:` line.

### 3. Validate

```bash
node "ENGINE" validate quiz.md
```

Fix every error and run it again. Each error names its line or its question. Note the warnings for the report.

Done when: validate prints `ok` with the round, question and page counts you expect.

### 4. Show the themes

Skip this step when the user named a theme or said "no questions". Otherwise render every theme and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview quiz.md --out quiz-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render quiz.md --theme gameshow --paper a4 --out quiz.html
```

- `--teams 10` changes the rows of the scoreboard.
- `--part teams` writes only the answer sheets. `--part host` writes only the cue cards, the answer key and the scoreboard. Use two files when a player will do the printing: the team file has no answers.

Open `quiz.html`. To print: margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf quiz.html --out quiz.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `quiz.html` exists and is open for the user.

## Report back

Tell the user the output path, the theme, the paper, and the round and question counts. Say how to print: one set of answer sheets per team, one copy of the host pages. List any answers they should check. Keep it short.

## Troubleshooting

- **"this question is outside a round".** Add a heading such as `## Round 1: General knowledge` above it.
- **A picture round fails.** In a picture round every question needs a picture, and the limit is 12.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past quiz-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/quiz-md.

- `scoresheet-md`, when the teams need a running score: `/plugin install scoresheet-md@artifacts`
- `bingo-md`, when the night also has bingo: `/plugin install bingo-md@artifacts`
- `certificate-md`, when the winning team gets a certificate: `/plugin install certificate-md@artifacts`
