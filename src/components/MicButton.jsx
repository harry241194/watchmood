import { Mic, MicOff } from 'lucide-react'

export function MicButton({ isListening, isSupported, onClick }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative w-28 h-28 flex items-center justify-center ${isListening ? 'listening' : ''}`}>
        {/* Outer ring */}
        <div
          className={`absolute inset-0 rounded-full border transition-all duration-300 ${
            isListening ? 'border-google-blue animate-pulse' : 'border-light-border'
          }`}
        />
        {/* Second ring when listening */}
        {isListening && (
          <div className="absolute -inset-3 rounded-full border border-google-blue/20 animate-pulse [animation-delay:0.3s]" />
        )}

        <button
          onClick={onClick}
          disabled={!isSupported}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
          className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 border
            ${isListening
              ? 'bg-google-blue/10 border-google-blue shadow-[0_0_30px_rgba(74,144,226,0.2)]'
              : 'glass-sm border-light-border hover:border-google-blue hover:bg-light-surface'
            }
            disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isListening
            ? <Mic className="w-8 h-8 text-google-blue" strokeWidth={1.5} />
            : <Mic className="w-8 h-8 text-light-text hover:text-google-blue" strokeWidth={1.5} />
          }
        </button>
      </div>

      <p className={`text-sm font-medium transition-colors duration-300 ${
        isListening ? 'text-google-blue' : 'text-light-text'
      }`}>
        {!isSupported ? 'Type below' : isListening ? 'Listening…' : 'Tap to speak'}
      </p>
    </div>
  )
}
