/**
 * Build-time reader for src/data/howToGuides.ts.
 *
 * Plain Node cannot import the TypeScript module; we extract the guide objects
 * that GuideDetail already serves at /guides/:slug so static shells + sitemaps
 * match the live SPA routes (closes homepage soft-404 for guide URLs).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GUIDES_PATH = path.join(__dirname, '..', '..', 'src', 'data', 'howToGuides.ts');

function unquote(raw) {
  return String(raw ?? '')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, ' ')
    .trim();
}

/**
 * @returns {Array<{ id: string, title: string, description: string, category: string, readTime?: number }>}
 */
export function loadHowToGuides() {
  if (!fs.existsSync(GUIDES_PATH)) return [];
  const source = fs.readFileSync(GUIDES_PATH, 'utf8');
  const guides = [];
  const blockRe = /\{\s*id:\s*'([^']+)'([\s\S]*?)(?=\n\s*\{|\n\];)/g;
  let match;
  while ((match = blockRe.exec(source)) !== null) {
    const id = match[1];
    const body = match[2];
    const title = unquote(body.match(/title:\s*'((?:\\'|[^'])*)'/)?.[1] ?? '');
    const description = unquote(body.match(/description:\s*'((?:\\'|[^'])*)'/)?.[1] ?? '');
    const category = unquote(body.match(/category:\s*'((?:\\'|[^'])*)'/)?.[1] ?? 'security');
    const readTimeRaw = body.match(/readTime:\s*(\d+)/)?.[1];
    if (!id || !title) continue;
    guides.push({
      id,
      title,
      description: description || `${title} — step-by-step guide from The Grid Nexus.`,
      category,
      readTime: readTimeRaw ? Number(readTimeRaw) : undefined,
    });
  }
  return guides;
}

export default loadHowToGuides;
