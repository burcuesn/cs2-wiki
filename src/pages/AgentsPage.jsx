import { useMemo } from 'react';
import useFetch from '../hooks/useFetch.js';
import useListControls from '../hooks/useListControls.js';
import { getAgents } from '../services/api.js';
import { countBy, rarityRank } from '../utils/cs2.js';
import Container from '../components/layout/Container.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import FilterGroup from '../components/ui/FilterGroup.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import AgentCard from '../components/agents/AgentCard.jsx';

export default function AgentsPage() {
  const { data: agents, loading, error, retry } = useFetch(getAgents);
  const { query, setQuery, debouncedQuery, filters, setFilter, visibleCount, loadMore, resetAll } = useListControls(
    ['team', 'rarity'],
    20
  );

  const teamOptions = useMemo(() => (agents ? countBy(agents, (a) => a.team?.name) : []), [agents]);
  const rarityOptions = useMemo(
    () =>
      agents
        ? countBy(agents, (a) => a.rarity?.name, (a) => a.rarity?.color).sort(
            (a, b) => rarityRank(b.value) - rarityRank(a.value)
          )
        : [],
    [agents]
  );

  const results = useMemo(() => {
    if (!agents) return [];
    return agents
      .filter((a) => !debouncedQuery || a.name.toLowerCase().includes(debouncedQuery))
      .filter((a) => filters.team === 'all' || a.team?.name === filters.team)
      .filter((a) => filters.rarity === 'all' || a.rarity?.name === filters.rarity)
      .sort((a, b) => rarityRank(b.rarity?.name) - rarityRank(a.rarity?.name));
  }, [agents, debouncedQuery, filters.team, filters.rarity]);

  return (
    <>
      <PageHeader
        eyebrow="GET /agents.json"
        title="Agents"
        description="Every playable Terrorist and Counter-Terrorist agent. Filter by team and rarity."
      />

      <Container className="py-10">
        <div className="mb-6">
          <SearchBar value={query} onChange={setQuery} placeholder="Sir Bloody, SEAL, Phoenix…" label="Search agents" />
        </div>
        <div className="mb-8 flex flex-wrap gap-8">
          {teamOptions.length > 0 && (
            <FilterGroup title="Team" options={teamOptions} selected={filters.team} onSelect={(v) => setFilter('team', v)} />
          )}
          {rarityOptions.length > 0 && (
            <FilterGroup
              title="Rarity"
              options={rarityOptions}
              selected={filters.rarity}
              onSelect={(v) => setFilter('rarity', v)}
            />
          )}
        </div>

        {loading && <Loader label="Loading agents…" />}
        {error && <ErrorMessage message={error} onRetry={retry} />}
        {agents && results.length === 0 && <EmptyState text="Try a different search or filter." onReset={resetAll} />}

        {results.length > 0 && (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {results.slice(0, visibleCount).map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
            <LoadMore shown={visibleCount} total={results.length} onLoadMore={loadMore} />
          </>
        )}
      </Container>
    </>
  );
}
