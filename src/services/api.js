/**
 * API layer — every network request in the app goes through this file.
 * Data source: ByMykel CSGO-API (public JSON API, no key required)
 * https://github.com/ByMykel/CSGO-API
 */

const BASE_URL = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en';

// In-memory cache: each endpoint is downloaded only once per session.
// We store the Promise itself so that two components asking at the same
// time share one request instead of firing two.
const cache = new Map();

async function fetchJSON(endpoint) {
  if (cache.has(endpoint)) return cache.get(endpoint);

  const request = fetch(`${BASE_URL}/${endpoint}`).then((response) => {
    if (!response.ok) {
      throw new Error(`Server error (${response.status})`);
    }
    return response.json();
  });

  cache.set(endpoint, request);

  try {
    return await request;
  } catch (error) {
    // Do not keep failed requests in the cache, so "Try again" really retries
    cache.delete(endpoint);
    throw error;
  }
}

/* ---------- Skins ---------- */
export const getSkins = () => fetchJSON('skins.json');

export async function getSkinById(id) {
  const skins = await getSkins();
  return skins.find((skin) => skin.id === id) ?? null;
}

/* ---------- Cases (crates) ---------- */
export const getCrates = () => fetchJSON('crates.json');

export async function getCrateById(id) {
  const crates = await getCrates();
  return crates.find((crate) => crate.id === id) ?? null;
}

/* ---------- News (official Steam News API for CS2, app id 730) ----------
 * Steam's API doesn't allow direct browser requests (CORS), so we call our own
 * path "/api/steam-news", which forwards to Steam:
 *  - locally: Vite dev-server proxy (vite.config.js)
 *  - in production: a Vercel rewrite (vercel.json)
 */
let newsRequest = null;

export function getNews() {
  if (!newsRequest) {
    newsRequest = fetch('/api/steam-news')
      .then((response) => {
        if (!response.ok) throw new Error(`Server error (${response.status})`);
        return response.json();
      })
      .then((json) => json?.appnews?.newsitems ?? [])
      .catch((error) => {
        newsRequest = null; // allow retry
        throw error;
      });
  }
  return newsRequest;
}

/* ---------- Agents ---------- */
export const getAgents = () => fetchJSON('agents.json');

export async function getAgentById(id) {
  const agents = await getAgents();
  return agents.find((agent) => agent.id === id) ?? null;
}
