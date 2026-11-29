/**
 * "Load more" button + "showing X / Y" counter for client-side pagination.
 */
export default function LoadMore({ shown, total, onLoadMore }) {
  if (total === 0) return null;

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <p className="font-mono text-xs text-muted">
        Showing {Math.min(shown, total)} / {total}
      </p>
      {shown < total && (
        <button
          type="button"
          onClick={onLoadMore}
          className="clip-corner h-12 border border-accent-dark bg-panel px-9 font-display text-sm font-bold tracking-[0.1em] text-accent uppercase hover:bg-accent hover:text-ink"
        >
          Load more
        </button>
      )}
    </div>
  );
}
