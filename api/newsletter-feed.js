'use strict';
const { buildFeed, readNews } = require('../scripts/newsletter-feed');

module.exports = function newsletterFeed(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  let feed;
  try { feed = buildFeed(readNews()); } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).end();
  }
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  return res.status(200).end(req.method === 'HEAD' ? undefined : feed);
};
