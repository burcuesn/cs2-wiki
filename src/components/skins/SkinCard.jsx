import { Link } from 'react-router-dom';
import { splitName, withAlpha } from '../../utils/cs2.js';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import FloatBar from '../ui/FloatBar.jsx';
import { StarIcon } from '../ui/Icons.jsx';

/**
 * One skin in a grid. The whole card links to the detail page;
 * the star button (a sibling of the link, not inside it) toggles favorite.
 */
export default function SkinCard({ skin }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { weapon, finish } = splitName(skin.name);
  const color = skin.rarity?.color ?? '#8a94a3';
  const favorite = isFavorite(skin.id);

  return (
    <article className="group relative flex flex-col border border-[#1e242c] bg-panel transition-colors hover:border-line-2">
      <div className="h-1" style={{ backgroundColor: color }} />

      <div
        className="flex h-40 items-center justify-center p-4"
        style={{ background: `radial-gradient(circle at 50% 60%, ${withAlpha(color, 0.18)}, transparent 70%)` }}
      >
        {skin.image ? (
          <img
            src={skin.image}
            alt={skin.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="font-mono text-xs text-muted">No image</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
          <span className="truncate text-muted">{skin.weapon?.name ?? weapon}</span>
          <span className="shrink-0 uppercase" style={{ color }}>
            {skin.rarity?.name}
          </span>
        </div>

        <h3 className="mt-1 font-display text-lg font-bold uppercase leading-tight">
          {/* The link's ::after stretches over the whole card */}
          <Link to={`/skins/${skin.id}`} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
            {finish}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {skin.stattrak && <Tag color="#cf6a32">StatTrak™</Tag>}
          {skin.souvenir && <Tag color="#ffd700">Souvenir</Tag>}
        </div>

        <div className="mt-auto pt-4">
          <FloatBar min={skin.min_float} max={skin.max_float} color={color} />
        </div>
      </div>

      <button
        type="button"
        onClick={() => toggleFavorite(skin.id)}
        aria-pressed={favorite}
        aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        className={`absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center border transition-colors ${
          favorite
            ? 'border-accent bg-accent text-ink'
            : 'border-line bg-ink/70 text-muted opacity-100 hover:text-accent md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100'
        }`}
      >
        <StarIcon filled={favorite} className="h-4 w-4" />
      </button>
    </article>
  );
}

function Tag({ color, children }) {
  return (
    <span
      className="px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase"
      style={{ color, backgroundColor: withAlpha(color, 0.12) }}
    >
      {children}
    </span>
  );
}
