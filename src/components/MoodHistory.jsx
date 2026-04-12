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
      <div className="text-center py-16">
        <Clock className="w-12 h-12 text-light-text mx-auto mb-4" />
        <p className="text-light-text">No history yet</p>
        <p className="text-sm text-light-text mt-2">Your mood-based recommendations will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-dark-text">Past moods</h2>
        <button
          onClick={onClear}
          className="flex items-center gap-2 text-light-text hover:text-google-red transition-colors px-4 py-2 rounded-full hover:bg-light-surface"
        >
          <Trash2 className="w-4 h-4" />
          Clear all
        </button>
      </div>

      {history.map((entry) => (
        <button
          key={entry.id}
          onClick={() => onSelect(entry)}
          className="w-full text-left glass hover:bg-light-surface rounded-xl p-6 transition-all duration-200 group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-lg font-medium text-dark-text truncate mb-2 leading-snug">
                "{entry.mood}"
              </p>
              <p className="text-sm text-light-text">
                {entry.picks?.length || 0} recommendations · {timeAgo(entry.createdAt)}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-light-text group-hover:text-google-blue transition-colors flex-shrink-0 mt-1" />
          </div>
        </button>
      ))}
    </div>
  )
}
