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
    <nav className="fixed top-0 inset-x-0 z-40 border-b border-border bg-black/80 backdrop-blur-md">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <NavLink to="/" className="font-display text-lg text-gold italic">
          WatchMood
        </NavLink>

        <div className="flex items-center gap-1">
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-sm transition-colors ${
                isActive ? 'text-gold' : 'text-muted hover:text-amber'
              }`
            }
          >
            <Clock className="w-3 h-3" />
            History
          </NavLink>

          {user ? (
            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-border">
              <span className="font-mono text-[10px] text-muted truncate max-w-[120px]">
                {user.email?.split('@')[0]}
              </span>
              <button
                onClick={onSignOut}
                className="text-muted hover:text-red-400 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAuthClick}
              className="flex items-center gap-1.5 ml-2 font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 border border-border hover:border-gold-dim text-muted hover:text-amber rounded-sm transition-all"
            >
              <LogIn className="w-3 h-3" />
              Sign in
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [showAuth, setShowAuth] = useState(false)
  const { history, addEntry, clearHistory } = useHistory(user)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) setShowAuth(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black text-cream font-sans">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[radial-gradient(ellipse,rgba(201,168,76,0.05)_0%,transparent_70%)] pointer-events-none z-0" />

        <Nav user={user} onAuthClick={() => setShowAuth(true)} onSignOut={handleSignOut} />

        <main className="pt-14 relative z-10">
          <Routes>
            <Route path="/" element={<Home onSave={addEntry} />} />
            <Route path="/history" element={<History history={history} onClear={clearHistory} />} />
          </Routes>
        </main>

        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    </BrowserRouter>
  )
}
