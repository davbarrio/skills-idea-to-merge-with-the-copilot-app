export const STORAGE_KEY = 'mona-bookmarks';

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SLUG_PATTERN = /^mona-[0-9a-zA-Z]{4}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function createSlug(random = Math.random) {
  const suffix = Array.from({ length: 4 }, () => BASE62[Math.floor(random() * BASE62.length)]).join('');
  return `mona-${suffix}`;
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function loadBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.length === 0) return [];

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const bookmarks = [];
  const seenSlugs = new Set();
  for (const entry of parsed) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue;
    if (typeof entry.url !== 'string' || typeof entry.slug !== 'string' || !SLUG_PATTERN.test(entry.slug)) continue;

    const url = normalizeUrl(entry.url);
    if (!url || seenSlugs.has(entry.slug)) continue;

    seenSlugs.add(entry.slug);
    bookmarks.push({ url, slug: entry.slug });
  }
  return bookmarks;
}
