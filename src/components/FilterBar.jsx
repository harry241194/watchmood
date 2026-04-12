const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'movies', label: 'Movies' },
  { value: 'series', label: 'Series' },
]

export function FilterBar({ value, onChange }) {
  return (
    <div className="flex items-center gap-1 glass-sm rounded-full p-1">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`px-6 py-2 text-sm font-medium rounded-full transition-all duration-200
            ${value === f.value
              ? 'bg-google-blue text-white shadow-sm'
              : 'text-dark-text hover:bg-light-surface'
            }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
