const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'movies', label: 'Movies' },
  { value: 'series', label: 'Series' },
]

export function FilterBar({ value, onChange }) {
  return (
    <div className="flex items-center gap-1 bg-surface border border-border rounded-sm p-1">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`px-4 py-1.5 text-xs font-mono tracking-widest uppercase rounded-sm transition-all duration-200
            ${value === f.value
              ? 'bg-gold text-black'
              : 'text-muted hover:text-amber'
            }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
