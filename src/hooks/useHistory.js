import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export function useHistory(user) {
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (!user?.id) {
      setHistory([])
      return
    }

    ;(async () => {
      const { data, error } = await supabase
        .from('mood_history')
        .select('id, mood, picks, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        console.warn('Failed to load history:', error.message)
        return
      }

      setHistory(
        (data || []).map((r) => ({
          id: r.id,
          mood: r.mood,
          picks: r.picks,
          createdAt: r.created_at,
        }))
      )
    })()
  }, [user])

  const addEntry = useCallback(
    async (mood, picks) => {
      if (!user?.id) return

      const entry = {
        id: crypto.randomUUID(),
        mood,
        picks,
        createdAt: new Date().toISOString(),
      }

      setHistory((prev) => [entry, ...prev].slice(0, 50))

      const { error } = await supabase.from('mood_history').insert({
        id: entry.id,
        user_id: user.id,
        mood,
        picks,
        created_at: entry.createdAt,
      })

      if (error) {
        console.warn('Failed to save history:', error.message)
      }
    },
    [user]
  )

  const clearHistory = useCallback(async () => {
    setHistory([])
    if (!user?.id) return

    const { error } = await supabase.from('mood_history').delete().eq('user_id', user.id)
    if (error) {
      console.warn('Failed to clear history:', error.message)
    }
  }, [user])

  return { history, addEntry, clearHistory }
}
