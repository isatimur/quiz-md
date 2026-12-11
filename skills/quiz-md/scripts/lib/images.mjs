// Embed local pictures. A picture round prints from one self-contained file,
// so each local image becomes a data URL. Web URLs and data URLs pass through.

import fs from 'node:fs';
import path from 'node:path';
import { IMAGE_EXT, safeSrc } from './validate.mjs';

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/**
 * Read every local picture of a quiz.
 * @returns {{ images: Record<string,string>, errors: string[] }} a map from the source as written to the URL to print.
 */
export function loadPictures(doc, baseDir) {
  const images = {};
  const errors = [];
  for (const [ri, round] of (doc.rounds || []).entries()) {
    for (const [qi, q] of (round.questions || []).entries()) {
      const src = q?.picture?.src;
      if (!safeSrc(src) || src in images) continue;
      if (/^(https?:|data:)/i.test(src)) {
        images[src] = src;
        continue;
      }
      const at = `round ${ri + 1}, question ${qi + 1}`;
      const file = path.resolve(baseDir, src);
      let buf;
      try {
        buf = fs.readFileSync(file);
      } catch {
        errors.push(`${at}: picture not found: ${src} (paths are relative to the quiz file)`);
        continue;
      }
      if (buf.length > MAX_IMAGE_BYTES) {
        errors.push(`${at}: ${src} is ${(buf.length / 1048576).toFixed(1)} MB; use a picture under 4 MB`);
        continue;
      }
      const ext = src.match(IMAGE_EXT)[1].toLowerCase();
      images[src] = `data:${MIME[ext]};base64,${buf.toString('base64')}`;
    }
  }
  return { images, errors };
}
