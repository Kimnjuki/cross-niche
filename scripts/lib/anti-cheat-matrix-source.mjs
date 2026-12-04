/**
 * Load committed anti-cheat matrix JSON for build-time SEO (shells / prerender / sitemap).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const matrixPath = path.resolve(__dirname, '..', '..', 'public', 'data', 'anti-cheat-matrix.json');

export function loadAntiCheatMatrixGames() {
  if (!fs.existsSync(matrixPath)) return [];
  const raw = JSON.parse(fs.readFileSync(matrixPath, 'utf8'));
  return Array.isArray(raw.games) ? raw.games : [];
}
