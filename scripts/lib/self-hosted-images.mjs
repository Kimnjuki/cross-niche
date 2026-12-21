import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mapPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/data/self-hosted-images.json');

let MAP = {};
try {
  MAP = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
} catch {
  MAP = {};
}

export function selfHostedImageUrl(url) {
  const value = String(url ?? '');
  if (!value) return value;
  if (MAP[value]) return MAP[value];
  const bare = value.split('?')[0];
  return MAP[bare] || value;
}

export function selfHostedImagesInText(input) {
  let value = String(input ?? '');
  if (!value) return value;
  const entries = Object.entries(MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of entries) {
    if (from && value.includes(from)) value = value.split(from).join(to);
  }
  return value;
}
