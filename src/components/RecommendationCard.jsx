import { useState, useEffect } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { fetchTrailerUrl } from '@/lib/youtube'

const PLATFORM_STYLES = {
  Netflix: 'bg-red-50 text-red-700 border-red-200',
  'Prime Video': 'bg-blue-50 text-blue-700 border-blue-200',
  'Apple TV+': 'bg-gray-50 text-gray-700 border-gray-200',
}

const PLATFORM_LINKS = {
  Netflix: 'https://www.netflix.com/search?q=',
  'Prime Video': 'https://www.amazon.com/s?k=',
  'Apple TV+': 'https://tv.apple.com/search?term=',
}

export function RecommendationCard({ pick, index }) {
  const [trailerUrl, setTrailerUrl] = useState(null)
  const [trailerLoading, setTrailerLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setTrailerLoading(true)
    fetchTrailerUrl(pick.title, pick.year).then((url) => {
      if (!cancelled) {
        setTrailerUrl(url)
        setTrailerLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [pick.title, pick.year])

  const platformSearch =
    (PLATFORM_LINKS[pick.platform] || '') + encodeURIComponent(pick.title)

  return (
    <div
      className="group glass rounded-xl p-6 grid grid-cols-[auto_1fr_auto] gap-4 items-start transition-all duration-200 animate-scale-in"
      style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'both', opacity: 0 }}
    >
      {/* Index number */}
      <span className="text-2xl font-bold text-google-blue leading-none pt-1 min-w-[32px]">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Body */}
      <div className="min-w-0">
        <h3 className="text-xl font-bold text-dark-text leading-tight mb-2">{pick.title}</h3>

        <div className="flex items-center gap-3 flex-wrap mb-3">
          <span className="text-sm text-light-text">{pick.genre}</span>
          <span className="text-light-text">·</span>
          <span className="text-sm text-light-text">{pick.year}</span>
          <span className="text-light-text">·</span>
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
            pick.type === 'Movie' ? 'bg-google-blue/10 text-google-blue' : 'bg-google-green/10 text-google-green'
          }`}>
            {pick.type}
          </span>
        </div>

        <p className="text-sm text-dark-text leading-relaxed mb-3">{pick.reason}</p>

        {pick.cast && (
          <p className="text-sm text-light-text">
            With {pick.cast}
          </p>
        )}
      </div>

      {/* Right column */}
      <div className="flex flex-col items-end gap-3">
        <span className={`text-xs font-medium px-3 py-1 rounded-full border whitespace-nowrap ${
          PLATFORM_STYLES[pick.platform] || 'bg-light-surface text-dark-text border-light-border'
        }`}>
          {pick.platform}
        </span>

        <div className="flex flex-col gap-2 items-end">
          {trailerUrl && (
            <a
              href={trailerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-light-text hover:text-google-blue transition-colors"
            >
              <Play className="w-4 h-4" />
              Trailer
            </a>
          )}
          {trailerLoading && !trailerUrl && (
            <span className="text-sm text-light-text">…</span>
          )}
          <a
            href={platformSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-light-text hover:text-google-blue transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Watch
          </a>
        </div>
      </div>
    </div>
  )
}
