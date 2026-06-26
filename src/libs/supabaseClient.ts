import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

const isEmbedded = typeof window !== 'undefined' && !!(window as any).__IS_EMBEDDED__

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: !isEmbedded,
        autoRefreshToken: !isEmbedded,
    }
})

export async function setAuthTokenFromNative(): Promise<boolean> {
    if (typeof window !== 'undefined') {
        const token = (window as any).__NATIVE_AUTH_TOKEN__
        if (token) {
            try {
                const { error } = await supabase.auth.setSession({
                    access_token: token,
                    refresh_token: '',
                })
                if (error) {
                    console.error('Error setting auth token:', error)
                    return false
                }
                return true
            } catch (error) {
                console.error('Failed to set auth token:', error)
                return false
            }
        } else {
            return false
        }
    }
    return false
}
