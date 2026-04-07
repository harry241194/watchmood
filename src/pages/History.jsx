import { useState } from 'react'
import { MoodHistory } from '@/components/MoodHistory'
import { RecommendationCard } from '@/components/RecommendationCard'
import { ArrowLeft } from 'lucide-react'

export function History({ history, onClear }) {
  const [selected, setSelected] = useState(null)

  if (selected) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 animate-fade-up">
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-2 font-mono text-[10px] text-muted hover:text-amber uppercase tracking-widest mb-10 transition-colors"
        >
          <ArrowLeft className="w-3 h-3" /> Back to history
        </button>

        <div className="mb-8">
          <p className="font-mono text-[10px] text-gold-dim uppercase tracking-widest mb-2">Mood</p>
          <p className="font-display text-2xl text-cream italic">"{selected.mood}"</p>
        </div>

        <div className="space-y-3">
          {selected.picks?.map((pick, i) => (
            <RecommendationCard key={`${pick.title}-${i}`} pick={pick} index={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="mb-10 animate-fade-up">
        <p className="font-mono text-xs text-gold tracking-[0.4em] uppercase mb-3">WatchMood</p>
        <h1 className="font-display text-4xl text-cream">Your history</h1>
      </div>
      <MoodHistory history={history} onSelect={setSelected} onClear={onClear} />
    </div>
  )
}
