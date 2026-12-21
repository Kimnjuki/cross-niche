#!/usr/bin/env node
/**
 * Download remaining Unsplash / Convex featured images and rewrite snapshot URLs
 * to same-origin /images/articles/remote/* files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snapshotPath = path.join(root, 'src', 'data', 'content-snapshot.json');
const mapPath = path.join(root, 'src', 'data', 'self-hosted-images.json');
const outDir = path.join(root, 'public', 'images', 'articles', 'remote');

fs.mkdirSync(outDir, { recursive: true });

const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
const items = Array.isArray(snapshot) ? snapshot : snapshot.items;
const urls = new Set();
for (const doc of items) {
  const url = String(doc?.featuredImageUrl ?? '');
  if (/images\.unsplash\.com|convex\.cloud\/api\/storage/i.test(url)) urls.add(url);
}

const map = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, 'utf8')) : {};

async function download(url) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get('content-type') || '';
  const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
  const hash = crypto.createHash('sha1').update(url.split('?')[0]).digest('hex').slice(0, 12);
  const file = `${hash}.${ext}`;
  fs.writeFileSync(path.join(outDir, file), buf);
  return `/images/articles/remote/${file}`;
}

for (const url of urls) {
  if (map[url]) continue;
  try {
    map[url] = await download(url);
    map[url.split('?')[0]] = map[url];
    console.log(`saved ${map[url]} <- ${url.slice(0, 80)}`);
  } catch (error) {
    console.warn(`skip ${url}: ${error.message}`);
    map[url] = '/og-image.jpg';
  }
}

for (const doc of items) {
  const url = String(doc?.featuredImageUrl ?? '');
  if (map[url]) doc.featuredImageUrl = map[url];
}

fs.writeFileSync(mapPath, JSON.stringify(map, null, 2) + '\n');
fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`mapped ${Object.keys(map).length} image keys`);
