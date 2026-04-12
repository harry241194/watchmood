import { useState, useCallback } from 'react'
import { MicButton } from '@/components/MicButton'
import { FilterBar } from '@/components/FilterBar'
import { RecommendationCard } from '@/components/RecommendationCard'
import { useSpeech } from '@/hooks/useSpeech'
import { Loader } from 'lucide-react'

export function Home({ onSave }) {
  const [mood, setMood] = useState('')
  const [filter, setFilter] = useState('all')
  const [picks, setPicks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasResult, setHasResult] = useState(false)

  const handleTranscript = useCallback((text) => setMood(text), [])
  const { isListening, isSupported, toggle } = useSpeech({ onTranscript: handleTranscript })

  function handleFilterChange(value) {
    setFilter(value)
    setPicks([])
    setHasResult(false)
    setError('')
  }

  async function getRecommendationsHandler() {
    if (!mood.trim()) return
    setError('')
    setLoading(true)
    setPicks([])
    setHasResult(false)

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: mood.trim(), filter }),
      })
      const text = await res.text()
      let data
      try {
        data = text ? JSON.parse(text) : null
      } catch (parseError) {
        throw new Error(`Invalid response from server: ${text}`)
      }
      if (!res.ok) throw new Error(data?.error || `Request failed: ${res.status}`)
      setPicks(data.picks)
      setHasResult(true)
      onSave?.(mood.trim(), data.picks)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setMood('')
    setPicks([])
    setHasResult(false)
    setError('')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      {/* Hero */}
      <div className="text-center mb-16 animate-fade-up">
        <p className="font-mono text-xs text-gold tracking-[0.4em] uppercase mb-4">WatchMood</p>
        <h1 className="font-display text-5xl md:text-6xl text-cream mb-4 leading-none">
          What's your <em className="text-gold italic">mood</em>?
        </h1>
        <p className="font-sans text-sm text-muted font-light">Speak your vibe. Get your next watch.</p>
      </div>

      {/* Divider */}
      <div className="w-px h-10 bg-gradient-to-b from-transparent via-gold-dim to-transparent mx-auto mb-12" />

      {/* Mic + Input */}
      <div className="flex flex-col items-center gap-6 mb-8">
        <MicButton isListening={isListening} isSupported={isSupported} onClick={toggle} />

        {!isSupported && (
          <p className="text-xs text-muted font-mono bg-surface border border-border rounded-sm px-4 py-2">
            Voice not supported in this browser — type below instead
          </p>
        )}

        {/* Transcript / text box */}
        <div className={`w-full bg-surface border rounded-sm p-4 flex gap-3 items-start transition-colors duration-300 ${
          mood ? 'border-gold-dim' : 'border-border'
        }`}>
          <span className="font-mono text-[10px] text-gold-dim pt-0.5 flex-shrink-0">you</span>
          <textarea
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            placeholder='e.g. "Something thrilling and dark, a mind-bending crime drama…"'
            rows={2}
            className="flex-1 bg-transparent text-sm text-cream placeholder-muted font-light resize-none focus:outline-none leading-relaxed"
          />
          <button
            onClick={getRecommendationsHandler}
            disabled={!mood.trim() || loading}
            className="flex-shrink-0 bg-gold hover:bg-amber disabled:bg-border disabled:text-muted text-black font-mono text-[11px] tracking-widest uppercase px-4 py-2 rounded-sm transition-all self-end"
          >
            Find →
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex justify-center mb-10">
        <FilterBar value={filter} onChange={handleFilterChange} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center gap-4 py-12 animate-fade-in">
          <div className="flex gap-1.5 items-center">
            {[0,1,2,3,4].map(i => (
              <div
                key={i}
                className="w-2 h-3 border border-gold-dim rounded-sm animate-film-flicker"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="font-mono text-xs text-muted uppercase tracking-widest">Curating your picks…</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900/10 border border-red-900/30 rounded-sm p-4 mb-6 animate-fade-in">
          <p className="font-mono text-xs text-red-400">{error}</p>
        </div>
      )}

      {/* Results */}
      {hasResult && picks.length > 0 && (
        <div className="animate-fade-up">
          <div className="flex items-baseline gap-3 mb-5">
            <h2 className="font-display text-2xl text-cream">Your picks</h2>
            <span className="font-mono text-xs text-muted">{picks.length} results</span>
          </div>

          <div className="space-y-3">
            {picks.map((pick, i) => (
              <RecommendationCard key={`${pick.title}-${i}`} pick={pick} index={i} />
            ))}
          </div>

          <button
            onClick={reset}
            className="mt-6 border border-border hover:border-gold-dim text-muted hover:text-amber font-mono text-[10px] uppercase tracking-widest px-5 py-2 rounded-sm transition-all"
          >
            ← Try again
          </button>
        </div>
      )}
    </div>
  )
}
