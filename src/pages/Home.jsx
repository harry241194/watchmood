import { useState, useCallback } from 'react'
import { MicButton } from '@/components/MicButton'
import { FilterBar } from '@/components/FilterBar'
import { RecommendationCard } from '@/components/RecommendationCard'
import { useSpeech } from '@/hooks/useSpeech'
import { Sparkles } from 'lucide-react'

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
      const endpoint = '/.netlify/functions/recommend'
      const res = await fetch(endpoint, {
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
    <div className="min-h-screen bg-gradient-to-br from-white via-light-surface to-light-surface">
      <div className="max-w-3xl mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-up">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Sparkles className="w-8 h-8 text-google-blue animate-float" />
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-google-blue via-google-red to-google-green bg-clip-text text-transparent">
              WatchMood
            </h1>
            <Sparkles className="w-8 h-8 text-google-green animate-float" style={{ animationDelay: '0.5s' }} />
          </div>
          <h2 className="text-3xl text-dark-text font-light mb-3">
            What's your mood?
          </h2>
          <p className="text-light-text text-lg">AI-powered recommendations from trusted entertainment sources</p>
        </div>

        {/* Search Input */}
        <div className="mb-8 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="glass rounded-3xl p-1">
            <div className="flex gap-2 items-start">
              <MicButton isListening={isListening} isSupported={isSupported} onClick={toggle} />
              <textarea
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder='e.g. "Something thrilling and dark, a mind-bending crime drama…"'
                rows={2}
                className="flex-1 bg-transparent text-dark-text placeholder-light-text font-light resize-none focus:outline-none leading-relaxed px-4 py-3"
              />
              <button
                onClick={getRecommendationsHandler}
                disabled={!mood.trim() || loading}
                className="button-primary self-end mr-2"
              >
                Find
              </button>
            </div>
          </div>
          {!isSupported && (
            <p className="text-light-text text-sm mt-2">💡 Voice not supported in this browser</p>
          )}
        </div>

        {/* Filter Bar */}
        <div className="flex justify-center mb-12 animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <FilterBar value={filter} onChange={handleFilterChange} />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
            <div className="glass rounded-2xl p-8 text-center">
              <div className="flex justify-center gap-2 mb-4">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-full bg-gradient-to-r from-google-blue to-google-green animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
              <p className="text-light-text">Curating your picks...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-8 animate-fade-in">
            <div className="glass border-l-4 border-google-red rounded-xl p-4 bg-red-50/50">
              <p className="text-google-red font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {hasResult && picks.length > 0 && (
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 mb-8">
              <h2 className="text-3xl font-bold text-dark-text">Your picks</h2>
              <span className="glass px-4 py-1 rounded-full text-light-text text-sm">{picks.length} results</span>
            </div>

            <div className="space-y-4">
              {picks.map((pick, i) => (
                <div
                  key={`${pick.title}-${i}`}
                  className="animate-scale-in"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <RecommendationCard pick={pick} index={i} />
                </div>
              ))}
            </div>

            <button
              onClick={reset}
              className="button-secondary mt-8 w-full md:w-auto"
            >
              Try Another Search
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
