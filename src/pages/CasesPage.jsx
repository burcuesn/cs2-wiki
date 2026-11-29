import { useMemo, useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import useListControls from '../hooks/useListControls.js';
import { getCrates } from '../services/api.js';
import { countBy } from '../utils/cs2.js';
import Container from '../components/layout/Container.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import FilterGroup from '../components/ui/FilterGroup.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import CaseCard from '../components/cases/CaseCard.jsx';

const dateValue = (crate) => (crate.first_sale_date ? new Date(crate.first_sale_date).getTime() || 0 : 0);

export default function CasesPage() {
  const { data: crates, loading, error, retry } = useFetch(getCrates);
  const { query, setQuery, debouncedQuery, filters, setFilter, visibleCount, loadMore, resetAll } = useListControls(
    ['type'],
    24
  );
  const [sort, setSort] = useState('newest');

  const typeOptions = useMemo(
    () => (crates ? countBy(crates, (c) => c.type).sort((a, b) => b.count - a.count) : []),
    [crates]
  );

  const results = useMemo(() => {
    if (!crates) return [];
    const list = crates
      .filter((c) => !debouncedQuery || c.name.toLowerCase().includes(debouncedQuery))
      .filter((c) => filters.type === 'all' || c.type === filters.type);
    if (sort === 'newest') list.sort((a, b) => dateValue(b) - dateValue(a));
    if (sort === 'oldest') list.sort((a, b) => dateValue(a) - dateValue(b));
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [crates, debouncedQuery, filters.type, sort]);

  return (
    <>
      <PageHeader
        eyebrow="GET /crates.json"
        title="Cases"
        description="Weapon cases, souvenir packages and sticker capsules. Open one to see what's inside and try unboxing it with the real drop odds."
      />

      <Container className="py-10">
        <div className="mb-6 flex flex-wrap items-end gap-4">
          <div className="min-w-[240px] flex-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Chroma, Gamma, Kilowatt…" label="Search cases" />
          </div>
          <label className="flex h-12 items-center gap-2 text-sm text-muted">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-12 border border-line bg-panel px-3 text-sm text-text focus:border-accent focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name (A → Z)</option>
            </select>
          </label>
        </div>

        {typeOptions.length > 0 && (
          <div className="mb-8">
            <FilterGroup title="Type" options={typeOptions} selected={filters.type} onSelect={(v) => setFilter('type', v)} />
          </div>
        )}

        {loading && <Loader label="Loading cases…" />}
        {error && <ErrorMessage message={error} onRetry={retry} />}
        {crates && results.length === 0 && <EmptyState text="Try a different search or type." onReset={resetAll} />}

        {results.length > 0 && (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
              {results.slice(0, visibleCount).map((crate) => (
                <CaseCard key={crate.id} crate={crate} />
              ))}
            </div>
            <LoadMore shown={visibleCount} total={results.length} onLoadMore={loadMore} />
          </>
        )}
      </Container>
    </>
  );
}
