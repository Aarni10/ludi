import { createClient, type EmailOtpType, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url!, anonKey!) : null

export const backendMode: 'supabase' | 'local-demo' = isSupabaseConfigured ? 'supabase' : 'local-demo'

export async function consumeEmailLink() {
  const q = new URLSearchParams(window.location.search)
  const tokenHash = q.get('token_hash')
  const type = q.get('type') as EmailOtpType | null
  if (!supabase || !tokenHash || !type) return
  q.delete('token_hash')
  q.delete('type')
  const rest = q.toString()
  window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : '') + window.location.hash)
  await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
}
