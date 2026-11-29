/**
 * Loading state: a short label plus skeleton cards that match the grid,
 * so the page doesn't jump when real data arrives.
 */
export default function Loader({ label = 'Loading…', cards = 8 }) {
  return (
    <div role="status" aria-live="polite">
      <div className="mb-6 flex items-center gap-3 font-mono text-sm text-muted">
        <span className="h-4 w-4 animate-spin border-2 border-accent border-t-transparent" />
        {label}
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {Array.from({ length: cards }).map((_, i) => (
            <div key={i} className="animate-pulse border border-line bg-panel">
              <div className="h-1 bg-line" />
              <div className="h-36 bg-panel-2" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-1/3 bg-line" />
                <div className="h-5 w-2/3 bg-line" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
