import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { getSkins } from '../services/api.js';
import { splitName, steamMarketUrl, stripHtml, withAlpha } from '../utils/cs2.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import Container from '../components/layout/Container.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RarityBadge from '../components/ui/RarityBadge.jsx';
import FloatBar from '../components/ui/FloatBar.jsx';
import SkinCard from '../components/skins/SkinCard.jsx';
import { ExternalIcon, StarIcon } from '../components/ui/Icons.jsx';

export default function SkinDetailPage() {
  const { id } = useParams();
  const { data: skins, loading, error, retry } = useFetch(getSkins);
  const { isFavorite, toggleFavorite } = useFavorites();

  const skin = useMemo(() => skins?.find((s) => s.id === id) ?? null, [skins, id]);

  // "Other skins for this weapon" — up to 4 related items
  const related = useMemo(() => {
    if (!skins || !skin?.weapon?.name) return [];
    return skins.filter((s) => s.weapon?.name === skin.weapon.name && s.id !== skin.id && s.image).slice(0, 4);
  }, [skins, skin]);

  if (loading) {
    return (
      <Container className="py-12">
        <Loader label="Loading skin…" cards={0} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-12">
        <ErrorMessage message={error} onRetry={retry} />
      </Container>
    );
  }

  if (!skin) {
    return (
      <Container className="py-12">
        <EmptyState title="Skin not found" text="There's no skin at this address. Go back to the list and try again." />
        <div className="mt-6">
          <BackLink to="/skins">All skins</BackLink>
        </div>
      </Container>
    );
  }

  const { weapon, finish } = splitName(skin.name);
  const color = skin.rarity?.color ?? '#8a94a3';
  const favorite = isFavorite(skin.id);
  const description = stripHtml(skin.description ?? '');

  const facts = [
    { label: 'Weapon', value: skin.weapon?.name ?? weapon },
    { label: 'Category', value: skin.category?.name },
    { label: 'Pattern', value: skin.pattern?.name },
    { label: 'Team', value: skin.team?.name },
    { label: 'Paint index', value: skin.paint_index },
  ].filter((fact) => fact.value !== undefined && fact.value !== null && fact.value !== '');

  return (
    <>
      <section className="grid-bg border-b border-line">
        <Container className="py-6">
          <BackLink to="/skins">All skins</BackLink>

          <div className="mt-4 flex flex-wrap gap-10 pb-6">
            {/* Image */}
            <div
              className="clip-corner flex min-h-[320px] flex-[1_1_480px] items-center justify-center bg-panel p-8"
              style={{
                borderTop: `3px solid ${color}`,
                backgroundImage: `radial-gradient(circle at 50% 55%, ${withAlpha(color, 0.25)}, transparent 65%)`,
              }}
            >
              {skin.image ? (
                <img src={skin.image} alt={skin.name} className="max-h-[360px] w-full object-contain" />
              ) : (
                <span className="font-mono text-sm text-muted">No image</span>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-[1_1_380px]">
              <RarityBadge rarity={skin.rarity} size="lg" />
              <p className="mt-5 font-mono text-sm text-muted">{skin.weapon?.name ?? weapon}</p>
              <h1 className="font-display text-5xl font-bold uppercase leading-none sm:text-6xl">{finish}</h1>

              <div className="mt-4 flex flex-wrap gap-2">
                {skin.stattrak && <Pill>StatTrak™ available</Pill>}
                {skin.souvenir && <Pill>Souvenir available</Pill>}
              </div>

              <div className="mt-8">
                <FloatBar min={skin.min_float} max={skin.max_float} color={color} detailed />
              </div>

              {skin.wears?.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">Wear conditions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {skin.wears.map((wear) => (
                      <span key={wear.id ?? wear.name} className="border border-line bg-panel px-3 py-1.5 text-xs">
                        {wear.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleFavorite(skin.id)}
                  aria-pressed={favorite}
                  className={`flex h-12 items-center gap-2 px-5 font-display text-sm font-bold tracking-wider uppercase ${
                    favorite ? 'bg-accent text-ink' : 'border border-line-2 hover:border-accent hover:text-accent'
                  }`}
                >
                  <StarIcon filled={favorite} className="h-4 w-4" />
                  {favorite ? 'In favorites' : 'Add to favorites'}
                </button>
                <a
                  href={steamMarketUrl(skin.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-12 items-center gap-2 border border-line-2 px-5 font-display text-sm font-semibold tracking-wider uppercase hover:border-accent hover:text-accent"
                >
                  See price on Steam Market
                  <ExternalIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          {description && (
            <section>
              <h2 className="font-display text-2xl font-bold uppercase">Description</h2>
              <p className="mt-3 leading-relaxed whitespace-pre-line text-soft">{description}</p>
            </section>
          )}

          {skin.crates?.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold uppercase">Found in cases</h2>
              <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
                {skin.crates.map((crate) => (
                  <Link
                    key={crate.id}
                    to={`/cases/${crate.id}`}
                    className="flex items-center gap-3 border border-line bg-panel p-3 hover:border-accent"
                  >
                    {crate.image && <img src={crate.image} alt="" loading="lazy" className="h-12 w-12 object-contain" />}
                    <span className="text-sm font-medium">{crate.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-8">
          <section className="border border-line bg-panel">
            <h2 className="border-b border-line px-5 py-3 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
              Details
            </h2>
            <dl>
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-4 border-b border-line px-5 py-3 last:border-0">
                  <dt className="text-sm text-muted">{fact.label}</dt>
                  <dd className="text-right text-sm font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {skin.collections?.length > 0 && (
            <section>
              <h2 className="mb-3 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">Collection</h2>
              {skin.collections.map((collection) => (
                <div key={collection.id} className="flex items-center gap-3 border border-line bg-panel p-3">
                  {collection.image && (
                    <img src={collection.image} alt="" loading="lazy" className="h-10 w-10 object-contain" />
                  )}
                  <span className="text-sm font-medium">{collection.name}</span>
                </div>
              ))}
            </section>
          )}
        </aside>
      </Container>

      {related.length > 0 && (
        <section className="border-t border-line py-12">
          <Container>
            <h2 className="font-display text-2xl font-bold uppercase">More {skin.weapon?.name} skins</h2>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
              {related.map((item) => (
                <SkinCard key={item.id} skin={item} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

function Pill({ children }) {
  return <span className="border border-line bg-panel px-3 py-1 font-mono text-xs text-soft">{children}</span>;
}
