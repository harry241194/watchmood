import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { History } from '@/pages/History'
import { AuthModal } from '@/components/AuthModal'
import { useHistory } from '@/hooks/useHistory'
import { supabase } from '@/lib/supabase'
import { User, Clock, LogOut, LogIn } from 'lucide-react'

function Nav({ user, onAuthClick, onSignOut }) {
  return (
    <nav className="fixed top-0 inset-x-0 z-40 border-b border-light-border bg-white/80 backdrop-blur-md">
      <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
        <NavLink to="/" className="text-2xl font-bold bg-gradient-to-r from-google-blue via-google-red to-google-green bg-clip-text text-transparent">
          WatchMood
        </NavLink>

        <div className="flex items-center gap-1">
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                isActive ? 'bg-google-blue text-white' : 'text-dark-text hover:bg-light-surface'
              }`
            }
          >
            <Clock className="w-4 h-4" />
            History
          </NavLink>

          {user ? (
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-light-border">
              <span className="text-dark-text font-medium truncate max-w-[120px]">
                {user.email?.split('@')[0]}
              </span>
              <button
                onClick={onSignOut}
                className="text-light-text hover:text-google-red transition-colors p-2 rounded-full hover:bg-light-surface"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAuthClick}
              className="flex items-center gap-2 ml-4 button-primary"
            >
              <LogIn className="w-4 h-4" />
              Sign in
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

function AuthPrompt({ onSignIn }) {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-20">
      <div className="glass rounded-3xl p-10 text-center max-w-xl">
        <p className="uppercase tracking-[0.3em] text-[11px] text-light-text mb-4">Private app</p>
        <h1 className="text-4xl font-bold text-dark-text mb-4">Sign in to continue</h1>
        <p className="text-light-text mb-8">
          Your mood history is saved per user and is only visible after signing in with Google or email.
        </p>
        <button
          onClick={onSignIn}
          className="button-primary"
        >
          Sign in now
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [showAuth, setShowAuth] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const { history, addEntry, clearHistory } = useHistory(user)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
      if (!data.session?.user) setShowAuth(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
      if (session?.user) {
        setShowAuth(false)
      } else {
        setShowAuth(true)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    setUser(null)
    setShowAuth(true)
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-white via-light-surface to-light-surface">
        <Nav user={user} onAuthClick={() => setShowAuth(true)} onSignOut={handleSignOut} />

        <main className="pt-16 relative z-10">
          {authLoading ? (
            <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
              <div className="glass rounded-3xl p-8 text-center">
                <p className="text-light-text">Checking your session…</p>
              </div>
            </div>
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  user ? <Home onSave={addEntry} /> : <AuthPrompt onSignIn={() => setShowAuth(true)} />
                }
              />
              <Route
                path="/history"
                element={
                  user ? <History history={history} onClear={clearHistory} /> : <AuthPrompt onSignIn={() => setShowAuth(true)} />
                }
              />
            </Routes>
          )}
        </main>

        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    </BrowserRouter>
  )
}
