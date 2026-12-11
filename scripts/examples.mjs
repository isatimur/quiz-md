// Load every example quiz the way the CLI does: parse, validate, embed the pictures.
// Shared by print-cases.mjs and build-site.mjs.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuiz } from '../skills/quiz-md/scripts/lib/parse.mjs';
import { validate } from '../skills/quiz-md/scripts/lib/validate.mjs';
import { loadPictures } from '../skills/quiz-md/scripts/lib/images.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadExamples() {
  const dir = path.join(root, 'examples');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const { doc, problems } = parseQuiz(readFileSync(path.join(dir, file), 'utf8'));
      const { images, errors } = loadPictures(doc, dir);
      const all = [...problems, ...validate(doc).errors, ...errors];
      if (all.length) throw new Error(`${file}: ${all.join('; ')}`);
      return { name: path.basename(file, '.md'), doc, images };
    });
}
