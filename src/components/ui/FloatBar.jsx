// Wear ranges in CS2 (by float value)
const WEAR_ZONES = [
  { label: 'FN', name: 'Factory New', from: 0, to: 0.07 },
  { label: 'MW', name: 'Minimal Wear', from: 0.07, to: 0.15 },
  { label: 'FT', name: 'Field-Tested', from: 0.15, to: 0.38 },
  { label: 'WW', name: 'Well-Worn', from: 0.38, to: 0.45 },
  { label: 'BS', name: 'Battle-Scarred', from: 0.45, to: 1 },
];

/**
 * Visualises a skin's possible float (wear) range on the 0–1 scale.
 * `detailed` also shows the five wear zones underneath.
 */
export default function FloatBar({ min, max, color = '#ff9f1c', detailed = false }) {
  if (min === null || min === undefined || max === null || max === undefined) return null;

  return (
    <div>
      <div className="mb-1.5 flex justify-between font-mono text-[10px] text-muted">
        <span>FLOAT</span>
        <span>
          {Number(min).toFixed(2)} — {Number(max).toFixed(2)}
        </span>
      </div>
      <div className="relative h-1.5 bg-line" role="img" aria-label={`Float range ${min} to ${max}`}>
        <div
          className="absolute inset-y-0"
          style={{ left: `${min * 100}%`, width: `${(max - min) * 100}%`, backgroundColor: color }}
        />
      </div>
      {detailed && (
        <div className="mt-1 flex font-mono text-[10px] text-muted">
          {WEAR_ZONES.map((zone) => {
            const possible = max > zone.from && min < zone.to;
            return (
              <span
                key={zone.label}
                title={zone.name}
                className={`border-l border-line pl-1 pt-1 ${possible ? 'text-soft' : 'text-line-2 line-through'}`}
                style={{ width: `${(zone.to - zone.from) * 100}%` }}
              >
                {zone.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
