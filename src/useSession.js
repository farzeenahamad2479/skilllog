import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

export default function useSession() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    if (!supabase) return
    // Supabase emits INITIAL_SESSION after restoring storage or processing a confirmation link.
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current))
    return () => data.subscription.unsubscribe()
  }, [])
  return supabase ? session : null
}
