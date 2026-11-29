import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { getCrateById } from '../services/api.js';
import { formatDate, rarityRank, steamMarketUrl, stripHtml, withAlpha } from '../utils/cs2.js';
import Container from '../components/layout/Container.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import CaseOpener from '../components/cases/CaseOpener.jsx';
import { ExternalIcon } from '../components/ui/Icons.jsx';

export default function CaseDetailPage() {
  const { id } = useParams();
  const { data: crate, loading, error, retry } = useFetch(() => getCrateById(id), [id]);

  // Items sorted from rarest to most common
  const items = useMemo(
    () => [...(crate?.contains ?? [])].sort((a, b) => rarityRank(b.rarity?.name) - rarityRank(a.rarity?.name)),
    [crate]
  );

  if (loading) {
    return (
      <Container className="py-12">
        <Loader label="Loading case…" cards={0} />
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
  if (!crate) {
    return (
      <Container className="py-12">
        <EmptyState title="Case not found" text="There's no case at this address." />
        <div className="mt-6">
          <BackLink to="/cases">All cases</BackLink>
        </div>
      </Container>
    );
  }

  const date = formatDate(crate.first_sale_date);
  const description = stripHtml(crate.description ?? '');
  const rareItems = crate.contains_rare ?? [];

  return (
    <>
      <section className="grid-bg border-b border-line">
        <Container className="py-6">
          <BackLink to="/cases">All cases</BackLink>
          <div className="mt-4 flex flex-wrap items-center gap-10 pb-6">
            <div className="flex flex-[1_1_300px] justify-center">
              {crate.image && <img src={crate.image} alt={crate.name} className="max-h-72 object-contain" />}
            </div>
            <div className="min-w-0 flex-[2_1_420px]">
              <p className="font-mono text-xs tracking-[0.12em] text-accent uppercase">{crate.type ?? 'Case'}</p>
              <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-none sm:text-6xl">{crate.name}</h1>
              {description && <p className="mt-4 max-w-2xl leading-relaxed text-soft">{description}</p>}
              <dl className="mt-6 flex flex-wrap gap-8">
                {date && <Fact label="Released" value={date} />}
                <Fact label="Items" value={items.length} />
                {rareItems.length > 0 && <Fact label="Rare special items" value={rareItems.length} />}
              </dl>
              <a
                href={steamMarketUrl(crate.market_hash_name ?? crate.name)}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex h-12 items-center gap-2 border border-line-2 px-5 font-display text-sm font-semibold tracking-wider uppercase hover:border-accent hover:text-accent"
              >
                View on Steam Market
                <ExternalIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </Container>
      </section>

      <Container className="space-y-12 py-12">
        <CaseOpener crate={crate} />

        {items.length > 0 && (
          <section>
            <h2 className="font-display text-3xl font-bold uppercase">Case contents</h2>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
              {items.map((item) => (
                <ItemTile key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {rareItems.length > 0 && (
          <section>
            <h2 className="font-display text-3xl font-bold uppercase text-[#e4ae39]">★ Rare special items</h2>
            <p className="mt-1 text-sm text-soft">Knives and gloves — only a 0.26% chance per opening.</p>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
              {rareItems.slice(0, 48).map((item) => (
                <ItemTile key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <dt className="font-mono text-[11px] tracking-wider text-muted uppercase">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-bold">{value}</dd>
    </div>
  );
}

// Small tile for an item inside a case. Links to the skin page when possible.
function ItemTile({ item }) {
  const color = item.rarity?.color ?? '#8a94a3';
  const content = (
    <>
      <div className="h-1" style={{ backgroundColor: color }} />
      <div
        className="flex h-28 items-center justify-center p-3"
        style={{ background: `radial-gradient(circle, ${withAlpha(color, 0.18)}, transparent 70%)` }}
      >
        {item.image && <img src={item.image} alt={item.name} loading="lazy" className="max-h-full max-w-full object-contain" />}
      </div>
      <div className="px-3 pb-3">
        <p className="text-sm font-medium leading-snug">{item.name}</p>
        <p className="mt-1 font-mono text-[10px] uppercase" style={{ color }}>
          {item.rarity?.name}
        </p>
      </div>
    </>
  );

  const className = 'block border border-[#1e242c] bg-panel transition-colors hover:border-line-2';
  return item.id?.startsWith('skin') ? (
    <Link to={`/skins/${item.id}`} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
