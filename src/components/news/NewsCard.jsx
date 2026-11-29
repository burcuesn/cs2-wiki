import { formatNewsDate } from '../../utils/news.js';
import { ExternalIcon } from '../ui/Icons.jsx';

/**
 * One news article. Opens the full article on Steam / the source site.
 * `featured` renders a larger, two-column version for the top story.
 */
export default function NewsCard({ news, featured = false }) {
  return (
    <a
      href={news.url}
      target="_blank"
      rel="noreferrer"
      className={`group flex border border-[#1e242c] bg-panel transition-colors hover:border-line-2 ${
        featured ? 'flex-col lg:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-panel-2 ${
          featured ? 'aspect-video lg:aspect-auto lg:w-[55%]' : 'aspect-video'
        }`}
      >
        {news.image ? (
          <img
            src={news.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid-bg flex h-full w-full items-center justify-center font-display text-2xl font-bold text-line-2 uppercase">
            CS2 News
          </div>
        )}
        <span
          className={`absolute top-3 left-3 px-2 py-1 font-mono text-[10px] font-bold uppercase ${
            news.isOfficial ? 'bg-accent text-ink' : 'bg-ink/80 text-soft'
          }`}
        >
          {news.isOfficial ? 'Official update' : news.source}
        </span>
      </div>

      <div className={`flex flex-1 flex-col p-5 ${featured ? 'lg:p-8' : ''}`}>
        <p className="font-mono text-[11px] text-muted">
          {formatNewsDate(news.date)}
          {news.author && ` · ${news.author}`}
        </p>
        <h3
          className={`mt-2 font-display font-bold uppercase leading-tight group-hover:text-accent ${
            featured ? 'text-3xl lg:text-4xl' : 'text-xl'
          }`}
        >
          {news.title}
        </h3>
        {news.excerpt && (
          <p className={`mt-3 leading-relaxed text-soft ${featured ? 'text-base' : 'line-clamp-3 text-sm'}`}>
            {news.excerpt}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-mono text-xs text-accent">
          Read full article <ExternalIcon className="h-3.5 w-3.5" />
        </span>
      </div>
    </a>
  );
}
