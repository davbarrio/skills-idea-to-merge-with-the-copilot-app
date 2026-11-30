import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookmark, loadBookmarks, normalizeUrl, STORAGE_KEY } from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https:// to the same value', () => {
  assert.equal(normalizeUrl('https://www.example.com'), normalizeUrl('www.example.com'));
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
});

test('recovers safely from empty, corrupted, legacy, and non-array storage values', () => {
  assert.equal(STORAGE_KEY, 'mona-bookmarks');
  for (const value of [null, '', '{broken json', JSON.stringify(['https://legacy.example']), JSON.stringify({ url: 'https://example.com' })]) {
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed stored entries and formats a valid bookmark with the exact separator', () => {
  const bookmarks = loadBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-bad1' },
    { url: 'https://example.org', slug: 'legacy' },
  ]));

  assert.deepEqual(bookmarks, [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]);
  assert.equal(formatBookmark(bookmarks[0]), 'https://www.example.com/ :: mona-7fk2');
});
