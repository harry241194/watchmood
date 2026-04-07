import { Mic, MicOff } from 'lucide-react'

export function MicButton({ isListening, isSupported, onClick }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative w-28 h-28 flex items-center justify-center ${isListening ? 'listening' : ''}`}>
        {/* Outer ring */}
        <div
          className={`absolute inset-0 rounded-full border transition-all duration-300 ${
            isListening ? 'border-gold animate-pulse-ring' : 'border-border'
          }`}
        />
        {/* Second ring when listening */}
        {isListening && (
          <div className="absolute -inset-3 rounded-full border border-gold/20 animate-pulse-ring [animation-delay:0.3s]" />
        )}

        <button
          onClick={onClick}
          disabled={!isSupported}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
          className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 border
            ${isListening
              ? 'bg-gold/10 border-gold shadow-[0_0_30px_rgba(201,168,76,0.2)]'
              : 'bg-surface border-border hover:border-gold-dim hover:bg-[#1e1e1e]'
            }
            disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {isListening
            ? <Mic className="w-8 h-8 text-gold" strokeWidth={1.5} />
            : <Mic className="w-8 h-8 text-muted group-hover:text-amber" strokeWidth={1.5} />
          }
        </button>
      </div>

      <p className={`font-mono text-xs tracking-widest uppercase transition-colors duration-300 ${
        isListening ? 'text-gold' : 'text-muted'
      }`}>
        {!isSupported ? 'Type below' : isListening ? 'Listening…' : 'Tap to speak'}
      </p>
    </div>
  )
}
