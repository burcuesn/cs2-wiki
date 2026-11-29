import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Query sent to the Steam News API (CS2 = app 730, full article text)
const STEAM_NEWS_PATH = '/ISteamNews/GetNewsForApp/v2/?appid=730&count=30&maxlength=0&format=json';

// Vite configuration: React plugin + Tailwind CSS v4 plugin
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Dev-only proxy: /api/steam-news -> api.steampowered.com (avoids CORS).
    // In production the same path is handled by vercel.json.
    proxy: {
      '/api/steam-news': {
        target: 'https://api.steampowered.com',
        changeOrigin: true,
        rewrite: () => STEAM_NEWS_PATH,
      },
    },
  },
});
