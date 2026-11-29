import { useMemo, useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import useListControls from '../hooks/useListControls.js';
import { getSkins } from '../services/api.js';
import { countBy, rarityRank } from '../utils/cs2.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import Container from '../components/layout/Container.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import FilterGroup from '../components/ui/FilterGroup.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import SkinCard from '../components/skins/SkinCard.jsx';
import { StarIcon } from '../components/ui/Icons.jsx';

const SORT_OPTIONS = {
  'rarity-desc': { label: 'Rarity (high → low)', fn: (a, b) => rarityRank(b.rarity?.name) - rarityRank(a.rarity?.name) },
  'rarity-asc': { label: 'Rarity (low → high)', fn: (a, b) => rarityRank(a.rarity?.name) - rarityRank(b.rarity?.name) },
  'name-asc': { label: 'Name (A → Z)', fn: (a, b) => a.name.localeCompare(b.name) },
  'name-desc': { label: 'Name (Z → A)', fn: (a, b) => b.name.localeCompare(a.name) },
};

export default function SkinsPage() {
  const { data: skins, loading, error, retry } = useFetch(getSkins);
  const { query, setQuery, debouncedQuery, filters, setFilter, visibleCount, loadMore, resetAll } = useListControls([
    'category',
    'rarity',
  ]);
  const [sort, setSort] = useState('rarity-desc');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { favorites } = useFavorites();

  // Filter options are built from the data itself, with item counts
  const categoryOptions = useMemo(
    () => (skins ? countBy(skins, (s) => s.category?.name).sort((a, b) => b.count - a.count) : []),
    [skins]
  );
  const rarityOptions = useMemo(
    () =>
      skins
        ? countBy(skins, (s) => s.rarity?.name, (s) => s.rarity?.color).sort(
            (a, b) => rarityRank(b.value) - rarityRank(a.value)
          )
        : [],
    [skins]
  );

  // Apply search + filters + sort (recomputed only when an input changes)
  const results = useMemo(() => {
    if (!skins) return [];
    return skins
      .filter((s) => !debouncedQuery || s.name.toLowerCase().includes(debouncedQuery))
      .filter((s) => filters.category === 'all' || s.category?.name === filters.category)
      .filter((s) => filters.rarity === 'all' || s.rarity?.name === filters.rarity)
      .filter((s) => !favoritesOnly || favorites.includes(s.id))
      .sort(SORT_OPTIONS[sort].fn);
  }, [skins, debouncedQuery, filters.category, filters.rarity, favoritesOnly, favorites, sort]);

  return (
    <>
      <PageHeader
        eyebrow="GET /skins.json"
        title="Skins"
        description="Every weapon, knife and glove finish. Search by name, filter by weapon type and rarity, and star your favorites."
      />

      <Container className="flex flex-wrap items-start gap-8 py-10">
        {/* Filters sidebar (stacks on top on small screens) */}
        <aside className="flex flex-[1_1_240px] flex-col gap-7 lg:sticky lg:top-24">
          <FilterGroup
            title="Weapon type"
            options={categoryOptions}
            selected={filters.category}
            onSelect={(v) => setFilter('category', v)}
          />
          <FilterGroup
            title="Rarity"
            layout="list"
            options={rarityOptions}
            selected={filters.rarity}
            onSelect={(v) => setFilter('rarity', v)}
          />
        </aside>

        <div className="min-w-0 flex-[999_1_600px]">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="min-w-[240px] flex-1">
              <SearchBar value={query} onChange={setQuery} placeholder="Asiimov, AK-47, Fade…" label="Search skins" />
            </div>
            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              aria-pressed={favoritesOnly}
              className={`flex h-12 items-center gap-2 border px-4 text-sm font-medium ${
                favoritesOnly ? 'border-accent bg-accent text-ink' : 'border-line bg-panel hover:border-line-2'
              }`}
            >
              <StarIcon filled={favoritesOnly} className="h-4 w-4" />
              Favorites ({favorites.length})
            </button>
            <label className="flex h-12 items-center gap-2 text-sm text-muted">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-12 border border-line bg-panel px-3 text-sm text-text focus:border-accent focus:outline-none"
              >
                {Object.entries(SORT_OPTIONS).map(([key, option]) => (
                  <option key={key} value={key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading && <Loader label="Loading skins… (the first load can take a few seconds)" />}
          {error && <ErrorMessage message={error} onRetry={retry} />}

          {skins && results.length === 0 && (
            <EmptyState
              text={favoritesOnly ? 'None of your favorites match these filters.' : 'Try a different search or filter.'}
              onReset={() => {
                resetAll();
                setFavoritesOnly(false);
              }}
            />
          )}

          {results.length > 0 && (
            <>
              <p className="mb-4 font-mono text-xs text-muted">{results.length.toLocaleString('en-US')} results</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
                {results.slice(0, visibleCount).map((skin) => (
                  <SkinCard key={skin.id} skin={skin} />
                ))}
              </div>
              <LoadMore shown={visibleCount} total={results.length} onLoadMore={loadMore} />
            </>
          )}
        </div>
      </Container>
    </>
  );
}
