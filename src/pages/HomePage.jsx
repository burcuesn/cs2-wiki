import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { getAgents, getCrates, getNews, getSkins } from '../services/api.js';
import { normalizeNews } from '../utils/news.js';
import NewsCard from '../components/news/NewsCard.jsx';
import { countBy, rarityRank, splitName, withAlpha } from '../utils/cs2.js';
import Container from '../components/layout/Container.jsx';
import FloatBar from '../components/ui/FloatBar.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';

const SECTIONS = [
  { to: '/skins', title: 'Skins', text: 'Browse weapon finishes by rarity, weapon type and float range.' },
  { to: '/cases', title: 'Cases', text: "See what's inside every case and try opening one with real odds." },
  { to: '/agents', title: 'Agents', text: 'The full collection of Terrorist and Counter-Terrorist agents.' },
  { to: '/news', title: 'News', text: 'Latest patch notes and announcements, straight from Steam.' },
];

export default function HomePage() {
  const skins = useFetch(getSkins);
  const crates = useFetch(getCrates);
  const agents = useFetch(getAgents);
  const news = useFetch(getNews);
  const latestNews = useMemo(() => (news.data ?? []).slice(0, 3).map(normalizeNews), [news.data]);

  // Pick one random Covert skin with an image as the hero's featured item
  const featured = useMemo(() => {
    if (!skins.data) return null;
    const pool = skins.data.filter((s) => s.rarity?.name === 'Covert' && s.image);
    return pool[Math.floor(Math.random() * pool.length)] ?? null;
  }, [skins.data]);

  // Rarity guide built from real data: every tier with its color and count
  const rarities = useMemo(() => {
    if (!skins.data) return [];
    return countBy(skins.data, (s) => s.rarity?.name, (s) => s.rarity?.color).sort(
      (a, b) => rarityRank(a.value) - rarityRank(b.value)
    );
  }, [skins.data]);

  const stats = [
    { label: 'Skins', value: skins.data?.length },
    { label: 'Cases & capsules', value: crates.data?.length },
    { label: 'Agents', value: agents.data?.length },
  ];

  return (
    <>
      {/* Hero */}
      <section className="grid-bg border-b border-line">
        <Container className="flex flex-wrap items-center gap-12 py-14 lg:py-20">
          <div className="min-w-0 flex-[999_1_480px]">
            <p className="inline-flex items-center gap-2.5 border border-accent-dark bg-[#1a140b] px-3 py-1.5 font-mono text-xs tracking-wider text-accent">
              <span className="h-2 w-2 bg-accent" />
              LIVE DATA · BYMYKEL CSGO-API
            </p>
            <h1 className="mt-6 font-display text-[clamp(48px,7vw,104px)] font-bold uppercase leading-[0.95]">
              Every skin.
              <br />
              <span className="text-accent">Every case.</span>
              <br />
              One armory.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-soft">
              Explore every weapon skin, case and agent in Counter-Strike 2 by rarity, collection and float
              range.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/skins"
                className="clip-corner bg-accent px-7 py-4 font-display text-sm font-bold tracking-[0.08em] text-ink uppercase hover:bg-[#ffb547]"
              >
                Browse skins
              </Link>
              <Link
                to="/cases"
                className="border border-line-2 px-7 py-4 font-display text-sm font-semibold tracking-[0.08em] uppercase hover:border-accent hover:text-accent"
              >
                Open a case
              </Link>
            </div>
          </div>

          <div className="flex-[1_1_380px]">
            {skins.error && <ErrorMessage message={skins.error} onRetry={skins.retry} />}
            {skins.loading && <div className="clip-corner h-[420px] animate-pulse bg-panel" />}
            {featured && <FeaturedSkin skin={featured} />}
          </div>
        </Container>
      </section>

      {/* Stats from the API */}
      <Container className="grid grid-cols-1 gap-px border-x border-line bg-line sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-ink px-6 py-8">
            <p className="font-display text-5xl font-bold">
              {stat.value !== undefined ? stat.value.toLocaleString('en-US') : '—'}
            </p>
            <p className="mt-1 font-mono text-xs tracking-wider text-muted uppercase">{stat.label}</p>
          </div>
        ))}
      </Container>

      {/* Main sections */}
      <section className="border-t border-line py-16">
        <Container>
          <h2 className="font-display text-3xl font-bold uppercase">Explore</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECTIONS.map((section, i) => (
              <Link
                key={section.to}
                to={section.to}
                className="group clip-corner flex flex-col justify-between gap-10 bg-panel p-6 hover:bg-panel-2"
              >
                <span className="font-mono text-xs text-muted">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-4xl font-bold uppercase group-hover:text-accent">{section.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft">{section.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Latest news (hidden quietly if the news request fails) */}
      {latestNews.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl font-bold uppercase">Latest news</h2>
              <Link to="/news" className="font-display text-sm font-semibold tracking-[0.08em] text-accent uppercase">
                All news →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
              {latestNews.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Rarity guide */}
      {rarities.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <h2 className="font-display text-3xl font-bold uppercase">Rarity guide</h2>
            <p className="mt-2 max-w-2xl text-soft">
              Every skin has a rarity tier. The &quot;warmer&quot; the color, the rarer the item. Click a tier
              to list its skins.
            </p>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2">
              {rarities.map((r) => (
                <Link
                  key={r.value}
                  to={`/skins?rarity=${encodeURIComponent(r.value)}`}
                  className="flex items-center justify-between gap-3 border px-4 py-3 transition-colors hover:bg-panel"
                  style={{ borderColor: withAlpha(r.color, 0.4) }}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium" style={{ color: r.color }}>
                    <span className="h-2.5 w-2.5" style={{ backgroundColor: r.color }} />
                    {r.value}
                  </span>
                  <span className="font-mono text-xs text-muted">{r.count}</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

function FeaturedSkin({ skin }) {
  const { weapon, finish } = splitName(skin.name);
  const color = skin.rarity?.color ?? '#eb4b4b';

  return (
    <Link
      to={`/skins/${skin.id}`}
      className="clip-corner block bg-panel transition-colors hover:bg-panel-2"
      style={{ borderTop: `3px solid ${color}` }}
    >
      <div className="flex justify-between px-5 py-4 font-mono text-xs tracking-wider">
        <span style={{ color }}>● {skin.rarity?.name?.toUpperCase()}</span>
        <span className="text-muted">FEATURED</span>
      </div>
      <div
        className="mx-5 flex h-56 items-center justify-center p-4"
        style={{ background: `radial-gradient(circle, ${withAlpha(color, 0.22)}, transparent 70%)` }}
      >
        <img src={skin.image} alt={skin.name} className="max-h-full max-w-full object-contain" />
      </div>
      <div className="p-5">
        <p className="font-mono text-sm text-muted">{skin.weapon?.name ?? weapon}</p>
        <p className="font-display text-3xl font-bold uppercase leading-tight">{finish}</p>
        {skin.collections?.[0] && <p className="mt-1 text-sm text-soft">{skin.collections[0].name}</p>}
        <div className="mt-5">
          <FloatBar min={skin.min_float} max={skin.max_float} color={color} />
        </div>
      </div>
    </Link>
  );
}
