import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/cs2.js';

/**
 * One case/capsule in a grid.
 */
export default function CaseCard({ crate }) {
  const itemCount = (crate.contains?.length ?? 0) + (crate.contains_rare?.length ?? 0);
  const date = formatDate(crate.first_sale_date);

  return (
    <Link
      to={`/cases/${crate.id}`}
      className="group clip-corner flex flex-col bg-panel transition-colors hover:bg-panel-2"
    >
      <div className="flex h-44 items-center justify-center p-5">
        {crate.image ? (
          <img
            src={crate.image}
            alt={crate.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:-translate-y-1"
          />
        ) : (
          <span className="font-mono text-xs text-muted">No image</span>
        )}
      </div>
      <div className="border-t border-line p-4">
        <p className="font-mono text-[11px] tracking-wider text-accent uppercase">{crate.type ?? 'Case'}</p>
        <h3 className="mt-1 font-display text-lg font-bold uppercase leading-tight">{crate.name}</h3>
        <div className="mt-3 flex justify-between font-mono text-[11px] text-muted">
          <span>{itemCount > 0 ? `${itemCount} items` : '—'}</span>
          {date && <span>{date}</span>}
        </div>
      </div>
    </Link>
  );
}
