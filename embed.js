// utils/embed.js
// Builder untuk Discord embed agar konsisten di semua command

const LANG_LABEL = { id: '🇮🇩 Wikipedia Indonesia', en: '🇬🇧 Wikipedia English' };
const COLOR = { id: 0xe8161a, en: 0x3366cc }; // merah Wikipedia ID, biru Wikipedia EN

/**
 * Buat embed ringkasan artikel
 * @param {object} data - Data dari Wikipedia REST API
 * @param {string} lang
 */
function buildArticleEmbed(data, lang) {
  const description = data.extract?.length > 1000
    ? data.extract.slice(0, 997) + '...'
    : data.extract ?? '_Tidak ada deskripsi._';

  return {
    color: COLOR[lang],
    author: {
      name: LANG_LABEL[lang],
      icon_url: 'https://www.wikipedia.org/static/favicon/wikipedia.ico'
    },
    title: data.title,
    url: data.content_urls?.desktop?.page,
    description,
    thumbnail: data.thumbnail ? { url: data.thumbnail.source } : undefined,
    footer: {
      text: '📖 Klik judul di atas untuk artikel lengkap'
    },
    timestamp: new Date().toISOString()
  };
}

/**
 * Buat embed error
 * @param {string} message
 */
function buildErrorEmbed(message) {
  return {
    color: 0xff4444,
    description: `❌ ${message}`
  };
}

module.exports = { buildArticleEmbed, buildErrorEmbed };
