/**
 * Helpers to turn raw Steam news items into something easy to display.
 * Steam article bodies mix BBCode ([img]…[/img], [b]…[/b]) and HTML.
 */

const CLAN_IMAGE_BASE = 'https://clan.akamai.steamstatic.com/images';

// First image found in the article, if any
function findImage(contents = '') {
  const text = contents.replaceAll('{STEAM_CLAN_IMAGE}', CLAN_IMAGE_BASE);
  const bbcode = text.match(/\[img[^\]]*\]\s*(https?:\/\/[^\s[]+)\s*\[\/img\]/i);
  if (bbcode) return bbcode[1];
  const html = text.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (html) return html[1];
  return null;
}

// Plain-text version of the article body
function toPlainText(contents = '') {
  return contents
    .replace(/\[img[^\]]*\].*?\[\/img\]/gis, ' ')
    .replace(/\[\/?[a-z0-9*]+[^\]]*\]/gi, ' ') // BBCode tags
    .replace(/<[^>]+>/g, ' ') // HTML tags
    .replace(/\{STEAM_CLAN_IMAGE\}\S*/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeNews(item) {
  const text = toPlainText(item.contents);
  return {
    id: item.gid,
    title: item.title,
    url: item.url,
    author: item.author || null,
    source: item.feedlabel || item.feedname || 'Steam',
    isOfficial: item.feedname === 'steam_community_announcements',
    date: new Date(item.date * 1000),
    image: findImage(item.contents),
    excerpt: text.length > 260 ? `${text.slice(0, 260).trimEnd()}…` : text,
    text,
  };
}

export function formatNewsDate(date) {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
