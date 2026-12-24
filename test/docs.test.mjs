import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuiz } from '../skills/quiz-md/scripts/lib/parse.mjs';
import { validate } from '../skills/quiz-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/quiz-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = ['README.md', 'skills/quiz-md/SKILL.md', 'skills/quiz-md/references/schema.md', 'skills/quiz-md/references/themes.md'];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const withoutCode = (text) => text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
const localLinks = (text) => [...withoutCode(text).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)].map((m) => m[1]);
const quizBlocks = (text) => [...text.matchAll(/```markdown\n([\s\S]*?)```/g)].map((m) => m[1]).filter((block) => block.includes('\n1. '));

test('every image and file the docs point at exists', () => {
  for (const doc of DOCS) {
    for (const link of localLinks(read(doc))) {
      assert.ok(fs.existsSync(path.resolve(root, path.dirname(doc), link)), `${doc}: ${link} does not exist`);
    }
  }
});

test('every quiz shown in the docs is valid', () => {
  for (const doc of DOCS.slice(0, 3)) {
    const blocks = quizBlocks(read(doc));
    assert.ok(blocks.length > 0, `${doc} shows no example quiz`);
    for (const block of blocks) {
      const quiz = parseQuiz(block);
      assert.deepEqual([...quiz.problems, ...validate(quiz.doc).errors], [], doc);
    }
  }
});

test('the docs name every theme the engine has', () => {
  for (const doc of ['README.md', 'skills/quiz-md/references/themes.md']) {
    for (const id of THEME_IDS) assert.ok(read(doc).includes(id), `${doc} does not name ${id}`);
  }
});

test('the skill description says what the engine makes', () => {
  const description = read('skills/quiz-md/SKILL.md').match(/^description: (.*)$/m)[1];
  for (const word of ['quiz', 'answer sheets', 'cue cards', 'scoreboard']) assert.ok(description.includes(word), word);
});
