import { useState } from 'react'
import { MoodHistory } from '@/components/MoodHistory'
import { RecommendationCard } from '@/components/RecommendationCard'
import { ArrowLeft } from 'lucide-react'

export function History({ history, onClear }) {
  const [selected, setSelected] = useState(null)

  if (selected) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 animate-fade-up">
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-2 text-light-text hover:text-dark-text transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back to history
        </button>

        <div className="mb-8">
          <p className="text-sm text-light-text uppercase tracking-widest mb-2">Mood</p>
          <p className="text-3xl text-dark-text font-bold italic">"{selected.mood}"</p>
        </div>

        <div className="space-y-4">
          {selected.picks?.map((pick, i) => (
            <RecommendationCard key={`${pick.title}-${i}`} pick={pick} index={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <div className="mb-12 animate-fade-up">
        <h1 className="text-4xl font-bold text-dark-text mb-2">Your history</h1>
        <p className="text-light-text">All your mood-based recommendations in one place</p>
      </div>
      <MoodHistory history={history} onSelect={setSelected} onClear={onClear} />
    </div>
  )
}
