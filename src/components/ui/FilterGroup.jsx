/**
 * A titled group of filter options (chips or a vertical list).
 * options: [{ value, label?, count?, color? }]
 * The first chip is always "All".
 */
export default function FilterGroup({ title, options, selected, onSelect, layout = 'chips' }) {
  const isList = layout === 'list';

  return (
    <fieldset>
      <legend className="mb-3 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">{title}</legend>
      <div className={isList ? 'flex flex-col gap-0.5' : 'flex flex-wrap gap-1.5'}>
        <FilterOption
          label="All"
          active={selected === 'all'}
          onClick={() => onSelect('all')}
          isList={isList}
        />
        {options.map((option) => (
          <FilterOption
            key={option.value}
            label={option.label ?? option.value}
            count={option.count}
            color={option.color}
            active={selected === option.value}
            onClick={() => onSelect(option.value)}
            isList={isList}
          />
        ))}
      </div>
    </fieldset>
  );
}

function FilterOption({ label, count, color, active, onClick, isList }) {
  if (isList) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`flex h-10 items-center gap-3 px-3 text-left text-sm transition-colors ${
          active ? 'bg-panel-2 text-text' : 'text-soft hover:bg-panel hover:text-text'
        }`}
      >
        <span
          className="h-2.5 w-2.5 shrink-0"
          style={{ backgroundColor: color ?? (active ? '#ff9f1c' : '#2e3641') }}
        />
        <span className="flex-1 truncate">{label}</span>
        {count !== undefined && <span className="font-mono text-xs text-muted">{count}</span>}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-9 px-3.5 text-[13px] font-medium transition-colors ${
        active
          ? 'bg-accent font-semibold text-ink'
          : 'border border-line bg-panel text-text hover:border-line-2'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`ml-1.5 font-mono text-[11px] ${active ? 'text-ink/70' : 'text-muted'}`}>{count}</span>
      )}
    </button>
  );
}
