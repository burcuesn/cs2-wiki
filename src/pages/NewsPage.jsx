import { useMemo } from 'react';
import useFetch from '../hooks/useFetch.js';
import useListControls from '../hooks/useListControls.js';
import { getNews } from '../services/api.js';
import { normalizeNews } from '../utils/news.js';
import Container from '../components/layout/Container.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import FilterGroup from '../components/ui/FilterGroup.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import NewsCard from '../components/news/NewsCard.jsx';

const SOURCE_OPTIONS = [
  { value: 'official', label: 'Official updates' },
  { value: 'press', label: 'Press & community' },
];

export default function NewsPage() {
  const { data, loading, error, retry } = useFetch(getNews);
  const { query, setQuery, debouncedQuery, filters, setFilter, visibleCount, loadMore, resetAll } = useListControls(
    ['source'],
    9
  );

  const news = useMemo(() => (data ?? []).map(normalizeNews), [data]);

  const results = useMemo(
    () =>
      news
        .filter(
          (n) =>
            !debouncedQuery ||
            n.title.toLowerCase().includes(debouncedQuery) ||
            n.text.toLowerCase().includes(debouncedQuery)
        )
        .filter(
          (n) =>
            filters.source === 'all' ||
            (filters.source === 'official' && n.isOfficial) ||
            (filters.source === 'press' && !n.isOfficial)
        ),
    [news, debouncedQuery, filters.source]
  );

  const [top, ...rest] = results;

  return (
    <>
      <PageHeader
        eyebrow="GET ISteamNews/GetNewsForApp · appid 730"
        title="News"
        description="Patch notes, official announcements and press coverage for Counter-Strike 2, pulled live from Steam."
      />

      <Container className="py-10">
        <div className="mb-8 flex flex-wrap items-end gap-6">
          <div className="min-w-[240px] flex-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Chicken, Rush, Premier…" label="Search news" />
          </div>
          <FilterGroup
            title="Source"
            options={SOURCE_OPTIONS}
            selected={filters.source}
            onSelect={(v) => setFilter('source', v)}
          />
        </div>

        {loading && <Loader label="Loading news…" cards={6} />}
        {error && <ErrorMessage message={error} onRetry={retry} />}
        {data && results.length === 0 && <EmptyState text="Try a different search or source." onReset={resetAll} />}

        {top && (
          <div className="space-y-6">
            <NewsCard news={top} featured />
            {rest.length > 0 && (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
                {rest.slice(0, visibleCount - 1).map((item) => (
                  <NewsCard key={item.id} news={item} />
                ))}
              </div>
            )}
            <LoadMore shown={visibleCount} total={results.length} onLoadMore={loadMore} />
          </div>
        )}
      </Container>
    </>
  );
}
