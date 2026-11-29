import { SearchIcon, CloseIcon } from './Icons.jsx';

/**
 * Controlled search input with a clear button.
 */
export default function SearchBar({ value, onChange, placeholder = 'Search…', label = 'Search' }) {
  return (
    <label className="flex h-12 w-full items-center gap-3 border border-line bg-panel px-4 focus-within:border-accent">
      <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-text placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="flex h-8 w-8 items-center justify-center text-muted hover:text-text"
          aria-label="Clear search"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}
