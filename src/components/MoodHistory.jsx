import { Clock, Trash2, ChevronRight } from 'lucide-react'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function MoodHistory({ history, onSelect, onClear }) {
  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="w-8 h-8 text-border mx-auto mb-3" />
        <p className="font-mono text-xs text-muted uppercase tracking-widest">No history yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl text-cream">Past moods</h2>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 font-mono text-[10px] text-muted hover:text-red-400 uppercase tracking-widest transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          Clear all
        </button>
      </div>

      {history.map((entry) => (
        <button
          key={entry.id}
          onClick={() => onSelect(entry)}
          className="w-full text-left bg-surface border border-border hover:border-gold-dim rounded-sm p-4 transition-all duration-200 group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-light text-cream truncate mb-1 leading-snug">
                "{entry.mood}"
              </p>
              <p className="font-mono text-[10px] text-muted uppercase tracking-widest">
                {entry.picks?.length || 0} picks · {timeAgo(entry.createdAt)}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-border group-hover:text-gold-dim transition-colors flex-shrink-0 mt-0.5" />
          </div>
        </button>
      ))}
    </div>
  )
}
