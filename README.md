# WatchMood 🎬

> Tell it your vibe. Get your next watch.

A voice-first OTT recommendation app powered by Claude AI. Speak your mood, get 5 curated picks from Netflix, Prime Video, and Apple TV+ — with trailer links and mood history.

---

## Features

- 🎙️ **Voice input** via Web Speech API (Chrome recommended)
- 🧠 **AI recommendations** via Claude (server-side, API key never exposed)
- 🎬 **Trailer links** via YouTube Data API
- 📺 **Filter** by Movies / Series / All
- 🕓 **Mood history** saved locally and synced to Supabase when signed in
- 🔐 **Auth** via Supabase (Google OAuth + email/password)
- 🚀 **Deployed on Netlify** with serverless functions

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Vite + React + Tailwind CSS |
| AI | Anthropic Claude (via Netlify Function) |
| Auth + DB | Supabase |
| Trailers | YouTube Data API v3 |
| Hosting | Netlify |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/watchmood.git
cd watchmood
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

```env
# Anthropic (server-side only — never expose this in the frontend)
ANTHROPIC_API_KEY=sk-ant-...

# Supabase (safe to expose — these are public keys)
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# YouTube Data API v3 (safe to expose)
VITE_YOUTUBE_API_KEY=AIza...
```

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. To enable Google OAuth:
   - Go to **Authentication → Providers → Google**
   - Add your Google OAuth client ID and secret
   - Set redirect URL to `https://YOUR_NETLIFY_URL` and `http://localhost:5173`

### 4. Get a YouTube API key (optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable **YouTube Data API v3**
3. Create an API key and add it to `.env`
4. Restrict the key to your domain in production

### 5. Run locally

```bash
npm run dev
```

For local Netlify Functions (recommended):

```bash
npm install -g netlify-cli
netlify dev
```

This runs on `http://localhost:8888` with functions available at `/api/recommend`.

---

## Deploying to Netlify

### Option A — Netlify UI (easiest)

1. Push your repo to GitHub
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import from Git**
3. Select your repo
4. Build settings are auto-detected from `netlify.toml`
5. Go to **Site settings → Environment variables** and add all keys from `.env`
6. Deploy 🚀

### Option B — Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify env:set ANTHROPIC_API_KEY sk-ant-...
netlify env:set VITE_SUPABASE_URL https://xxxx.supabase.co
netlify env:set VITE_SUPABASE_ANON_KEY eyJ...
netlify env:set VITE_YOUTUBE_API_KEY AIza...
netlify deploy --prod
```

---

## Project Structure

```
watchmood/
├── netlify/
│   └── functions/
│       └── recommend.js      # Serverless function — Anthropic API call
├── src/
│   ├── components/
│   │   ├── AuthModal.jsx     # Sign in / sign up modal
│   │   ├── FilterBar.jsx     # Movies / Series / All toggle
│   │   ├── MicButton.jsx     # Animated mic with listening state
│   │   ├── MoodHistory.jsx   # Past mood entries list
│   │   └── RecommendationCard.jsx  # Pick card with trailer + watch links
│   ├── hooks/
│   │   ├── useSpeech.js      # Web Speech API wrapper
│   │   └── useHistory.js     # Local storage + Supabase sync
│   ├── lib/
│   │   ├── supabase.js       # Supabase client
│   │   └── youtube.js        # YouTube trailer search
│   ├── pages/
│   │   ├── Home.jsx          # Main mic + results page
│   │   └── History.jsx       # Past moods page
│   ├── App.jsx               # Router + auth + nav
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles + Tailwind
├── supabase-schema.sql       # DB schema + RLS policies
├── .env.example
├── netlify.toml
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## Browser Support

| Feature | Chrome | Firefox | Safari |
|---------|--------|---------|--------|
| Voice input | ✅ | ❌ | ⚠️ Partial |
| Text fallback | ✅ | ✅ | ✅ |
| Auth + history | ✅ | ✅ | ✅ |

Voice uses the Web Speech API — Chrome gives the best experience. A text input fallback is shown automatically if the browser doesn't support it.

---

## License

MIT
