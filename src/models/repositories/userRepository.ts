import { supabase } from '../../libs/supabaseClient'
import type { User } from '@supabase/supabase-js'
import type { Profile } from '../entities/profile'

export class UserRepository {
    public async signInWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return { user: null, error: error.message }
        return { user: data.user, error: null }
    }

    public async signInWithGoogle(): Promise<{ url: string | null; error: string | null }> {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/`,
            },
        })
        if (error) return { url: null, error: error.message }
        return { url: data.url, error: null }
    }

    public async signUpWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) return { user: null, error: error.message }
        return { user: data.user, error: null }
    }

    public async signOut(): Promise<void> {
        await supabase.auth.signOut()
    }

    public async createProfile(
        userId: string,
        name: string,
        email: string,
        groupType: 'A' | 'B',
        className?: string,
    ): Promise<boolean> {
        const { data: upsertData, error } = await supabase.from('profiles').upsert({
            id: userId,
            name,
            email,
            class_name: className ?? null,
            group_type: groupType,
        }, { onConflict: 'id' }).select('id').single()
        if (error || !upsertData) {
            console.error('Error creating profile:', error ?? 'no row returned (RLS block?)')
            return false
        }
        await supabase.from('gamification_stats').upsert(
            { user_id: userId },
            { onConflict: 'user_id' }
        )
        return true
    }

    public async updateProfile(
        userId: string,
        updates: { name?: string; class_name?: string; group_type?: 'A' | 'B' },
    ): Promise<boolean> {
        const { error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', userId)
        if (error) {
            console.error('Error updating profile:', error)
            return false
        }
        return true
    }

    public async getProfile(userId: string): Promise<Profile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()
        if (error) {
            console.error('Error fetching profile:', error)
            return null
        }
        return data
    }
}

