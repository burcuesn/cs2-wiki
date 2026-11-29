/**
 * Shown when search/filters return no results.
 */
export default function EmptyState({ title = 'No results found', text, onReset }) {
  return (
    <div className="border border-dashed border-line-2 px-6 py-16 text-center">
      <p className="font-display text-2xl font-bold uppercase">{title}</p>
      {text && <p className="mt-2 text-sm text-soft">{text}</p>}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 h-11 border border-line-2 px-5 font-display text-sm font-semibold tracking-wider uppercase hover:border-accent hover:text-accent"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
