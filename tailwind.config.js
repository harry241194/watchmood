/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        mono: ['"DM Mono"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        black: '#080808',
        deep: '#0f0f0f',
        surface: '#161616',
        border: '#2a2a2a',
        gold: '#c9a84c',
        'gold-dim': '#7a6330',
        amber: '#e8c57a',
        cream: '#f0ece4',
        muted: '#7a7570',
        netflix: '#E50914',
        prime: '#00A8E1',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
        'pulse-ring': 'pulseRing 1.5s ease-in-out infinite',
        'film-flicker': 'filmFlicker 0.8s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(16px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        pulseRing: {
          '0%, 100%': { transform: 'scale(1)', opacity: 0.6 },
          '50%': { transform: 'scale(1.08)', opacity: 1 },
        },
        filmFlicker: {
          '0%, 100%': { background: 'transparent' },
          '50%': { background: '#7a6330' },
        },
      },
    },
  },
  plugins: [],
}
