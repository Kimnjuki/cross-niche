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

function quotedField(source, key) {
  const match = source.match(new RegExp(`${key}:\\s*'((?:\\\\'|[^'])*)'`));
  return match ? unquote(match[1]) : '';
}

function stringArray(source, key) {
  const match = source.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`));
  if (!match) return [];
  return [...match[1].matchAll(/'((?:\\'|[^'])*)'/g)].map((m) => unquote(m[1]));
}

function extractGuideObjects(source) {
  const objects = [];
  const startRe = /\{\s*id:\s*'([^']+)'/g;
  let match;
  while ((match = startRe.exec(source)) !== null) {
    const start = match.index;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < source.length; i += 1) {
      const ch = source[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === "'") inString = false;
        continue;
      }
      if (ch === "'") {
        inString = true;
        continue;
      }
      if (ch === '{') depth += 1;
      if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          objects.push({ id: match[1], body: source.slice(start, i + 1) });
          startRe.lastIndex = i + 1;
          break;
        }
      }
    }
  }
  return objects;
}

function parseSteps(body) {
  const stepsKey = body.indexOf('steps:');
  if (stepsKey < 0) return [];
  const open = body.indexOf('[', stepsKey);
  if (open < 0) return [];
  let depth = 0;
  let end = -1;
  for (let i = open; i < body.length; i += 1) {
    if (body[i] === '[') depth += 1;
    if (body[i] === ']') {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end < 0) return [];
  const block = body.slice(open + 1, end);
  const steps = [];
  const stepRe =
    /title:\s*'((?:\\'|[^'])*)'\s*,\s*description:\s*'((?:\\'|[^'])*)'(?:\s*,\s*tip:\s*'((?:\\'|[^'])*)')?/g;
  let stepMatch;
  while ((stepMatch = stepRe.exec(block)) !== null) {
    steps.push({
      title: unquote(stepMatch[1]),
      description: unquote(stepMatch[2]),
      tip: stepMatch[3] ? unquote(stepMatch[3]) : '',
    });
  }
  return steps;
}

/**
 * @returns {Array<{ id: string, title: string, description: string, category: string, readTime?: number, uniqueTrick?: string, matrixGameId?: string, matrixCtaLabel?: string, prerequisites: string[], tools: string[], steps: Array<{title: string, description: string, tip?: string}> }>}
 */
export function loadHowToGuides() {
  if (!fs.existsSync(GUIDES_PATH)) return [];
  const source = fs.readFileSync(GUIDES_PATH, 'utf8');
  return extractGuideObjects(source)
    .map(({ id, body }) => {
      const title = quotedField(body, 'title');
      const description = quotedField(body, 'description');
      const category = quotedField(body, 'category') || 'security';
      const readTimeRaw = body.match(/readTime:\s*(\d+)/)?.[1];
      if (!id || !title) return null;
      return {
        id,
        title,
        description: description || `${title} — step-by-step guide from The Grid Nexus.`,
        category,
        uniqueTrick: quotedField(body, 'uniqueTrick'),
        matrixGameId: quotedField(body, 'matrixGameId'),
        matrixCtaLabel: quotedField(body, 'matrixCtaLabel'),
        readTime: readTimeRaw ? Number(readTimeRaw) : undefined,
        prerequisites: stringArray(body, 'prerequisites'),
        tools: stringArray(body, 'tools'),
        steps: parseSteps(body),
      };
    })
    .filter(Boolean);
}

export default loadHowToGuides;
