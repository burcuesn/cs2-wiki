import { withAlpha } from '../../utils/cs2.js';

/**
 * Colored label for an item's rarity. Color comes straight from the API.
 */
export default function RarityBadge({ rarity, size = 'sm' }) {
  if (!rarity?.name) return null;
  const color = rarity.color ?? '#8a94a3';
  const sizeClass = size === 'lg' ? 'px-3 py-1.5 text-xs' : 'px-2 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-bold tracking-wider uppercase ${sizeClass}`}
      style={{ color, backgroundColor: withAlpha(color, 0.12), border: `1px solid ${withAlpha(color, 0.35)}` }}
    >
      <span className="h-1.5 w-1.5" style={{ backgroundColor: color }} />
      {rarity.name}
    </span>
  );
}
