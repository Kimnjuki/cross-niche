import fs from 'node:fs';
import path from 'node:path';

function words(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name === 'index.html') acc.push(full);
  }
  return acc;
}

const thin = [];
for (const file of walk('dist')) {
  const html = fs.readFileSync(file, 'utf8');
  const robots = (html.match(/name="robots" content="([^"]+)"/) || [])[1] || '';
  if (robots.includes('noindex')) continue;
  const count = words(html);
  if (count < 200) {
    thin.push({ file: file.replace(/\\/g, '/'), words: count });
  }
}
thin.sort((a, b) => a.words - b.words);
console.log(JSON.stringify({ thinCount: thin.length, pages: thin }, null, 2));
