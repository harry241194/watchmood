import { useState, useEffect } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { fetchTrailerUrl } from '@/lib/youtube'

const PLATFORM_STYLES = {
  Netflix: 'bg-netflix/10 text-netflix border-netflix/30',
  'Prime Video': 'bg-prime/10 text-prime border-prime/25',
  'Apple TV+': 'bg-white/8 text-white border-white/20',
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
      className="group bg-surface border border-border hover:border-gold-dim rounded-sm p-5 grid grid-cols-[auto_1fr_auto] gap-4 items-start transition-all duration-200 animate-fade-up"
      style={{ animationDelay: `${index * 0.08}s`, animationFillMode: 'both', opacity: 0 }}
    >
      {/* Index number */}
      <span className="font-display text-2xl italic text-gold-dim leading-none pt-1 min-w-[28px]">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Body */}
      <div className="min-w-0">
        <h3 className="font-display text-lg font-bold text-cream leading-tight mb-1">{pick.title}</h3>

        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className="font-mono text-[10px] text-muted uppercase tracking-widest">{pick.genre}</span>
          <span className="text-border text-xs">·</span>
          <span className="font-mono text-[10px] text-muted">{pick.year}</span>
          <span className="text-border text-xs">·</span>
          <span className={`font-mono text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded-sm border ${
            pick.type === 'Movie' ? 'bg-white/5 text-white/50 border-white/10' : 'bg-gold/5 text-gold-dim border-gold/10'
          }`}>
            {pick.type}
          </span>
        </div>

        <p className="text-[13px] font-light text-muted leading-relaxed mb-2">{pick.reason}</p>

        {pick.cast && (
          <p className="font-mono text-[10px] text-muted/60 tracking-wide">
            With {pick.cast}
          </p>
        )}
      </div>

      {/* Right column */}
      <div className="flex flex-col items-end gap-2">
        <span className={`font-mono text-[9px] uppercase tracking-wider px-2 py-1 rounded-sm border whitespace-nowrap ${
          PLATFORM_STYLES[pick.platform] || 'bg-white/5 text-muted border-border'
        }`}>
          {pick.platform}
        </span>

        <div className="flex flex-col gap-1.5 items-end">
          {trailerUrl && (
            <a
              href={trailerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-mono text-[10px] text-muted hover:text-amber transition-colors uppercase tracking-widest"
            >
              <Play className="w-3 h-3" />
              Trailer
            </a>
          )}
          {trailerLoading && !trailerUrl && (
            <span className="font-mono text-[10px] text-border uppercase tracking-widest">…</span>
          )}
          <a
            href={platformSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-mono text-[10px] text-muted hover:text-amber transition-colors uppercase tracking-widest"
          >
            <ExternalLink className="w-3 h-3" />
            Watch
          </a>
        </div>
      </div>
    </div>
  )
}
