import { useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { getAgentById } from '../services/api.js';
import { steamMarketUrl, stripHtml, withAlpha } from '../utils/cs2.js';
import Container from '../components/layout/Container.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RarityBadge from '../components/ui/RarityBadge.jsx';
import { ExternalIcon } from '../components/ui/Icons.jsx';

export default function AgentDetailPage() {
  const { id } = useParams();
  const { data: agent, loading, error, retry } = useFetch(() => getAgentById(id), [id]);

  if (loading) {
    return (
      <Container className="py-12">
        <Loader label="Loading agent…" cards={0} />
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
  if (!agent) {
    return (
      <Container className="py-12">
        <EmptyState title="Agent not found" text="There's no agent at this address." />
        <div className="mt-6">
          <BackLink to="/agents">All agents</BackLink>
        </div>
      </Container>
    );
  }

  const [name, faction] = (agent.name ?? '').split(' | ');
  const color = agent.rarity?.color ?? '#8a94a3';
  const description = stripHtml(agent.description ?? '');

  return (
    <section className="grid-bg">
      <Container className="py-6">
        <BackLink to="/agents">All agents</BackLink>
        <div className="mt-4 flex flex-wrap items-end gap-10 pb-12">
          <div
            className="clip-corner flex h-[480px] flex-[1_1_340px] items-end justify-center overflow-hidden bg-panel"
            style={{ background: `linear-gradient(180deg, #13171c 35%, ${withAlpha(color, 0.3)})` }}
          >
            {agent.image && <img src={agent.image} alt={agent.name} className="h-full object-contain object-bottom" />}
          </div>
          <div className="min-w-0 flex-[2_1_420px] pb-4">
            <RarityBadge rarity={agent.rarity} size="lg" />
            <h1 className="mt-5 font-display text-5xl font-bold uppercase leading-none sm:text-6xl">{name}</h1>
            {faction && <p className="mt-2 text-xl text-soft">{faction}</p>}
            {agent.team?.name && (
              <p className="mt-6 font-mono text-xs tracking-wider text-muted uppercase">
                Team: <span className="text-text">{agent.team.name}</span>
              </p>
            )}
            {description && <p className="mt-6 max-w-2xl leading-relaxed whitespace-pre-line text-soft">{description}</p>}
            {agent.collections?.length > 0 && (
              <p className="mt-6 text-sm text-muted">
                Collection: <span className="text-text">{agent.collections.map((c) => c.name).join(', ')}</span>
              </p>
            )}
            <a
              href={steamMarketUrl(agent.market_hash_name ?? agent.name)}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex h-12 items-center gap-2 border border-line-2 px-5 font-display text-sm font-semibold tracking-wider uppercase hover:border-accent hover:text-accent"
            >
              View on Steam Market
              <ExternalIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
