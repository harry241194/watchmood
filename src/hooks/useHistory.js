import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

const LOCAL_KEY = 'watchmood_history'

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
  } catch {
    return []
  }
}

function saveLocal(history) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(history))
}

export function useHistory(user) {
  const [history, setHistory] = useState(loadLocal)

  // Sync from Supabase when user logs in
  useEffect(() => {
    if (!user) return
    ;(async () => {
      const { data } = await supabase
        .from('mood_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (data && data.length > 0) {
        setHistory(data.map((r) => ({ id: r.id, mood: r.mood, picks: r.picks, createdAt: r.created_at })))
      }
    })()
  }, [user])

  const addEntry = useCallback(
    async (mood, picks) => {
      const entry = { id: crypto.randomUUID(), mood, picks, createdAt: new Date().toISOString() }

      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 50)
        saveLocal(next)
        return next
      })

      if (user) {
        await supabase.from('mood_history').insert({
          id: entry.id,
          user_id: user.id,
          mood,
          picks,
          created_at: entry.createdAt,
        })
      }
    },
    [user]
  )

  const clearHistory = useCallback(async () => {
    setHistory([])
    saveLocal([])
    if (user) {
      await supabase.from('mood_history').delete().eq('user_id', user.id)
    }
  }, [user])

  return { history, addEntry, clearHistory }
}
