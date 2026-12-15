'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const SITE = 'https://www.neural-pulse.my.id/';
const FEED = SITE + 'api/newsletter-feed';

function xml(value) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
}

function buildFeed({ NEWS, SOURCES = {} }, now = Date.now()) {
  if (!Array.isArray(NEWS)) throw new TypeError('NEWS tidak tersedia');
  const seen = new Set();
  const items = NEWS.flatMap(item => {
    if (!item || typeof item.title !== 'string' || !item.title.trim() ||
        typeof item.sum !== 'string' || !item.sum.trim() || typeof item.url !== 'string') return [];
    const published = Date.parse(item.date);
    if (!Number.isFinite(published) || published > now) return [];
    let link;
    try { link = new URL(item.url); } catch { return []; }
    if (link.protocol !== 'https:' || link.username || link.password || link.pathname === '/') return [];
    link.hash = '';
    return [{ item, link: link.href, published }];
  }).sort((a, b) => b.published - a.published || a.link.localeCompare(b.link))
    .filter(({ link }) => seen.has(link) ? false : (seen.add(link), true)).slice(0, 10);
  const tag = (key, value) => '<' + key + '>' + xml(value) + '</' + key + '>';
  const entries = items.map(({ item, link, published }) => {
    const outlet = item.outlet || SOURCES[item.src]?.name;
    return '    <item>' + tag('title', item.title) + tag('link', link) + tag('guid', link) +
      tag('description', item.sum + (outlet ? ' Sumber: ' + outlet + '.' : '')) +
      tag('pubDate', new Date(published).toUTCString()) + '</item>';
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    '    ' + tag('title', 'Neural Pulse · Ringkasan Berita AI') + tag('link', SITE) + tag('language', 'id-ID'),
    '    ' + tag('description', 'Ringkasan berita AI berbahasa Indonesia dengan tautan ke sumber asli.'),
    '    <atom:link href="' + FEED + '" rel="self" type="application/rss+xml" />',
    ...(items.length ? ['    ' + tag('lastBuildDate', new Date(items[0].published).toUTCString())] : []),
    ...entries,
    '</channel></rss>',
    '',
  ].join('\n');
}

function readNews() {
  const source = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8');
  return vm.runInNewContext(source + '\n;({ NEWS, SOURCES })', {}, { timeout: 1000 });
}
module.exports = { buildFeed, readNews };
