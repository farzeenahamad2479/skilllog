import { createClient } from '@supabase/supabase-js'

function initializeSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  // Only Supabase publishable keys belong in a Vite client module.
  if (!url || !publishableKey?.startsWith('sb_publishable_')) return null

  try {
    const endpoint = new URL(url)
    if (!['http:', 'https:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) {
      return null
    }
    return createClient(url, publishableKey)
  } catch {
    return null
  }
}

export const supabase = initializeSupabase()