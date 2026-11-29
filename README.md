# Armory.CS2 — Counter-Strike 2 Wiki

SE 3355 Web Programming midterm project. A Counter-Strike 2 wiki for browsing weapon skins, cases and agents, built with **React** and **Tailwind CSS**.

- **Live demo:** _add your Vercel link here_
- **Data sources:**
  - [ByMykel CSGO-API](https://github.com/ByMykel/CSGO-API): skins, cases and agents (public JSON, no key)
  - [Steam News API](https://partner.steamgames.com/doc/webapi/ISteamNews): official CS2 news (`GetNewsForApp`, app id 730)

## Features

| Requirement | Where |
|---|---|
| Home page with intro and navigation | `src/pages/HomePage.jsx` |
| 3+ listing pages | Skins, Cases, Agents, News (`src/pages/*Page.jsx`) |
| Detail pages with dynamic routing | `/skins/:id`, `/cases/:id`, `/agents/:id` |
| Text search | Every listing page, plus the quick search in the navbar |
| Filtering | Skins: weapon type and rarity. Cases: type. Agents: team and rarity |
| Pagination | Client-side "Load more" (`src/components/ui/LoadMore.jsx`) |
| Loading and error states | `Loader.jsx` (skeleton cards) and `ErrorMessage.jsx` (with retry) |
| React Router | `src/App.jsx` |
| Responsive layout | Mobile menu, stacking sidebar, fluid grids |

**Extra features**
- **Live CS2 news** from Steam, filterable into official updates and press coverage. Steam blocks direct browser requests (CORS), so `/api/steam-news` is forwarded to Steam by the Vite dev proxy locally and by a Vercel rewrite in production
- **Case opening simulator** that uses the official CS2 drop odds (`CaseOpener.jsx`)
- **Favorites**, saved in localStorage and shared through React Context
- **Filters stored in the URL** (`/skins?rarity=Covert&category=Rifles`), so a filtered view can be bookmarked and the back button keeps it
- **Debounced search**, so the list isn't filtered on every keystroke
- **Float (wear) range visualisation** with the five wear zones
- **Rarity guide** on the home page, built from live data
- **Request caching**: each endpoint is downloaded once per session, and pages that ask for it at the same time share that one request
- Links to the Steam Community Market for prices
- **Armory radio**: optional background music with five selectable live stations (SomaFM streams), volume control and saved settings (`src/components/radio/RadioPlayer.jsx`). It keeps playing while you switch pages
- Custom 404 page

## Project structure

```
src/
├── services/api.js          # All network requests and the cache
├── hooks/
│   ├── useFetch.js          # Generic fetch hook: data / loading / error / retry
│   ├── useDebounce.js       # Delays a fast-changing value
│   └── useListControls.js   # Search, filters (in the URL) and "load more"
├── context/FavoritesContext.jsx
├── data/stations.js         # Radio station list
├── utils/cs2.js             # Helpers: rarity order, name splitting, colors…
├── utils/news.js            # Cleans up Steam article text and images
├── components/
│   ├── layout/              # Layout, Navbar, Footer, Container
│   ├── ui/                  # Reusable pieces: SearchBar, FilterGroup, Loader…
│   ├── skins/SkinCard.jsx
│   ├── cases/               # CaseCard, CaseOpener
│   ├── news/NewsCard.jsx
│   ├── agents/AgentCard.jsx
│   └── radio/RadioPlayer.jsx
├── pages/                   # One component per route
├── App.jsx                  # Route definitions
├── main.jsx                 # Entry point (Router + Favorites provider)
└── index.css                # Tailwind import and design tokens (@theme)
```

## How data flows

1. A page calls `useFetch(getSkins)`.
2. `getSkins()` in `services/api.js` downloads `skins.json` once and caches it.
3. While that runs, `useFetch` returns `loading: true` and the page shows `<Loader />`. If the request fails, it returns `error` and the page shows `<ErrorMessage onRetry={retry} />`.
4. When the data arrives, `useMemo` applies the search text, filters and sort order, and the page renders `SkinCard`s with props.

## Running locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
```

## Deployment

The site is deployed on Vercel. `vercel.json` forwards `/api/steam-news` to Steam and sends every other route to `index.html`, so links like `/skins/abc` keep working when someone refreshes the page.

---
_Fan project. Not affiliated with Valve Corporation._
