// utils/wikipedia.js
// Semua request ke Wikipedia API terpusat di sini

const fetch = require('node-fetch');
const cache = require('./cache');

const BASE = (lang) => `https://${lang}.wikipedia.org`;

/**
 * Ambil ringkasan artikel berdasarkan judul tepat
 * @param {string} title - Judul artikel
 * @param {string} lang - 'id' atau 'en'
 */
async function getSummary(title, lang) {
  const cacheKey = `summary:${lang}:${title.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const url = `${BASE(lang)}/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'WikiBot-Discord/1.0' } });

  if (!res.ok) return null;

  const data = await res.json();
  if (data.type === 'disambiguation' || !data.extract) return null;

  cache.set(cacheKey, data);
  return data;
}

/**
 * Cari artikel berdasarkan query (untuk /search dan autocomplete)
 * @param {string} query
 * @param {string} lang
 * @param {number} limit - Jumlah hasil
 */
async function searchArticles(query, lang, limit = 8) {
  if (!query || query.trim().length < 2) return [];

  const cacheKey = `search:${lang}:${query.toLowerCase()}:${limit}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: limit,
    srprop: 'snippet|titlesnippet',
    format: 'json',
    origin: '*'
  });

  const url = `${BASE(lang)}/w/api.php?${params}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'WikiBot-Discord/1.0' } });

  if (!res.ok) return [];

  const data = await res.json();
  const results = data.query?.search ?? [];

  cache.set(cacheKey, results);
  return results;
}

/**
 * Strip tag HTML dari snippet Wikipedia
 * @param {string} html
 */
function stripHtml(html = '') {
  return html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
}

module.exports = { getSummary, searchArticles, stripHtml };
