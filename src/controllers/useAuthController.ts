import { useEffect, useState } from 'react'
import { supabase } from '../libs/supabaseClient'
import { UserRepository } from '../models/repositories/userRepository'
import { useAppStore } from '../stores/useAppStore'
import type { Session } from '@supabase/supabase-js'

export function useAuthController() {
    const userRepository = new UserRepository()
    const [session, setSession] = useState<Session | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [needsProfileSetup, setNeedsProfileSetup] = useState(false)
    const { setUserSession } = useAppStore()

    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) {
                console.error('[Auth] getSession() error:', error)
                setIsLoading(false)
                return
            }
            setSession(data.session)
            if (data.session) loadUserProfile(data.session)
            else setIsLoading(false)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
            setSession(newSession)
            if (newSession) {
                setIsLoading(true)
                setTimeout(() => loadUserProfile(newSession), 0)
            } else {
                setUserSession(null)
                setNeedsProfileSetup(false)
                setIsLoading(false)
            }
        })

        return () => subscription.unsubscribe()
    }, [])

    async function loadUserProfile(s: Session): Promise<void> {
        setIsLoading(true)
        try {
            const profile = await userRepository.getProfile(s.user.id)

            if (profile) {
                const { data: stats, error: statsError } = await supabase
                    .from('gamification_stats')
                    .select('total_xp, level, badges_earned')
                    .eq('user_id', s.user.id)
                    .single()

                if (statsError) {
                    console.warn('[Auth] gamification_stats fetch error:', statsError.message)
                }

                setUserSession({
                    id: s.user.id,
                    name: profile.name,
                    email: s.user.email ?? '',
                    className: profile.class_name ?? undefined,
                    xp: stats?.total_xp ?? 0,
                    level: stats?.level ?? 1,
                    badges: stats?.badges_earned ?? [],
                    groupType: profile.group_type as 'A' | 'B',
                })
                setNeedsProfileSetup(false)
            } else {
                setNeedsProfileSetup(true)
            }
        } catch (err) {
            console.error('[Auth] Unexpected error in loadUserProfile():', err)
        } finally {
            setIsLoading(false)
        }
    }

    return { session, isLoading, needsProfileSetup }
}
