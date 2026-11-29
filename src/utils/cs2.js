/**
 * Helper functions and constants about CS2 data.
 */

// Rarity tiers from lowest to highest (used for sorting)
export const RARITY_ORDER = [
  'Base Grade',
  'Consumer Grade',
  'Industrial Grade',
  'Mil-Spec Grade',
  'Distinguished',
  'Restricted',
  'Exceptional',
  'Classified',
  'Superior',
  'Covert',
  'Master',
  'Extraordinary',
  'Contraband',
];

export function rarityRank(name) {
  const index = RARITY_ORDER.indexOf(name);
  return index === -1 ? 0 : index;
}

// "AK-47 | Redline" -> { weapon: "AK-47", finish: "Redline" }
export function splitName(name = '') {
  const [weapon, ...rest] = name.split(' | ');
  return { weapon: weapon.trim(), finish: rest.join(' | ').trim() || 'Vanilla' };
}

// The API sometimes includes HTML tags like <i> in descriptions
export function stripHtml(text = '') {
  return text.replace(/<[^>]*>/g, '').replace(/\\n/g, '\n').trim();
}

// Hex color -> rgba string with transparency, for glows and tints
export function withAlpha(hex, alpha) {
  if (!hex || !hex.startsWith('#') || hex.length < 7) return `rgba(138,148,163,${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Link to the item's Steam Community Market search (opens in a new tab)
export function steamMarketUrl(name) {
  return `https://steamcommunity.com/market/search?appid=730&q=${encodeURIComponent(name)}`;
}

// Unique values of a field, with how many items have each value.
// getKey returns the value; getColor (optional) returns a color for it.
export function countBy(items, getKey, getColor) {
  const map = new Map();
  items.forEach((item) => {
    const key = getKey(item);
    if (!key) return;
    const entry = map.get(key) ?? { value: key, count: 0, color: getColor?.(item) };
    entry.count += 1;
    map.set(key, entry);
  });
  return [...map.values()];
}

export function formatDate(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Official CS2 case drop odds (percent) per rarity tier
export const CASE_ODDS = [
  { tier: 'Mil-Spec Grade', chance: 79.92 },
  { tier: 'Restricted', chance: 15.98 },
  { tier: 'Classified', chance: 3.2 },
  { tier: 'Covert', chance: 0.64 },
  { tier: 'rare', chance: 0.26 }, // knives & gloves (contains_rare)
];
