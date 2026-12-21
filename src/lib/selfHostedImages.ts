import selfHostedImages from '@/data/self-hosted-images.json';

const MAP = selfHostedImages as Record<string, string>;

export function selfHostedImageUrl(url: string | null | undefined): string {
  const value = String(url ?? '');
  if (!value) return value;
  if (MAP[value]) return MAP[value];
  return MAP[value.split('?')[0]] || value;
}

export function selfHostedImagesInText(input: string | null | undefined): string {
  let value = String(input ?? '');
  if (!value) return value;
  const entries = Object.entries(MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of entries) {
    if (from && value.includes(from)) value = value.split(from).join(to);
  }
  return value;
}
