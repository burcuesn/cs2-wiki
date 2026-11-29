/**
 * Error state with an optional "try again" button.
 */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div role="alert" className="border border-[#5a2323] bg-[#1d1214] p-6">
      <p className="font-display text-lg font-bold uppercase text-[#ff6b6b]">Couldn't load data</p>
      <p className="mt-1 text-sm text-soft">
        {message || 'Something went wrong.'} Check your connection and try again.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 h-11 border border-line-2 px-5 font-display text-sm font-semibold uppercase tracking-wider hover:border-accent hover:text-accent"
        >
          Try again
        </button>
      )}
    </div>
  );
}
