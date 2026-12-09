import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True only when real Supabase credentials are configured. Otherwise LUDI runs in local demo mode. */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url!, anonKey!) : null

export const backendMode: 'supabase' | 'local-demo' = isSupabaseConfigured ? 'supabase' : 'local-demo'
