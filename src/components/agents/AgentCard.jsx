import { Link } from 'react-router-dom';
import { withAlpha } from '../../utils/cs2.js';

/**
 * One agent in a grid. Agent names look like "Name | Faction".
 */
export default function AgentCard({ agent }) {
  const [name, faction] = (agent.name ?? '').split(' | ');
  const color = agent.rarity?.color ?? '#8a94a3';
  const isT = agent.team?.id === 'terrorists' || /^terror/i.test(agent.team?.name ?? '');

  return (
    <Link
      to={`/agents/${agent.id}`}
      className="group flex flex-col overflow-hidden border border-[#1e242c] bg-panel transition-colors hover:border-line-2"
    >
      <div
        className="relative flex h-64 items-end justify-center overflow-hidden"
        style={{ background: `linear-gradient(180deg, transparent 30%, ${withAlpha(color, 0.22)})` }}
      >
        {agent.image ? (
          <img
            src={agent.image}
            alt={agent.name}
            loading="lazy"
            className="h-full w-auto object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="mb-10 font-mono text-xs text-muted">No image</span>
        )}
        {agent.team?.name && (
          <span
            className={`absolute top-3 left-3 px-2 py-1 font-mono text-[10px] font-bold uppercase ${
              isT ? 'bg-[#3a2a12] text-[#ffb547]' : 'bg-[#13243a] text-[#7ab8ff]'
            }`}
          >
            {isT ? 'T' : 'CT'}
          </span>
        )}
      </div>
      <div className="border-t-2 p-4" style={{ borderTopColor: color }}>
        <h3 className="font-display text-lg font-bold uppercase leading-tight">{name}</h3>
        {faction && <p className="mt-1 truncate text-sm text-muted">{faction}</p>}
      </div>
    </Link>
  );
}
