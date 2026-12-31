import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterArticles,
  filterGalleryItems,
  filterMembers,
  generateApplicationRef,
  sanitizeUrl,
  slugify,
  verifySpamCheck,
} from './validation';

test('sanitizeUrl allows safe http, https, and relative paths while blocking dangerous schemes', () => {
  assert.equal(sanitizeUrl('https://example.com/portfolio'), 'https://example.com/portfolio');
  assert.equal(sanitizeUrl('http://example.org'), 'http://example.org/');
  assert.equal(sanitizeUrl('/membership'), '/membership');
  assert.equal(sanitizeUrl('//evil.example.com'), '');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
});

test('slugify produces clean lowercase hyphenated slugs', () => {
  assert.equal(slugify('[Flagship Fashion Week — 2026!]'), 'flagship-fashion-week-2026');
  assert.equal(slugify('  Heritage & Craft  '), 'heritage-craft');
});

test('verifySpamCheck enforces honeypot, dwell time, and arithmetic challenge', () => {
  const base = {
    challengeA: 4,
    challengeB: 3,
    challengeAnswer: '7',
    formLoadedAt: 1000,
    now: 5000,
  };
  assert.equal(verifySpamCheck(base).ok, true);
  assert.equal(verifySpamCheck({ ...base, honeypot: 'http://spam.example' }).ok, false);
  assert.equal(verifySpamCheck({ ...base, now: 1500 }).ok, false);
  assert.equal(verifySpamCheck({ ...base, challengeAnswer: '8' }).ok, false);
});

test('filterMembers filters by search query, city, and category', () => {
  const sample = [
    { name: 'Designer A', labelName: 'Atelier A', city: 'New Delhi', category: 'Designer', specialty: 'Couture' },
    { name: 'Student B', labelName: 'Studio B', city: 'Mumbai', category: 'Student', specialty: 'Knitwear' },
    { name: 'Institute C', labelName: 'School C', city: 'Mumbai', category: 'Institute', specialty: 'Education' },
  ];
  assert.equal(filterMembers(sample, '', 'All', 'All').length, 3);
  assert.equal(filterMembers(sample, '', 'Mumbai', 'All').length, 2);
  assert.equal(filterMembers(sample, 'knit', 'Mumbai', 'Student').length, 1);
  assert.equal(filterMembers(sample, 'couture', 'Mumbai', 'All').length, 0);
});

test('filterArticles and filterGalleryItems apply combined filters', () => {
  const articles = [
    { title: 'Handloom Notes', excerpt: 'Regional looms', category: 'Crafts', authorName: 'Desk A' },
    { title: 'Season Calendar', excerpt: 'Runway dates', category: 'Announcements', authorName: 'Desk B' },
  ];
  assert.equal(filterArticles(articles, 'looms', 'Crafts').length, 1);
  assert.equal(filterArticles(articles, 'looms', 'Announcements').length, 0);

  const items = [
    { mediaType: 'photo', year: '2026', eventName: 'Week 1' },
    { mediaType: 'video', year: '2026', eventName: 'Week 1' },
    { mediaType: 'photo', year: '2025', eventName: 'Archive' },
  ];
  assert.equal(filterGalleryItems(items, 'photo', '2026', 'Week 1').length, 1);
  assert.equal(filterGalleryItems(items, 'all', '2025', 'All').length, 1);
});

test('generateApplicationRef formats padded reference code', () => {
  const ref = generateApplicationRef(42);
  assert.match(ref, /^FFCI-\d{4}-0042$/);
});
