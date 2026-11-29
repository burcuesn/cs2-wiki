import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CASE_ODDS, withAlpha } from '../../utils/cs2.js';

const ROLL_DURATION = 1800; // ms
const TICK = 90; // ms between preview images while rolling

/**
 * Picks an item using the official CS2 drop odds.
 * If the chosen tier is empty in this case, falls back to any normal item.
 */
function rollItem(contains, containsRare) {
  const roll = Math.random() * 100;
  let cumulative = 0;

  for (const { tier, chance } of CASE_ODDS) {
    cumulative += chance;
    if (roll < cumulative) {
      const pool = tier === 'rare' ? containsRare : contains.filter((item) => item.rarity?.name === tier);
      if (pool.length > 0) {
        return { item: pool[Math.floor(Math.random() * pool.length)], rare: tier === 'rare' };
      }
      break;
    }
  }
  return { item: contains[Math.floor(Math.random() * contains.length)], rare: false };
}

/**
 * "Open case" simulator — just for fun, no real money involved.
 */
export default function CaseOpener({ crate }) {
  const contains = crate.contains ?? [];
  const containsRare = crate.contains_rare ?? [];
  const [rolling, setRolling] = useState(false);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const timers = useRef([]);

  // Stop timers if the user leaves the page mid-roll
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (contains.length === 0) return null;

  function openCase() {
    if (rolling) return;
    setRolling(true);
    setResult(null);

    const interval = setInterval(() => {
      setPreview(contains[Math.floor(Math.random() * contains.length)]);
    }, TICK);

    const finish = setTimeout(() => {
      clearInterval(interval);
      const outcome = rollItem(contains, containsRare);
      setResult(outcome);
      setPreview(null);
      setRolling(false);
      setHistory((prev) => [outcome.item, ...prev].slice(0, 8));
    }, ROLL_DURATION);

    timers.current = [interval, finish];
  }

  const shown = result?.item ?? preview;
  const color = result?.rare ? '#e4ae39' : shown?.rarity?.color ?? '#2e3641';

  return (
    <section className="clip-corner bg-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold uppercase">Case opening simulator</h2>
          <p className="mt-1 text-sm text-soft">Real CS2 odds. No money, no risk.</p>
        </div>
        <button
          type="button"
          onClick={openCase}
          disabled={rolling}
          className="clip-corner h-12 bg-accent px-7 font-display text-sm font-bold tracking-[0.08em] text-ink uppercase hover:bg-[#ffb547] disabled:cursor-wait disabled:opacity-70"
        >
          {rolling ? 'Opening…' : result ? 'Open again' : 'Open case'}
        </button>
      </div>

      <div
        className="mt-6 flex h-64 flex-col items-center justify-center border border-line p-4 transition-colors"
        style={{ background: `radial-gradient(circle, ${withAlpha(color, rolling ? 0.12 : 0.28)}, transparent 70%)` }}
        aria-live="polite"
      >
        {!shown && <p className="font-mono text-sm text-muted">Press the button to open</p>}
        {shown && (
          <div key={result ? 'result' : 'preview'} className={result ? 'animate-pop-in text-center' : 'text-center'}>
            {shown.image && <img src={shown.image} alt={shown.name} className="mx-auto h-36 object-contain" />}
            <p className="mt-3 font-display text-xl font-bold uppercase" style={{ color: result ? color : undefined }}>
              {result?.rare ? `★ ${shown.name}` : shown.name}
            </p>
            {result && (
              <p className="font-mono text-xs uppercase" style={{ color }}>
                {result.rare ? 'Rare special item!' : shown.rarity?.name}
              </p>
            )}
          </div>
        )}
      </div>

      {result && !result.rare && result.item.id?.startsWith('skin') && (
        <div className="mt-3 text-center">
          <Link to={`/skins/${result.item.id}`} className="font-mono text-xs text-accent hover:underline">
            View this skin →
          </Link>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">Recent drops</p>
          <div className="flex flex-wrap gap-2">
            {history.map((item, i) => (
              <div
                key={`${item.id}-${i}`}
                title={item.name}
                className="flex h-14 w-20 items-center justify-center border-b-2 bg-ink p-1"
                style={{ borderBottomColor: item.rarity?.color ?? '#e4ae39' }}
              >
                {item.image && <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-px bg-line font-mono text-[11px] sm:grid-cols-5">
        {CASE_ODDS.map(({ tier, chance }) => (
          <div key={tier} className="bg-panel px-3 py-2">
            <span className="text-muted">{tier === 'rare' ? 'Knife / Gloves' : tier}</span>
            <span className="block text-text">%{chance}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
